import { founderDetails } from "@/features/company/leadership/profiles";

export function OlamidePurpose() {
  return (
    <section
      aria-labelledby="founder-purpose"
      className="bg-[#0064E0] px-6 py-20 text-white sm:px-10 sm:py-28 lg:px-16 lg:py-32"
    >
      <div className="mx-auto max-w-[1100px]">
        <h2
          id="founder-purpose"
          className="max-w-[980px] text-[clamp(2.4rem,5.8vw,5.25rem)] font-bold leading-[1.08] tracking-[-0.045em] text-white"
        >
          {founderDetails.purpose.heading}
        </h2>
        <p className="mt-7 max-w-[780px] text-base leading-[1.8] text-white sm:text-xl">
          {founderDetails.purpose.description}
        </p>
      </div>
    </section>
  );
}
