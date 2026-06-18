import { COMPANY_NAME, CONTACT_URL } from "@/lib/config";

export function CTASection() {
  return (
    <section className="border-t border-slate-200 bg-slate-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-4xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-teal-300">
            {COMPANY_NAME}
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            Ready to turn the estimate into a real quote?
          </h2>
        </div>
        <a
          href={CONTACT_URL}
          className="inline-flex min-h-14 items-center justify-center rounded-[8px] bg-teal-500 px-6 text-base font-bold text-white shadow-sm transition hover:bg-teal-400"
        >
          Request a Professional Quote
        </a>
      </div>
    </section>
  );
}
