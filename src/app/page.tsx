'use client';
import { ReadingForm } from '@/components/reading-form';
import { ReadingHistory } from '@/components/reading-history';
import { TrendAnalysis } from '@/components/trend-analysis';
import { useAuth, useUser, initiateAnonymousSignIn } from '@/firebase';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Loader } from 'lucide-react';


function Logo() {
  return (
    <svg
      xmlns="http://wwws.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8 text-primary-foreground"
    >
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3-3-5s-3-3-5-3-4 1-4 4-1.5 2.5-1.5 5.5A7 7 0 0 0 12 22z" />
      <path d="M7 12h2l2 4 2-8 2 4h2" />
    </svg>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
      <Loader className="h-12 w-12 animate-spin text-primary" />
      <h2 className="mt-4 text-2xl font-semibold">Loading Your Health Dashboard...</h2>
      <p className="mt-2 text-muted-foreground">Just a moment while we get things ready.</p>
    </div>
  );
}

function ErrorState({ error }: { error: Error | null }) {
  return (
    <Alert variant="destructive" className="max-w-2xl mx-auto">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>Authentication Error</AlertTitle>
      <AlertDescription>
        There was a problem signing you in. Please refresh the page to try again.
        {error && <p className="mt-2 text-xs font-mono">{error.message}</p>}
      </AlertDescription>
    </Alert>
  );
}

export default function Home() {
  const { user, isUserLoading, userError } = useUser();
  const auth = useAuth();

  useEffect(() => {
    // When the component mounts, if there is no user and we are not in a loading state,
    // it means we need to initiate the sign-in process.
    if (!user && !isUserLoading) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const renderContent = () => {
    if (isUserLoading) {
      return <LoadingState />;
    }

    if (userError) {
      return <ErrorState error={userError} />;
    }

    if (!user) {
      // This state is brief, just before anonymous sign-in is initiated.
      // A loading indicator is appropriate here as well.
      return <LoadingState />;
    }

    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1 flex flex-col gap-8">
          <ReadingForm />
          <TrendAnalysis />
        </div>
        <div className="lg:col-span-2">
          <ReadingHistory />
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-soft-blue/80 px-4 backdrop-blur md:px-6">
        <div className="container mx-auto flex items-center gap-3">
          <Logo />
          <h1 className="text-2xl font-bold text-primary-foreground font-headline tracking-tight">
            Sugar Track
          </h1>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-8 container mx-auto">
        {renderContent()}
      </main>
    </div>
  );
}
