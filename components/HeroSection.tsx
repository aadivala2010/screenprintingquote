import { DarkVeil } from "@/components/DarkVeil";

const steps = ["Describe your order", "AI analyzes it", "Instant estimate"];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-slate-950">
      <div className="absolute inset-0 opacity-45">
        <DarkVeil
          hueShift={165}
          noiseIntensity={0.02}
          speed={0.35}
          warpAmount={0.12}
          resolutionScale={0.7}
        />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,23,42,0.28)_0%,rgba(15,23,42,0.92)_100%)]" />

      <div className="relative mx-auto w-full max-w-4xl px-4 pb-5 pt-12 text-center sm:px-6 sm:pb-7 sm:pt-16 lg:px-8">
        <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-normal text-white sm:text-5xl lg:text-6xl">
          Get a Custom Apparel Quote in Seconds
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-200">
          Describe what you need in plain English and receive a rough estimate
          instantly.
        </p>

        <div className="mx-auto mt-7 grid max-w-3xl gap-3 sm:grid-cols-3">
          {steps.map((step, index) => (
            <div
              key={step}
              className="rounded-[8px] border border-white/15 bg-white/10 px-4 py-3 text-left shadow-sm backdrop-blur"
            >
              <span className="text-xs font-bold text-teal-200">
                0{index + 1}
              </span>
              <p className="mt-1 text-sm font-bold text-white">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
