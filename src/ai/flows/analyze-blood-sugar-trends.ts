'use server';

/**
 * @fileOverview Analyzes blood sugar readings to identify trends and patterns.
 *
 * - analyzeBloodSugarTrends - A function that analyzes blood sugar readings.
 * - AnalyzeBloodSugarTrendsInput - The input type for the analyzeBloodSugarTrends function.
 * - AnalyzeBloodSugarTrendsOutput - The return type for the analyzeBloodSugarTrends function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeBloodSugarTrendsInputSchema = z.object({
  bloodSugarReadings: z
    .array(
      z.object({
        value: z.number(),
        timestamp: z.string().datetime(),
      })
    )
    .describe('An array of blood sugar readings with values and timestamps.'),
});
export type AnalyzeBloodSugarTrendsInput = z.infer<typeof AnalyzeBloodSugarTrendsInputSchema>;

const AnalyzeBloodSugarTrendsOutputSchema = z.object({
  trends: z.string().describe('A summary of any identified trends in the blood sugar readings.'),
});
export type AnalyzeBloodSugarTrendsOutput = z.infer<typeof AnalyzeBloodSugarTrendsOutputSchema>;

export async function analyzeBloodSugarTrends(input: AnalyzeBloodSugarTrendsInput): Promise<AnalyzeBloodSugarTrendsOutput> {
  return analyzeBloodSugarTrendsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeBloodSugarTrendsPrompt',
  input: {schema: AnalyzeBloodSugarTrendsInputSchema},
  output: {schema: AnalyzeBloodSugarTrendsOutputSchema},
  prompt: `You are a medical expert analyzing blood sugar readings to identify trends and patterns.

  Analyze the following blood sugar readings and identify any trends or patterns.

  Blood Sugar Readings:
  {{#each bloodSugarReadings}}
  - Value: {{this.value}}, Timestamp: {{this.timestamp}}
  {{/each}}

  Trends:
  `, config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  }
});

const analyzeBloodSugarTrendsFlow = ai.defineFlow(
  {
    name: 'analyzeBloodSugarTrendsFlow',
    inputSchema: AnalyzeBloodSugarTrendsInputSchema,
    outputSchema: AnalyzeBloodSugarTrendsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
