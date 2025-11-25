
"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { Droplets, HeartPulse, PlusCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { addReading } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" variant="secondary" disabled={pending}>
      {pending ? "Adding..." : "Add Reading"}
    </Button>
  );
}

export function ReadingForm({ tracker }: { tracker: 'sugar' | 'bp' | null }) {
  const initialState = { message: null, errors: {}, success: false };
  const [state, dispatch] = useActionState(addReading, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!state) return; // Initial state can be null
    if (state.message) {
      if (state.success) {
        toast({
          title: "Success",
          description: state.message,
        });
        formRef.current?.reset();
      } else if(state.errors) {
        // Errors are displayed inline, but we can toast a general message
        toast({
          variant: "destructive",
          title: "Invalid Input",
          description: state.message,
        });
      } else {
         toast({
          variant: "destructive",
          title: "Error",
          description: state.message,
        });
      }
    }
  }, [state, toast]);

  if (!tracker) return null;

  return (
    <Card className="w-full shadow-lg animate-fade-in-up">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-lg">
          <PlusCircle className="h-5 w-5 text-primary-foreground" />
          Add New {tracker === 'sugar' ? 'Blood Sugar' : 'Blood Pressure'} Reading
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={dispatch} ref={formRef} className="space-y-6">
          <input type="hidden" name="tracker" value={tracker} />
          {tracker === 'sugar' && (
            <div className="space-y-2">
              <Label htmlFor="bloodSugar" className="flex items-center gap-2">
                <Droplets className="h-4 w-4 text-primary-foreground" />
                Blood Sugar (mg/dL)
              </Label>
              <Input id="bloodSugar" name="bloodSugar" type="number" placeholder="e.g., 120" required defaultValue="0" />
              {state?.errors?.bloodSugar && (
                <p className="text-sm font-medium text-destructive">{state.errors.bloodSugar[0]}</p>
              )}
            </div>
          )}
          {tracker === 'bp' && (
             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="bloodPressureSystolic" className="flex items-center gap-2">
                    <HeartPulse className="h-4 w-4 text-destructive" />
                    SYS (mmHg)
                    </Label>
                    <Input id="bloodPressureSystolic" name="bloodPressureSystolic" type="number" placeholder="e.g., 130" required defaultValue="0" />
                    {state?.errors?.bloodPressureSystolic && (
                    <p className="text-sm font-medium text-destructive">{state.errors.bloodPressureSystolic[0]}</p>
                    )}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="bloodPressureDiastolic" className="flex items-center gap-2">
                    <HeartPulse className="h-4 w-4 text-destructive" />
                    DIA (mmHg)
                    </Label>
                    <Input id="bloodPressureDiastolic" name="bloodPressureDiastolic" type="number" placeholder="e.g., 85" required defaultValue="0" />
                    {state?.errors?.bloodPressureDiastolic && (
                    <p className="text-sm font-medium text-destructive">{state.errors.bloodPressureDiastolic[0]}</p>
                    )}
                </div>
                 <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="pulse" className="flex items-center gap-2">
                    <HeartPulse className="h-4 w-4 text-destructive" />
                    Pulse (BPM)
                    </Label>
                    <Input id="pulse" name="pulse" type="number" placeholder="e.g., 70" required defaultValue="0" />
                    {state?.errors?.pulse && (
                    <p className="text-sm font-medium text-destructive">{state.errors.pulse[0]}</p>
                    )}
                </div>
            </div>
          )}
          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}
