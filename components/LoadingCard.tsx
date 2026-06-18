"use client";

import { useEffect, useState } from "react";

const messages = [
  "Analyzing garment requirements...",
  "Estimating print locations...",
  "Calculating production costs...",
  "Checking setup and artwork needs...",
  "Generating quote..."
];

export function LoadingCard() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % messages.length);
    }, 650);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      aria-live="polite"
      className="mt-6 rounded-[8px] border border-teal-200 bg-teal-50 p-5 shadow-sm"
    >
      <div className="flex items-center gap-4">
        <div className="h-11 w-11 shrink-0 rounded-full border-4 border-teal-200 border-t-teal-700 motion-safe:animate-spin" />
        <div>
          <p className="text-base font-bold text-slate-950">
            Preparing your estimate
          </p>
          <p className="mt-1 text-sm font-medium text-slate-600">
            {messages[index]}
          </p>
        </div>
      </div>
    </div>
  );
}
