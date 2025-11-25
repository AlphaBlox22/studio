'use client';
import { useEffect, useActionState, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useUser, useAuth } from '@/firebase';
import { login, signup } from '@/app/actions';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';

function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? 'Processing...' : children}
    </Button>
  );
}

function AuthForm({
  action,
  clientAction,
  submitLabel,
}: {
  action: (state: any, formData: FormData) => Promise<any>;
  clientAction: (auth: any, email: string, pass: string) => Promise<any>;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, {
    message: null,
    success: false,
  });
  const auth = useAuth();
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    async function handleAuth() {
      if (state.success && formRef.current) {
        const formData = new FormData(formRef.current);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;

        try {
          // Perform the actual firebase auth action on the client
          await clientAction(auth, email, password);
          toast({ title: 'Success', description: state.message || 'Action successful!' });
          // The useUser hook will detect the change and redirect.
        } catch (error: any) {
          let description = 'An unknown error occurred.';
          // Map Firebase error codes to user-friendly messages
          switch (error.code) {
            case 'auth/user-not-found':
            case 'auth/wrong-password':
              description = 'Invalid email or password. Please try again.';
              break;
            case 'auth/invalid-credential':
              description = 'Invalid email or password. Please try again.';
              break;
            case 'auth/email-already-in-use':
              description = 'This email is already registered. Please log in.';
              break;
            case 'auth/weak-password':
              description = 'The password is too weak. Please use at least 6 characters.';
              break;
            default:
              description = error.message;
              break;
          }
          toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description,
          });
        }
      } else if (state.message && !state.success) {
        // Handle server-side validation errors
        toast({
          variant: 'destructive',
          title: 'Error',
          description: state.message,
        });
      }
    }

    handleAuth();
  }, [state, clientAction, auth, toast]);

  return (
    <form action={formAction} ref={formRef} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="m@example.com"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required />
      </div>
      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || user) {
    // Don't render the form if loading or already logged in,
    // to prevent flash of content before redirect.
    return null;
  }

  const handleLogin = (auth: any, email: string, pass: string) => signInWithEmailAndPassword(auth, email, pass);
  const handleSignup = (auth: any, email: string, pass:string) => createUserWithEmailAndPassword(auth, email, pass);


  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <Tabs defaultValue="login" className="w-[400px]">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Login</TabsTrigger>
          <TabsTrigger value="signup">Sign Up</TabsTrigger>
        </TabsList>
        <TabsContent value="login">
          <Card>
            <CardHeader>
              <CardTitle>Login</CardTitle>
              <CardDescription>
                Access your health dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AuthForm action={login} clientAction={handleLogin} submitLabel="Login" />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="signup">
          <Card>
            <CardHeader>
              <CardTitle>Sign Up</CardTitle>
              <CardDescription>
                Create an account to start tracking.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AuthForm action={signup} clientAction={handleSignup} submitLabel="Sign Up" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
