import Image from "next/image";
import portrait from "@/assets/leadership/ismail-olamide.png";
import {
  founderDetails,
  founderProfile,
} from "@/features/company/leadership/profiles";

export function OlamideHero() {
  return (
    <section
      aria-labelledby="founder-name"
      className="overflow-hidden bg-[#071A35] text-white"
    >
      <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-6 pb-10 pt-12 sm:px-10 sm:pb-14 sm:pt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:px-16 lg:py-16 xl:px-20">
        <div className="min-w-0 lg:py-10">
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#8EC8FF] sm:text-sm">
            <span aria-hidden="true" className="h-[2px] w-10 bg-[#2588EC]" />
            Octalve Leadership
          </p>
          <h1
            id="founder-name"
            className="mt-7 text-[clamp(2.65rem,6vw,5.5rem)] font-bold leading-[1.04] tracking-[-0.045em] text-white"
          >
            {founderProfile.name}
          </h1>
          <p className="mt-6 text-lg font-medium leading-snug text-[#A9D4FF] sm:text-[1.45rem]">
            {founderDetails.executiveTitle}
          </p>
          <p className="mt-7 max-w-xl text-base leading-[1.75] text-slate-200 sm:text-lg">
            Leading Octalve’s vision for digital transformation, business growth
            and technology built for real-world impact.
          </p>
        </div>
        <div className="relative min-w-0">
          <div
            aria-hidden="true"
            className="absolute -right-6 -top-6 hidden h-2/3 w-2/3 border-r border-t border-[#398DE5]/50 lg:block"
          />
          <div className="relative mx-auto max-w-[520px] overflow-hidden rounded-t-[48px] bg-[#163656] sm:rounded-t-[72px] lg:mr-0">
            <Image
              src={portrait}
              alt={
                founderProfile.name +
                ", Founder and Chief Executive Officer of Octalve"
              }
              sizes="(max-width: 640px) 100vw, (max-width: 1023px) 520px, 44vw"
              className="block h-auto w-full"
              preload
            />
          </div>
        </div>
      </div>
    </section>
  );
}
