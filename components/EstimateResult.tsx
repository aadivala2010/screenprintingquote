"use client";

import { useEffect, useMemo, useState } from "react";
import type { EstimateResultData } from "@/types/estimate";

function formatMoney(value: number, maximumFractionDigits = 0) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits
  }).format(value);
}

function useAnimatedNumber(target: number) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      setDisplay(target);
      return;
    }

    let animationFrame = 0;
    const duration = 900;
    const start = performance.now();

    const animate = (time: number) => {
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(target * eased);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [target]);

  return display;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-3 last:border-0">
      <dt className="text-sm font-semibold text-slate-500">{label}</dt>
      <dd className="max-w-[65%] text-right text-sm font-bold text-slate-950">
        {value}
      </dd>
    </div>
  );
}

function BreakdownRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-sm font-semibold text-slate-600">{label}</span>
      <span className="text-sm font-bold text-slate-950">{formatMoney(value)}</span>
    </div>
  );
}

export function EstimateResult({ result }: { result: EstimateResultData }) {
  const animatedLow = useAnimatedNumber(result.priceRangeLow);
  const animatedHigh = useAnimatedNumber(result.priceRangeHigh);
  const animatedEach = useAnimatedNumber(result.perPieceEstimate);
  const confidenceLabel = useMemo(
    () => `${Math.round(result.confidence * 100)}% confidence`,
    [result.confidence]
  );

  return (
    <section
      aria-labelledby="estimate-results"
      className="mt-6 rounded-[8px] border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/70 sm:p-7"
    >
      <div className="border-b border-slate-200 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-teal-700">
            Professional Quote
          </p>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700">
            {confidenceLabel}
          </span>
        </div>
        <h2
          id="estimate-results"
          className="mt-3 text-4xl font-bold tracking-normal text-slate-950 sm:text-5xl"
        >
          {formatMoney(animatedLow)} - {formatMoney(animatedHigh)}
        </h2>
        <p className="mt-3 text-lg font-semibold text-slate-600">
          About {formatMoney(animatedEach, 2)} each
        </p>
      </div>

      <div className="grid gap-6 pt-5 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <h3 className="text-lg font-bold text-slate-950">Order Summary</h3>
          <dl className="mt-3">
            <DetailRow label="Garment" value={result.orderSummary.garment} />
            <DetailRow label="Quantity" value={String(result.orderSummary.quantity)} />
            <DetailRow label="Color" value={result.orderSummary.color} />
            <DetailRow
              label="Print Locations"
              value={result.orderSummary.printLocations.join(" + ")}
            />
            <DetailRow label="Artwork" value={result.orderSummary.artwork} />
            <DetailRow label="Turnaround" value={result.orderSummary.turnaround} />
            {result.orderSummary.sizes.length > 0 ? (
              <DetailRow label="Sizes" value={result.orderSummary.sizes.join(", ")} />
            ) : null}
          </dl>
        </div>

        <div className="rounded-[8px] bg-slate-50 p-4">
          <h3 className="text-lg font-bold text-slate-950">Price Breakdown</h3>
          <div className="mt-3">
            <BreakdownRow label="Garments" value={result.breakdown.garments} />
            <BreakdownRow label="Printing" value={result.breakdown.printing} />
            <BreakdownRow label="Setup" value={result.breakdown.setup} />
            <BreakdownRow label="Artwork" value={result.breakdown.artwork} />
            <BreakdownRow label="Rush Fee" value={result.breakdown.rushFee} />
            <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-3">
              <span className="text-base font-bold text-slate-950">
                Estimated Total
              </span>
              <span className="text-base font-bold text-slate-950">
                {formatMoney(result.breakdown.estimatedTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {result.assumptions.length > 0 ? (
        <div className="mt-6 rounded-[8px] border border-teal-100 bg-teal-50 p-4">
          <h3 className="text-base font-bold text-teal-950">Assumptions</h3>
          <ul className="mt-2 space-y-2 text-sm font-medium leading-6 text-teal-950">
            {result.assumptions.map((assumption) => (
              <li key={assumption}>{assumption}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="mt-5 rounded-[8px] bg-slate-100 p-4 text-sm font-medium leading-6 text-slate-600">
        This is a rough demo estimate. Final pricing can change after artwork review,
        garment availability, and production scheduling.
      </p>
    </section>
  );
}
