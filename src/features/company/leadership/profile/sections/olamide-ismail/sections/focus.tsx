import { founderDetails } from "@/features/company/leadership/profiles";

export function OlamideFocus() {
  const { leadership } = founderDetails;

  return (
    <section
      aria-labelledby="founder-leadership"
      className="bg-white px-6 py-16 text-[#11233D] sm:px-10 sm:py-24 lg:px-16 lg:py-28"
    >
      <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-[1fr_0.85fr] lg:gap-24">
        <div>
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.14em] text-[#155EB2]">
            Leadership philosophy
          </p>
          <h2
            id="founder-leadership"
            className="max-w-2xl text-[clamp(2.25rem,5vw,4.6rem)] font-bold leading-[1.06] tracking-[-0.04em] text-[#0B448C]"
          >
            {leadership.heading}
          </h2>
          <p className="mt-7 max-w-xl text-base leading-[1.85] text-slate-700 sm:text-lg">
            {leadership.description}
          </p>
        </div>
        <div className="border-t border-[#C7D8E9]">
          {leadership.priorities.map((priority) => (
            <div
              key={priority.title}
              className="border-b border-[#C7D8E9] py-7 first:pt-7"
            >
              <h3 className="text-xl font-semibold tracking-[-0.025em] text-[#123D72] sm:text-2xl">
                {priority.title}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-slate-700">
                {priority.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
