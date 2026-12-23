import type { Metadata } from "next";
import { LeadershipProfileRenderer } from "@/features/company/leadership/render-profile";
import {
  founderDetails,
  founderProfile,
  founderProfilePath,
} from "@/features/company/leadership/profiles";
import portrait from "@/assets/leadership/ismail-olamide.png";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug !== founderProfile.slug) return {};

  const title = `${founderProfile.name} | ${founderDetails.executiveTitle}, Octalve`;
  const url = `https://octalve.com${founderProfilePath}`;

  return {
    title,
    description: founderProfile.shortBio,
    alternates: { canonical: url },
    openGraph: {
      type: "profile",
      title,
      description: founderProfile.shortBio,
      url,
      images: [
        {
          url: new URL(portrait.src, url).href,
          width: portrait.width,
          height: portrait.height,
          alt: founderProfile.name,
        },
      ],
    },
  };
}

export default async function LeadershipProfileRoute({ params }: PageProps) {
  const { slug } = await params;

  return <LeadershipProfileRenderer slug={slug} />;
}
