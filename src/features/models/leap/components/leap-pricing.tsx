"use client";

import SiteDialog from "@/components/ui/site-dialog";

import { useState, type ElementType } from "react";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  FileText,
  Landmark,
  ShieldCheck,
  X,
} from "lucide-react";

import {
  PACKAGES as publicPackages,
  type LeapPackage as PackageData,
} from "../data/packages";

type LeapPackage = Omit<PackageData, "icon"> & { icon: ElementType };
const icons = {
  BadgeCheck,
  Briefcase,
  Building2,
  FileText,
  Landmark,
  ShieldCheck,
};
const PACKAGES: LeapPackage[] = publicPackages.map((item) => ({
  ...item,
  icon: icons[item.icon],
}));

function PackageModal({
  item,
  onClose,
}: {
  item: LeapPackage | null;
  onClose: () => void;
}) {
  if (!item) return null;

  const Icon = item.icon;

  return (
    <SiteDialog
      label={item.name}
      onClose={onClose}
      className="flex items-center justify-center bg-[#020714]/70 px-4 py-4 backdrop-blur-sm sm:py-6"
    >
      <div className="relative flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-[28px] border border-[#29BE3E]/20 bg-white shadow-[0_24px_80px_rgba(0,0,0,0.22)]">
        <button
          type="button"
          data-modal-initial-focus
          onClick={onClose}
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-black/70 transition hover:bg-black/5"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="min-h-0 overflow-y-auto overscroll-contain">
          <div className="border-b border-black/8 px-6 py-6 sm:px-8 sm:py-8">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#29BE3E]/10 text-[#29BE3E]">
              <Icon className="h-7 w-7" />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#29BE3E]">
                  {item.category}
                </p>
                <h3 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-[#0B1220] sm:text-[2.2rem]">
                  {item.name}
                </h3>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-[#4B5563] sm:text-base">
                  {item.summary}
                </p>
              </div>

              <div className="rounded-2xl bg-[#29BE3E] px-5 py-3 text-white shadow-[0_14px_30px_rgba(41,190,62,0.22)]">
                <div className="text-xs uppercase tracking-[0.12em] text-white/80">
                  Package Fee
                </div>
                <div className="text-3xl font-semibold tracking-[-0.04em]">
                  {item.price}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-8 px-6 py-6 sm:px-8 sm:py-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h4 className="text-lg font-semibold text-[#0B1220]">
                What this package helps you achieve
              </h4>
              <p className="mt-3 text-sm leading-7 text-[#4B5563] sm:text-base">
                {item.benefit}
              </p>

              <div className="mt-6 rounded-2xl bg-[#F7FAF7] p-5">
                <p className="text-sm font-semibold text-[#0B1220]">Best for</p>
                <p className="mt-2 text-sm leading-7 text-[#4B5563]">
                  {item.bestFor}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-[#0B1220]">
                Full package details
              </h4>
              <ul className="mt-4 space-y-3">
                {item.details.map((detail) => (
                  <li
                    key={detail}
                    className="flex items-start gap-3 text-sm text-[#374151]"
                  >
                    <span className="mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#29BE3E]" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-black/8 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-xs leading-6 text-[#6B7280]">
              Package scope may vary based on business type, regulator
              requirements, or documentation needed.
            </p>

            <a
              href="/start-project"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#29BE3E] px-6 text-sm font-semibold text-white transition hover:translate-y-[-1px] hover:shadow-[0_14px_28px_rgba(41,190,62,0.22)]"
            >
              Start with Octalve Leap
            </a>
          </div>
        </div>
      </div>
    </SiteDialog>
  );
}

export default function LeapPricingPackages() {
  const [activePackage, setActivePackage] = useState<LeapPackage | null>(null);

  return (
    <>
      <section
        id="leap"
        className="bg-[#F5F8F6] px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full border border-[#29BE3E]/20 bg-[#29BE3E]/8 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#29BE3E]">
              Pricing & Packages
            </span>

            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.05em] text-[#0B1220] sm:text-5xl">
              Startup, registration, tax, and founder support packages built for
              serious growth
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#5B6472] sm:text-base sm:leading-8">
              From business name registration to company setup, VAT readiness,
              bank-facing documents, and founder launch support, Octalve Leap
              helps businesses move from idea to structure with more clarity.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {PACKAGES.map((item, index) => {
              const Icon = item.icon;
              const isLastOddCard = index === PACKAGES.length - 1;

              return (
                <article
                  key={item.name}
                  className={[
                    "group relative flex h-full flex-col overflow-hidden rounded-[30px] border bg-white p-6 shadow-[0_16px_40px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(15,23,42,0.10)] sm:p-7",
                    item.featured
                      ? "border-[#29BE3E]/35 bg-[linear-gradient(180deg,rgba(41,190,62,0.07),rgba(255,255,255,1))]"
                      : "border-black/7",
                    isLastOddCard
                      ? "md:col-span-2 md:mx-auto md:max-w-[480px] xl:col-span-1 xl:col-start-2 xl:max-w-none"
                      : "",
                  ].join(" ")}
                >
                  {item.badge ? (
                    <div className="absolute right-5 top-5 rounded-full bg-[#29BE3E] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
                      {item.badge}
                    </div>
                  ) : null}

                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#29BE3E]/10 text-[#29BE3E]">
                    <Icon className="h-7 w-7" />
                  </div>

                  <div className="mt-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#29BE3E]">
                      {item.category}
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[#0B1220]">
                      {item.name}
                    </h3>

                    <div className="mt-4 flex items-end gap-2">
                      <span className="text-4xl font-semibold tracking-[-0.06em] text-[#0B1220]">
                        {item.price}
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-7 text-[#596272]">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-6 rounded-2xl bg-[#F8FAF8] p-4">
                    <p className="text-sm font-semibold text-[#0B1220]">
                      Why it matters
                    </p>
                    <p className="mt-2 text-sm leading-7 text-[#5B6472]">
                      {item.benefit}
                    </p>
                  </div>

                  <div className="mt-6">
                    <p className="text-sm font-semibold text-[#0B1220]">
                      Key inclusions
                    </p>

                    <ul className="mt-4 space-y-3">
                      {item.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-3 text-sm leading-6 text-[#374151]"
                        >
                          <span className="mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[#29BE3E]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 border-t border-black/7 pt-5">
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#7A8290]">
                      Best for
                    </p>
                    <p className="mt-2 text-sm leading-7 text-[#596272]">
                      {item.bestFor}
                    </p>
                  </div>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <button
                      onClick={() => setActivePackage(item)}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#29BE3E]/20 bg-white px-5 text-sm font-semibold text-[#29BE3E] transition hover:bg-[#29BE3E]/6"
                    >
                      See details
                    </button>

                    <a
                      href="/start-project"
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#29BE3E] px-5 text-sm font-semibold text-white transition hover:shadow-[0_14px_28px_rgba(41,190,62,0.22)]"
                    >
                      Get started
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mx-auto mt-10 max-w-4xl text-center">
            <p className="text-xs leading-6 text-[#6B7280] sm:text-sm">
              These packages are presented as structured business support
              options. Final requirements, processing timelines, and
              deliverables may vary according to the business type, available
              documents, CAC record availability, NRS verification, applicable
              tax obligations, regulatory requirements, and the selected bank’s
              documentation policy. Octalve provides registration,
              documentation, onboarding, and application support but does not
              independently issue Tax IDs, tax certificates, Tax Clearance
              Certificates, or bank approvals.
            </p>
          </div>
        </div>
      </section>

      <PackageModal
        item={activePackage}
        onClose={() => setActivePackage(null)}
      />
    </>
  );
}
