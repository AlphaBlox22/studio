
'use client';
import { format } from 'date-fns';
import { Clock, Droplets, HeartPulse, History } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useCollection, useFirebase, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Skeleton } from './ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { AlertTriangle } from 'lucide-react';

function getBloodSugarBadgeInfo(value: number): { variant: 'destructive' | 'default'; className?: string } {
  if (value < 70 || value > 180) return { variant: 'destructive' }; // Bad range
  if (value >= 70 && value <= 130) return { variant: 'default', className: 'bg-gentle-green text-accent-foreground border-transparent hover:bg-gentle-green/80' }; // Good range
  return { variant: 'default' }; // Okay-ish range
}

function HistorySkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex justify-between items-center p-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-4 w-1/4" />
        </div>
      ))}
    </div>
  )
}

function HistoryError({ error }: { error: Error | null }) {
  return (
    <Alert variant="destructive">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>Error Loading History</AlertTitle>
      <AlertDescription>
        There was a problem fetching your reading history. Please try again later.
        {error && <p className="mt-2 text-xs font-mono">{error.message}</p>}
      </AlertDescription>
    </Alert>
  )
}

export function ReadingHistory() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  
  const readingsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
        collection(firestore, `users/${user.uid}/readings`), 
        orderBy('timestamp', 'desc'), 
        limit(50)
    );
  }, [firestore, user]);

  const { data: readings, isLoading, error } = useCollection(readingsQuery);

  const renderContent = () => {
    if (isLoading) {
      return <HistorySkeleton />;
    }

    if (error) {
      return <HistoryError error={error} />;
    }

    if (!readings || readings.length === 0) {
      return (
        <div className="flex h-full flex-col items-center justify-center text-center p-8">
            <History className="mx-auto h-12 w-12 text-muted-foreground" />
            <p className="mt-4 text-lg font-semibold">No Readings Yet</p>
            <p className="text-muted-foreground">Add your first reading to start tracking your health.</p>
        </div>
      );
    }

    return (
      <div className="relative max-h-[600px] overflow-auto">
        <Table>
          <TableHeader className="sticky top-0 bg-card">
            <TableRow>
              <TableHead className="w-[200px]"><Clock className="inline-block h-4 w-4 mr-1" />Date & Time</TableHead>
              <TableHead className="text-center"><Droplets className="inline-block h-4 w-4 mr-1" />Blood Sugar</TableHead>
              <TableHead className="text-center"><HeartPulse className="inline-block h-4 w-4 mr-1" />Blood Pressure</TableHead>
              <TableHead className="text-right"><HeartPulse className="inline-block h-4 w-4 mr-1" />Pulse</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {readings.map((reading) => {
              const badgeInfo = reading.bloodSugar > 0 ? getBloodSugarBadgeInfo(reading.bloodSugar) : null;
              const hasBp = reading.bloodPressureSystolic > 0 && reading.bloodPressureDiastolic > 0;
              return (
                <TableRow key={reading.id}>
                  <TableCell className="font-medium">
                    {format(new Date(reading.timestamp), "MMM d, yyyy 'at' h:mm a")}
                  </TableCell>
                  <TableCell className="text-center">
                    {badgeInfo ? (
                        <Badge variant={badgeInfo.variant} className={cn('font-semibold', badgeInfo.className)}>
                        {reading.bloodSugar} mg/dL
                        </Badge>
                    ) : (
                        <span className="text-muted-foreground">--</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center tabular-nums">
                     {hasBp ? `${reading.bloodPressureSystolic} / ${reading.bloodPressureDiastolic}` : <span className="text-muted-foreground">--</span>}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {reading.pulse > 0 ? `${reading.pulse} BPM` : <span className="text-muted-foreground">--</span>}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    );
  };
  
  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-lg">
          <History className="h-5 w-5" /> Reading History
        </CardTitle>
        <CardDescription>Your most recent readings.</CardDescription>
      </CardHeader>
      <CardContent>
        {renderContent()}
      </CardContent>
    </Card>
  );
}
