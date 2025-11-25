import { type Reading } from "@/lib/types";

// In a real app, this would come from a database.
// We're mocking it here.
let readings: Reading[] = [
  {
    id: "3",
    bloodSugar: 140,
    bloodPressureSystolic: 130,
    bloodPressureDiastolic: 85,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
  },
  {
    id: "2",
    bloodSugar: 105,
    bloodPressureSystolic: 120,
    bloodPressureDiastolic: 80,
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // yesterday
  },
  {
    id: "1",
    bloodSugar: 95,
    bloodPressureSystolic: 118,
    bloodPressureDiastolic: 78,
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
  },
];

// Simulate network delay
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function getReadings(): Promise<Reading[]> {
  await delay(500);
  // sort by date descending
  return readings.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export async function addReading(reading: Omit<Reading, "id" | "timestamp">): Promise<Reading> {
  await delay(500);
  const newReading: Reading = {
    ...reading,
    id: String(Date.now()),
    timestamp: new Date().toISOString(),
  };
  readings.unshift(newReading); // Add to the beginning of the array
  return newReading;
}
