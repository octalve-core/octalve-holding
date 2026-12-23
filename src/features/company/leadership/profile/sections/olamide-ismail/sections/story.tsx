import {
  founderDetails,
  founderProfile,
} from "@/features/company/leadership/profiles";

export function OlamideStory() {
  return (
    <section
      aria-labelledby="founder-biography"
      className="bg-[#10366A] px-6 py-14 text-white sm:px-10 sm:py-20 lg:px-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px]">
        <h2
          id="founder-biography"
          className="mb-8 text-sm font-semibold uppercase tracking-[0.16em] text-[#B6D9FF]"
        >
          Biography
        </h2>
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          <div className="space-y-6">
            <p className="text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium leading-[1.35] tracking-[-0.02em] text-white">
              {founderProfile.shortBio}
            </p>
            <p className="text-base leading-[1.8] text-slate-100 sm:text-lg">
              {founderProfile.intro}
            </p>
          </div>
          <div className="space-y-6 text-base leading-[1.8] text-slate-100 sm:text-lg">
            {founderDetails.biography.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
