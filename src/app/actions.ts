'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { addReading as dbAddReading } from '@/lib/data';
import { analyzeBloodSugarTrends } from '@/ai/flows/analyze-blood-sugar-trends';
import { getFirestore } from 'firebase-admin/firestore';
import { headers } from 'next/headers';
import { initializeAdminApp } from '@/lib/firebase-admin';

const readingSchema = z.object({
  bloodSugar: z.coerce.number().positive('Blood sugar must be a positive number.'),
  bloodPressureSystolic: z.coerce.number().positive('Systolic BP must be a positive number.'),
  bloodPressureDiastolic: z.coerce.number().positive('Diastolic BP must be a positive number.'),
});

type State = {
  errors?: {
    bloodSugar?: string[];
    bloodPressureSystolic?: string[];
    bloodPressureDiastolic?: string[];
  };
  message?: string | null;
  success?: boolean;
};

// Important: This is a server action. We need to initialize the admin app here.
// We get the user ID from the custom headers passed by the Firebase Hosting rewrite.
async function getDbAndUserId() {
  const adminApp = await initializeAdminApp();
  const db = getFirestore(adminApp);
  const h = headers();
  const userId = h.get('x-gmp-app-user-uid');
  if (!userId) {
    throw new Error('User not authenticated. Cannot perform this action.');
  }
  return { db, userId };
}


export async function addReading(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = readingSchema.safeParse({
    bloodSugar: formData.get('bloodSugar'),
    bloodPressureSystolic: formData.get('bloodPressureSystolic'),
    bloodPressureDiastolic: formData.get('bloodPressureDiastolic'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Invalid data. Please check your inputs.',
      success: false,
    };
  }

  try {
    const { db, userId } = await getDbAndUserId();
    // Note: addReading is non-blocking, so we don't await it.
    dbAddReading(db, userId, validatedFields.data);
    revalidatePath('/');
    return { message: 'Reading added successfully.', success: true };
  } catch (error: any) {
    return { message: error.message || 'Database Error: Failed to add reading.', success: false };
  }
}

export async function getAnalysis() {
  try {
    const { db, userId } = await getDbAndUserId();
    // For analysis, we will fetch the data on the server.
    const readingsCol = db.collection(`users/${userId}/readings`);
    const snapshot = await readingsCol.orderBy('timestamp', 'desc').limit(50).get();
    
    if (snapshot.empty) {
       return { analysis: "Not enough data to analyze. Please add at least 3 readings for a meaningful trend analysis." };
    }

    const readings = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        bloodSugar: data.bloodSugar,
        timestamp: (data.timestamp as FirebaseFirestore.Timestamp).toDate().toISOString(),
      };
    });

    if (readings.length < 3) {
      return { analysis: "Not enough data to analyze. Please add at least 3 readings for a meaningful trend analysis." };
    }

    const analysisInput = {
      bloodSugarReadings: readings.map(r => ({
        value: r.bloodSugar,
        timestamp: r.timestamp,
      })),
    };

    const result = await analyzeBloodSugarTrends(analysisInput);
    return { analysis: result.trends };
  } catch (error: any) {
    console.error('Error getting analysis:', error);
    return { error: 'An error occurred while analyzing your trends.' };
  }
}
