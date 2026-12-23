import type { StaticImageData } from "next/image";

import ismailOlamideImage from "@/assets/leadership/ismail-olamide.png";
import adedotunIdowuImage from "@/assets/leadership/adedotun-idowu.png";
import arowoloAminatImage from "@/assets/leadership/arowolo-aminat.png";

import {
  founderProfileSlug,
  leadershipProfiles,
  type LeadershipProfile,
} from "./profiles";
export { leadershipPageContent } from "./profiles";

export type LeadershipMember = LeadershipProfile & { image: StaticImageData };
const images: Record<string, StaticImageData> = {
  [founderProfileSlug]: ismailOlamideImage,
  "adedotun-idowu": adedotunIdowuImage,
  "arowolo-aminat": arowoloAminatImage,
};
export const leadershipMembers: LeadershipMember[] = leadershipProfiles.map(
  (profile) => ({
    ...profile,
    image: images[profile.slug],
  }),
);

export function getLeadershipMemberBySlug(slug: string) {
  return leadershipMembers.find((member) => member.slug === slug);
}
