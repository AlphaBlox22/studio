
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { addReading as dbAddReading, getReadings as dbGetReadings } from '@/lib/data';
import { analyzeBloodSugarTrends } from '@/ai/flows/analyze-blood-sugar-trends';
import { headers } from 'next/headers';
import { initializeFirebase } from '@/firebase'; // Keep for client-side SDK on server for user-context actions


const readingSchema = z.object({
  bloodSugar: z.coerce.number().optional(),
  bloodPressureSystolic: z.coerce.number().optional(),
  bloodPressureDiastolic: z.coerce.number().optional(),
  pulse: z.coerce.number().optional(),
  tracker: z.enum(['sugar', 'bp']),
}).refine(data => {
    if (data.tracker === 'sugar') {
        return data.bloodSugar !== undefined && data.bloodSugar > 0;
    }
    if (data.tracker === 'bp') {
        return data.bloodPressureSystolic !== undefined && data.bloodPressureSystolic > 0 &&
               data.bloodPressureDiastolic !== undefined && data.bloodPressureDiastolic > 0 &&
               data.pulse !== undefined && data.pulse > 0;
    }
    return false;
}, {
    message: "Invalid reading data for the selected tracker.",
    path: ['tracker'],
});


const authSchema = z.object({
    email: z.string().email('Please enter a valid email.'),
    password: z.string().min(6, 'Password must be at least 6 characters.'),
});


type State = {
  errors?: {
    bloodSugar?: string[];
    bloodPressureSystolic?: string[];
    bloodPressureDiastolic?: string[];
    pulse?: string[];
    tracker?: string[];
  };
  message?: string | null;
  success?: boolean;
};

type AuthState = {
    errors?: {
        email?: string[];
        password?: string[];
    };
    message: string | null;
    success: boolean;
};


async function getUserId() {
  const h = headers();
  // In a real app, you'd get this from a session or JWT.
  // For this setup, we rely on the header passed by Firebase App Hosting.
  const userId = h.get('x-gmp-app-user-uid');
  if (!userId) {
    throw new Error('User not authenticated. Cannot perform this action.');
  }
  return userId;
}


export async function addReading(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = readingSchema.safeParse({
    bloodSugar: formData.get('bloodSugar'),
    bloodPressureSystolic: formData.get('bloodPressureSystolic'),
    bloodPressureDiastolic: formData.get('bloodPressureDiastolic'),
    pulse: formData.get('pulse'),
    tracker: formData.get('tracker'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Invalid data. Please check your inputs.',
      success: false,
    };
  }
  
  const { bloodSugar, bloodPressureSystolic, bloodPressureDiastolic, pulse } = validatedFields.data;

  try {
    const userId = await getUserId();
    const { firestore } = initializeFirebase();
    // Note: addReading is non-blocking, so we don't await it.
    dbAddReading(firestore, userId, {
        bloodSugar: bloodSugar || 0,
        bloodPressureSystolic: bloodPressureSystolic || 0,
        bloodPressureDiastolic: bloodPressureDiastolic || 0,
        pulse: pulse || 0,
    });
    revalidatePath('/');
    return { message: 'Reading added successfully.', success: true };
  } catch (error: any) {
    return { message: error.message || 'Database Error: Failed to add reading.', success: false };
  }
}

export async function getAnalysis() {
  try {
    const userId = await getUserId();
    const { firestore } = initializeFirebase();
    // For analysis, we will fetch the data on the server.
    const readings = await dbGetReadings(firestore, userId);
    
    if (readings.length === 0) {
       return { analysis: "Not enough data to analyze. Please add at least 3 readings for a meaningful trend analysis." };
    }

    if (readings.length < 3) {
      return { analysis: "Not enough data to analyze. Please add at least 3 readings for a meaningful trend analysis." };
    }

    const analysisInput = {
      bloodSugarReadings: readings
        .filter(r => r.bloodSugar > 0) // Only analyze readings with blood sugar
        .map(r => ({
        value: r.bloodSugar,
        // Timestamps from firestore might be date objects, ensure they are ISO strings
        timestamp: new Date(r.timestamp).toISOString(),
      })),
    };

    if (analysisInput.bloodSugarReadings.length < 3) {
       return { analysis: "Not enough blood sugar readings to analyze. Please add at least 3 blood sugar readings." };
    }

    const result = await analyzeBloodSugarTrends(analysisInput);
    return { analysis: result.trends };
  } catch (error: any) {
    console.error('Error getting analysis:', error);
    return { error: 'An error occurred while analyzing your trends.' };
  }
}

async function authAction(
    formData: FormData,
    action: 'login' | 'signup'
): Promise<AuthState> {
    const validatedFields = authSchema.safeParse({
        email: formData.get('email'),
        password: formData.get('password'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Invalid data. Please check your inputs.',
            success: false,
        };
    }

    // Since we can't perform auth directly on the server without Admin SDK
    // in this setup, we just validate and pass back to the client.
    return { 
        message: action === 'login' ? 'Credentials validated. Please wait while we log you in.' : 'Validation successful. Please complete signup on the client.',
        success: true 
    };
}


export async function login(prevState: AuthState, formData: FormData): Promise<AuthState> {
    // This is a placeholder for the client to initiate the login.
    // The actual login happens on the client. We are just validating here.
    const validatedFields = authSchema.safeParse({
        email: formData.get('email'),
        password: formData.get('password'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Invalid credentials.',
            success: false,
        };
    }
    return { message: 'Proceed with client-side login.', success: true };
}

export async function signup(prevState: AuthState, formData: FormData): Promise<AuthState> {
     const validatedFields = authSchema.safeParse({
        email: formData.get('email'),
        password: formData.get('password'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Invalid data. Please check your inputs.',
            success: false,
        };
    }
    // Return success, client will do the actual signup
    return { message: 'Signup validation successful! Creating account...', success: true };
}
