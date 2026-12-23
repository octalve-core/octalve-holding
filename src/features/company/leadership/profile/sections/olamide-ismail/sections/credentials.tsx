import { founderDetails } from "@/features/company/leadership/profiles";

export function OlamideCredentials() {
  return (
    <section
      aria-labelledby="founder-credentials"
      className="bg-[#F8FAFC] px-6 py-16 text-[#0F172A] sm:px-10 sm:py-24 lg:px-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <h2
          id="founder-credentials"
          className="max-w-3xl text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.12] tracking-[-0.035em] text-[#0F172A]"
        >
          Professional background &amp; community leadership
        </h2>
        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h3 className="mb-5 text-xl font-semibold text-[#0F172A]">
              Education and professional development
            </h3>
            <ul className="border-t border-[#E2E8F0]">
              {founderDetails.credentials.map((item) => (
                <li
                  key={item.title}
                  className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-[#E2E8F0] py-5"
                >
                  <div className="min-w-0">
                    <p className="text-lg font-semibold leading-snug text-[#0F172A]">
                      {item.title}
                    </p>
                    <p className="mt-1 text-base leading-relaxed text-[#475569]">
                      {item.organisation}
                    </p>
                  </div>
                  {item.year && (
                    <span className="text-sm font-semibold tabular-nums text-[#0064E0]">
                      {item.year}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-5 text-xl font-semibold text-[#0F172A]">
              Business mentorship and social impact
            </h3>
            <ul className="border-t border-[#E2E8F0]">
              {founderDetails.community.map((item) => (
                <li
                  key={item.organisation}
                  className="border-b border-[#E2E8F0] py-5"
                >
                  <p className="text-lg font-semibold leading-snug text-[#0F172A]">
                    {item.organisation}
                  </p>
                  <p className="mt-1 text-base leading-relaxed text-[#475569]">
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
