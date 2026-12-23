import ModelShell from "@/components/models/shared/model-shell";
import { LeadershipStripNav } from "@/features/company/leadership/shared/leadership-strip-nav";

import { OlamideHero } from "./sections/hero";
import { OlamideStory } from "./sections/story";
import { OlamideFocus } from "./sections/focus";
import { OlamidePurpose } from "./sections/purpose";
import { OlamideCredentials } from "./sections/credentials";
import { OlamideResources } from "./sections/resources";

export function OlamideIsmailProfilePage() {
  return (
    <ModelShell secondaryNavigation={<LeadershipStripNav />}>
      <div className="bg-white">
        <OlamideHero />
        <OlamideStory />
        <OlamideFocus />
        <OlamidePurpose />
        <OlamideCredentials />
        <OlamideResources />
      </div>
    </ModelShell>
  );
}
