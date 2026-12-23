import type { StaticImageData } from "next/image";

import gravitasImage from "@/assets/suite/portfolio/octalveportfolio1.png";
import ihhcImage from "@/assets/suite/portfolio/octalveportfolio2.png";
import helioxImage from "@/assets/suite/portfolio/octalveportfolio3.png";
import safedeenhqBrandImage from "@/assets/suite/portfolio/octalveportfolio4.png";
import arinImage from "@/assets/suite/portfolio/octalveportfolio5.png";
import emprofitBrandImage from "@/assets/suite/portfolio/octalveportfolio6.png";

import {
  brandingProjectDataById,
  brandingProjectIds,
  type BrandingProjectData,
  type BrandingProjectDataId,
} from "./public-projects";
export {
  portfolioFilters,
  websiteProjectIds,
  websiteProjectsById,
  websiteProjects,
  brandingProjectIds,
} from "./public-projects";
export type {
  PortfolioFilter,
  WebsiteProject,
  WebsiteProjectId,
  BrandingProjectDataId as BrandingProjectId,
} from "./public-projects";

export type BrandingProject = BrandingProjectData & { image: StaticImageData };
const images: Record<BrandingProjectDataId, StaticImageData> = {
  gravitas: gravitasImage,
  ihhc: ihhcImage,
  heliox: helioxImage,
  "safedeenhq-brand": safedeenhqBrandImage,
  arin: arinImage,
  "emprofit-brand": emprofitBrandImage,
};
export const brandingProjectsById = Object.fromEntries(
  brandingProjectIds.map((id) => [
    id,
    { ...brandingProjectDataById[id], image: images[id] },
  ]),
) as Record<BrandingProjectDataId, BrandingProject>;
export const brandingProjects: BrandingProject[] = brandingProjectIds.map(
  (id) => brandingProjectsById[id],
);
