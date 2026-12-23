import { founderDetails } from "@/features/company/leadership/profiles";

export function OlamideCredentials() {
  return (
    <section
      aria-labelledby="founder-credentials"
      className="bg-[#F2F6FA] px-6 py-16 text-[#11233D] sm:px-10 sm:py-24 lg:px-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <h2
          id="founder-credentials"
          className="max-w-3xl text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.12] tracking-[-0.035em] text-[#123D72]"
        >
          Professional background &amp; community leadership
        </h2>
        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h3 className="mb-5 text-xl font-semibold text-[#123D72]">
              Education and professional development
            </h3>
            <ul className="border-t border-[#C7D8E9]">
              {founderDetails.credentials.map((item) => (
                <li
                  key={item.title}
                  className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-[#C7D8E9] py-5"
                >
                  <div className="min-w-0">
                    <p className="text-lg font-semibold leading-snug text-[#11233D]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-base leading-relaxed text-slate-600">
                      {item.organisation}
                    </p>
                  </div>
                  {item.year && (
                    <span className="text-sm font-semibold tabular-nums text-[#155EB2]">
                      {item.year}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-5 text-xl font-semibold text-[#123D72]">
              Education and social impact
            </h3>
            <ul className="border-t border-[#C7D8E9]">
              {founderDetails.community.map((item) => (
                <li
                  key={item.organisation}
                  className="border-b border-[#C7D8E9] py-5"
                >
                  <p className="text-lg font-semibold leading-snug text-[#11233D]">
                    {item.organisation}
                  </p>
                  <p className="mt-1 text-base leading-relaxed text-slate-600">
                    {item.title}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
