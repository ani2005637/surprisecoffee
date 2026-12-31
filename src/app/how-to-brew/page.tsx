import { BREW_STEPS, BREW_TIPS } from "@/data/products";

export default function HowToBrewPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 pb-14 pt-24 sm:px-8 sm:pb-20 sm:pt-28 lg:px-14 lg:pb-24 lg:pt-32">
      <div className="max-w-[38rem]">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
          Four Steps
        </p>
        <h1 className="mt-2 font-heading text-4xl font-bold text-coffee sm:text-5xl lg:text-6xl">
          How to Brew
        </h1>
      </div>

      <ol className="mt-8 grid grid-cols-1 gap-5 sm:mt-14 sm:gap-8 md:grid-cols-2">
        {BREW_STEPS.map((step) => (
          <li
            key={step.number}
            className="flex flex-col overflow-hidden rounded-2xl border border-gold/30 bg-cream sm:rounded-3xl"
          >
            {step.image ? (
              <div className="aspect-[4/3] w-full overflow-hidden bg-kraft/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={step.image}
                  alt={step.alt}
                  className={`h-full w-full ${
                    step.number === "4"
                      ? "object-contain bg-kraft/10"
                      : "object-cover"
                  }`}
                />
              </div>
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center bg-kraft/15">
                <span className="font-heading text-7xl font-light text-gold">
                  0{step.number}
                </span>
              </div>
            )}

            <div className="p-5 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                Step 0{step.number}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-coffee sm:text-base">
                {step.text}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <section
        aria-labelledby="brew-tips-heading"
        className="mt-10 rounded-2xl border border-gold/35 bg-kraft/15 p-5 sm:mt-14 sm:rounded-3xl sm:p-8 lg:p-10"
      >
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">
          Brewing Tips
        </p>
        <h2
          id="brew-tips-heading"
          className="mt-2 font-heading text-2xl font-bold text-coffee sm:text-3xl lg:text-4xl"
        >
          Tips for a balanced decoction
        </h2>
        <ul className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:gap-4 md:grid-cols-3">
          {BREW_TIPS.map((tip) => (
            <li
              key={tip}
              className="rounded-xl border border-gold/30 bg-cream p-4 text-sm leading-relaxed text-coffee/90 sm:rounded-2xl sm:p-5"
            >
              {tip}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
