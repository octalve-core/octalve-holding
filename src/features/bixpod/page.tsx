import ModelShell from "@/components/models/shared/model-shell";

import IAMimpactHero from "./components/hero";
// import BixpodCTA from "./components/cta";

export default function IamimpactPage() {
  return (
    <ModelShell layout="immersive">
      {/* <BixpodHero /> */}
      <IAMimpactHero />
      {/* <BixpodCTA /> */}
    </ModelShell>
  );
}
