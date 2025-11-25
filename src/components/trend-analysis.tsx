"use client";

import { useState } from "react";
import { BrainCircuit } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAnalysis } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

export function TrendAnalysis() {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalysis = async () => {
    setIsLoading(true);
    setAnalysis(null);
    try {
      const result = await getAnalysis();
      if (result.error) {
        toast({
          variant: "destructive",
          title: "Analysis Error",
          description: result.error,
        });
      } else {
        setAnalysis(result.analysis!);
      }
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Analysis Error",
        description: "An unexpected error occurred.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-lg animate-fade-in-up">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-lg">
          <BrainCircuit className="h-5 w-5" /> AI Trend Analysis
        </CardTitle>
        <CardDescription>
          Use AI to analyze trends in your blood sugar readings.
        </CardDescription>
      </CardHeader>
      {(analysis || isLoading) && (
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          ) : (
            analysis && (
              <Alert>
                <BrainCircuit className="h-4 w-4" />
                <AlertTitle>Analysis Results</AlertTitle>
                <AlertDescription>
                  {analysis}
                </AlertDescription>
              </Alert>
            )
          )}
        </CardContent>
      )}
      <CardFooter>
        <Button onClick={handleAnalysis} disabled={isLoading} className="w-full" variant="default">
          {isLoading ? "Analyzing..." : "Analyze Trends"}
        </Button>
      </CardFooter>
    </Card>
  );
}
