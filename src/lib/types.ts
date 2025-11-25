export type Reading = {
  id: string;
  bloodSugar: number;
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  timestamp: string; // ISO string
};

export type ReadingInput = Omit<Reading, 'id' | 'timestamp'>;
