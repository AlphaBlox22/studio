
'use client';

function Logo() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-16 w-16 text-primary"
    >
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3-3-5s-3-3-5-3-4 1-4 4-1.5 2.5-1.5 5.5A7 7 0 0 0 12 22z" />
      <path d="M7 12h2l2 4 2-8 2 4h2" />
    </svg>
  );
}

export function SplashScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background animate-fade-out" style={{ animationFillMode: 'forwards', animationDuration: '3s' }}>
      <div className="flex flex-col items-center justify-center animate-fade-in-up">
        <Logo />
        <h1 className="mt-4 text-3xl font-bold text-foreground font-headline tracking-tight">
          Health Tracker
        </h1>
      </div>
    </div>
  );
}
