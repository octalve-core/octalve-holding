import { founderDetails } from "@/features/company/leadership/profiles";

export function OlamideFocus() {
  const { leadership } = founderDetails;

  return (
    <section
      aria-labelledby="founder-leadership"
      className="bg-white px-6 py-16 text-[#0F172A] sm:px-10 sm:py-24 lg:px-16 lg:py-28"
    >
      <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-[1fr_0.85fr] lg:gap-24">
        <div>
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.14em] text-[#0064E0]">
            Leadership philosophy
          </p>
          <h2
            id="founder-leadership"
            className="max-w-2xl text-[clamp(2.25rem,5vw,4.6rem)] font-bold leading-[1.06] tracking-[-0.04em] text-[#0064E0]"
          >
            {leadership.heading}
          </h2>
          <p className="mt-7 max-w-xl text-base leading-[1.85] text-[#475569] sm:text-lg">
            {leadership.description}
          </p>
        </div>
        <div className="border-t border-[#E2E8F0]">
          {leadership.priorities.map((priority) => (
            <div
              key={priority.title}
              className="border-b border-[#E2E8F0] py-7 first:pt-7"
            >
              <h3 className="text-xl font-semibold tracking-[-0.025em] text-[#0F172A] sm:text-2xl">
                {priority.title}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-[#475569]">
                {priority.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
