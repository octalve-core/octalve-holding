import { founderProfile } from "../profiles";

export type LeadershipStripItem = {
  label: string;
  href: string;
};

export const leadershipStripLinks: LeadershipStripItem[] = [
  {
    label: "Leadership",
    href: "/leadership",
  },
  {
    label: founderProfile.name,
    href: "/leadership/olamide-ismail",
  },
  {
    label: "Adedotun Idowu",
    href: "/leadership/adedotun-idowu",
  },
  {
    label: "Arowolo Aminat",
    href: "/leadership/arowolo-aminat",
  },
];
