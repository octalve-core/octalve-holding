import type { Metadata } from "next";
import ContactPageFeature from "@/features/contact/page";
import SiteShell from "@/components/layout/site-shell";

export const metadata: Metadata = {
  title: "Contact Us | Octalve",
  description:
    "Reach out to Octalve for inquiries, support, collaborations, and project discussions.",
};

export default function ContactPage() {
  return (
    <SiteShell>
      <ContactPageFeature />
    </SiteShell>
  );
}
