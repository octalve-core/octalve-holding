import Link from "next/link";
import { ArrowUpRight, Download } from "lucide-react";
import portrait from "@/assets/leadership/ismail-olamide.png";

export function OlamideResources() {
  return (
    <section
      aria-labelledby="founder-resources"
      className="bg-white px-6 py-14 text-[#0F172A] sm:px-10 sm:py-20 lg:px-16"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            id="founder-resources"
            className="text-3xl font-bold tracking-[-0.03em] text-[#0F172A] sm:text-4xl"
          >
            Media and enquiries
          </h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-[#475569]">
            Access the executive portrait or contact Octalve for partnerships,
            speaking engagements and media enquiries.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={portrait.src}
            download="ismail-aminullahi-olamide.png"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-[#0064E0] px-5 py-3 text-sm font-semibold text-[#0064E0]! transition-colors hover:bg-[#F1F6FF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0064E0]"
          >
            <Download aria-hidden="true" className="size-4" />
            Download portrait
          </a>
          <Link
            href="/contact"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#0064E0] px-5 py-3 text-sm font-semibold text-white! transition-colors hover:bg-[#0052B8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0064E0]"
          >
            Contact Octalve
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
