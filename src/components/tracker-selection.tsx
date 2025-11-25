
'use client';

import { Droplets, HeartPulse } from 'lucide-react';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface TrackerSelectionProps {
  onSelect: (tracker: 'sugar' | 'bp') => void;
}

export function TrackerSelection({ onSelect }: TrackerSelectionProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center animate-fade-in-up">
        <h2 className="text-2xl font-bold mb-2">What would you like to track?</h2>
        <p className="text-muted-foreground mb-8">Select an option to get started.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
            <Card 
                className="cursor-pointer hover:border-primary hover:shadow-lg transition-all duration-300"
                onClick={() => onSelect('sugar')}
                style={{ animationDelay: '0.2s' }}
            >
                <CardHeader className="flex flex-col items-center justify-center text-center p-8">
                    <Droplets className="h-12 w-12 mb-4 text-primary" />
                    <CardTitle className="text-xl font-semibold">Blood Sugar</CardTitle>
                    <CardDescription className="mt-2">Log your glucose levels and analyze trends with AI.</CardDescription>
                </CardHeader>
            </Card>
            <Card 
                className="cursor-pointer hover:border-destructive hover:shadow-lg transition-all duration-300"
                onClick={() => onSelect('bp')}
                style={{ animationDelay: '0.4s' }}
            >
                <CardHeader className="flex flex-col items-center justify-center text-center p-8">
                    <HeartPulse className="h-12 w-12 mb-4 text-destructive" />
                    <CardTitle className="text-xl font-semibold">Blood Pressure</CardTitle>
                    <CardDescription className="mt-2">Record your systolic and diastolic blood pressure.</CardDescription>
                </CardHeader>
            </Card>
        </div>
    </div>
  );
}
