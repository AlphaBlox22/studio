"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { addReading as dbAddReading, getReadings as dbGetReadings } from "@/lib/data";
import { analyzeBloodSugarTrends } from "@/ai/flows/analyze-blood-sugar-trends";

const readingSchema = z.object({
  bloodSugar: z.coerce.number().positive("Blood sugar must be a positive number."),
  bloodPressureSystolic: z.coerce.number().positive("Systolic BP must be a positive number."),
  bloodPressureDiastolic: z.coerce.number().positive("Diastolic BP must be a positive number."),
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

export async function addReading(prevState: State, formData: FormData): Promise<State> {
  const validatedFields = readingSchema.safeParse({
    bloodSugar: formData.get("bloodSugar"),
    bloodPressureSystolic: formData.get("bloodPressureSystolic"),
    bloodPressureDiastolic: formData.get("bloodPressureDiastolic"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Invalid data. Please check your inputs.",
      success: false
    };
  }

  try {
    await dbAddReading(validatedFields.data);
    revalidatePath("/");
    return { message: "Reading added successfully.", success: true };
  } catch (error) {
    return { message: "Database Error: Failed to add reading.", success: false };
  }
}

export async function getAnalysis() {
  try {
    const readings = await dbGetReadings();
    
    if (readings.length < 3) {
      return { analysis: "Not enough data to analyze. Please add at least 3 readings for a meaningful trend analysis." };
    }

    // Pass only the most recent 50 readings to avoid overloading the AI
    const analysisInput = {
      bloodSugarReadings: readings.slice(0, 50).map(r => ({
        value: r.bloodSugar,
        timestamp: r.timestamp,
      })),
    };

    const result = await analyzeBloodSugarTrends(analysisInput);
    return { analysis: result.trends };
  } catch (error) {
    console.error("Error getting analysis:", error);
    return { error: "An error occurred while analyzing your trends." };
  }
}
