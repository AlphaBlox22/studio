import { getReadings } from "@/lib/data";
import { ReadingForm } from "@/components/reading-form";
import { ReadingHistory } from "@/components/reading-history";
import { TrendAnalysis } from "@/components/trend-analysis";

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

export default async function Home() {
  const readings = await getReadings();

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
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1 flex flex-col gap-8">
            <ReadingForm />
            <TrendAnalysis />
          </div>
          <div className="lg:col-span-2">
            <ReadingHistory readings={readings} />
          </div>
        </div>
      </main>
    </div>
  );
}
