
"use client"; 

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4 text-center">
      <div className="max-w-md">
        <h1 className="text-4xl font-bold text-destructive font-headline">Oops! Something went wrong.</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          We encountered an unexpected error. Please try again.
        </p>
        {error?.message && (
           <p className="mt-2 text-sm text-muted-foreground">Error: {error.message}</p>
        )}
        <Button
          onClick={() => reset()}
          className="mt-8"
          size="lg"
        >
          Try Again
        </Button>
         <Button
          variant="outline"
          onClick={() => window.location.href = '/'}
          className="mt-4 ml-4"
          size="lg"
        >
          Go to Homepage
        </Button>
      </div>
    </div>
  );
}
