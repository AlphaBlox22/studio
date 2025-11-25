
'use client';

import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  Timestamp,
  Firestore,
} from 'firebase/firestore';
import { Reading } from '@/lib/types';
import { addDocumentNonBlocking } from '@/firebase';

// This function now requires the db and userId to fetch data for a specific user.
export async function getReadings(
  db: Firestore,
  userId: string
): Promise<Reading[]> {
  if (!userId) return [];
  const readingsCol = collection(db, `users/${userId}/readings`);
  const q = query(readingsCol, orderBy('timestamp', 'desc'), limit(50));
  const querySnapshot = await getDocs(q);
  const readings: Reading[] = [];
  querySnapshot.forEach(doc => {
    const data = doc.data();
    // Ensure timestamp is converted correctly
    const timestamp = data.timestamp as Timestamp;
    readings.push({
      id: doc.id,
      bloodSugar: data.bloodSugar,
      bloodPressureSystolic: data.bloodPressureSystolic,
      bloodPressureDiastolic: data.bloodPressureDiastolic,
      pulse: data.pulse,
      timestamp: timestamp.toDate().toISOString(),
    });
  });
  return readings;
}

// This function now adds a reading to the specified user's subcollection in Firestore.
export function addReading(
  db: Firestore,
  userId: string,
  reading: Omit<Reading, 'id' | 'timestamp'>
): void {
  if (!userId) {
    console.error('Cannot add reading, user is not authenticated.');
    return;
  }
  const readingsCol = collection(db, `users/${userId}/readings`);
  const newReading = {
    ...reading,
    timestamp: Timestamp.now(),
    userId: userId, // Add userId to the reading
  };
  addDocumentNonBlocking(readingsCol, newReading);
}
