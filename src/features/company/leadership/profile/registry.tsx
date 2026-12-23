import { notFound } from "next/navigation";
import { founderProfileSlug } from "../profiles";

import { OlamideIsmailProfilePage } from "./sections/olamide-ismail/page";
import { AdedotunIdowuProfilePage } from "./sections/adedotun-idowu/page";
import { ArowoloAminatProfilePage } from "./sections/arowolo-aminat/page";

const leadershipProfileRegistry = {
  [founderProfileSlug]: OlamideIsmailProfilePage,
  "adedotun-idowu": AdedotunIdowuProfilePage,
  "arowolo-aminat": ArowoloAminatProfilePage,
} as const;

type LeadershipProfileSlug = keyof typeof leadershipProfileRegistry;

export function renderLeadershipProfile(slug: string) {
  if (!Object.hasOwn(leadershipProfileRegistry, slug)) {
    notFound();
  }

  const ProfilePage = leadershipProfileRegistry[slug as LeadershipProfileSlug];

  return <ProfilePage />;
}
