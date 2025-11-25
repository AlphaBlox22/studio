import { format } from "date-fns";
import { Clock, Droplets, HeartPulse, History } from "lucide-react";
import { type Reading } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function getBloodSugarBadgeInfo(value: number): { variant: "destructive" | "default"; className?: string } {
  if (value < 70 || value > 180) return { variant: "destructive" }; // Bad range
  if (value >= 70 && value <= 130) return { variant: "default", className: "bg-gentle-green text-accent-foreground border-transparent hover:bg-gentle-green/80" }; // Good range
  return { variant: "default" }; // Okay-ish range
}

export function ReadingHistory({ readings }: { readings: Reading[] }) {
  if (readings.length === 0) {
    return (
      <Card className="h-full shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <History className="h-6 w-6" /> Reading History
          </CardTitle>
        </CardHeader>
        <CardContent className="flex h-full flex-col items-center justify-center text-center">
          <div className="p-8">
            <History className="mx-auto h-12 w-12 text-muted-foreground" />
            <p className="mt-4 text-lg font-semibold">No Readings Yet</p>
            <p className="text-muted-foreground">Add your first reading to start tracking your health.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-lg">
          <History className="h-5 w-5" /> Reading History
        </CardTitle>
        <CardDescription>Your most recent readings.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative max-h-[600px] overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-card">
              <TableRow>
                <TableHead className="w-[250px]"><Clock className="inline-block h-4 w-4 mr-1" />Date & Time</TableHead>
                <TableHead className="text-center"><Droplets className="inline-block h-4 w-4 mr-1" />Blood Sugar</TableHead>
                <TableHead className="text-right"><HeartPulse className="inline-block h-4 w-4 mr-1" />Blood Pressure</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {readings.map((reading) => {
                const badgeInfo = getBloodSugarBadgeInfo(reading.bloodSugar);
                return (
                  <TableRow key={reading.id}>
                    <TableCell className="font-medium">
                      {format(new Date(reading.timestamp), "MMM d, yyyy 'at' h:mm a")}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={badgeInfo.variant} className={cn("font-semibold", badgeInfo.className)}>
                        {reading.bloodSugar} mg/dL
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {reading.bloodPressureSystolic} / {reading.bloodPressureDiastolic} mmHg
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
