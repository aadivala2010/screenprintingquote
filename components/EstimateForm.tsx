"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import { EstimateResult } from "@/components/EstimateResult";
import { LoadingCard } from "@/components/LoadingCard";
import type { ApiError, EstimateFormData, EstimateResultData } from "@/types/estimate";

type FormState = {
  message: string;
};

type Errors = Partial<Record<keyof FormState | "form", string>>;

const initialForm: FormState = {
  message: ""
};

function validate(form: FormState) {
  const errors: Errors = {};

  if (form.message.trim().length < 10) {
    errors.message = "Describe the apparel order in at least a few words.";
  }

  return errors;
}

function toPayload(form: FormState): EstimateFormData {
  return {
    message: form.message.trim()
  };
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-2 text-sm font-semibold text-red-700">{message}</p>;
}

export function EstimateForm() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<Errors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<EstimateResultData | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const hasResult = useMemo(() => result !== null, [result]);

  const updateMessage = (value: string) => {
    setForm({ message: value });
    setErrors((current) => ({ ...current, message: undefined, form: undefined }));
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const nextErrors = validate(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    setResult(null);
    const startedAt = Date.now();

    try {
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(toPayload(form))
      });

      const data = (await response.json()) as EstimateResultData | ApiError;
      const elapsed = Date.now() - startedAt;
      const delay = Math.max(0, 2600 - elapsed);

      await new Promise((resolve) => window.setTimeout(resolve, delay));

      if (!response.ok || "error" in data) {
        throw new Error(
          "error" in data ? data.error : "Unable to generate estimate."
        );
      }

      setResult(data);
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 100);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "We could not generate an estimate. Please try again.";
      setErrors({ form: message });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-[8px] border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/70 sm:p-7"
      >
        <label htmlFor="message" className="sr-only">
          Apparel order description
        </label>
        <textarea
          id="message"
          rows={8}
          value={form.message}
          onChange={(event) => updateMessage(event.target.value)}
          className="w-full resize-none rounded-[8px] border border-slate-300 bg-slate-50 px-4 py-4 text-base font-medium leading-7 text-slate-950 shadow-inner outline-none transition placeholder:text-slate-500 focus:border-teal-600 focus:bg-white"
        />
        <FieldError message={errors.message} />

        {errors.form ? (
          <p className="mt-5 rounded-[8px] bg-red-50 p-4 text-sm font-bold text-red-800">
            {errors.form}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-[8px] bg-teal-600 px-6 text-lg font-bold text-white shadow-sm transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? "Generating Estimate..." : "Generate Estimate"}
        </button>
      </form>

      {isSubmitting ? <LoadingCard /> : null}

      <div ref={resultRef}>
        {hasResult && result ? <EstimateResult result={result} /> : null}
      </div>
    </div>
  );
}
