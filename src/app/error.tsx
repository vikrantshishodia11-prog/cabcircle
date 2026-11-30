'use client';

import { useEffect } from 'react';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('SahYatri route error:', error);
  }, [error]);

  return (
    <div className="bg-white rounded-3xl p-6 border border-[#E6E9EF] shadow-sm text-center space-y-3">
      <h2 className="text-base font-bold text-[#0D1F3C]">Something went wrong</h2>
      <p className="text-xs text-[#5C667A]">
        We hit an unexpected issue loading this screen. Please try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="w-full bg-[#0D1F3C] hover:bg-[#162E54] text-white text-xs font-bold py-3 rounded-2xl transition cursor-pointer"
      >
        Retry
      </button>
    </div>
  );
}
