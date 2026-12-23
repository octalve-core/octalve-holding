import { notFound, permanentRedirect } from "next/navigation";

import { MODEL_CONFIGS } from "@/data/models";
import { renderModelPage } from "@/lib/models/render-model-page";
import type { ModelSlug } from "@/types/model";

type ModelPageProps = {
  params: Promise<{
    model: string;
  }>;
};

export async function generateMetadata({ params }: ModelPageProps) {
  const { model } = await params;
  if (model === "workspace") return { title: "Octalve Workspace" };
  const config = MODEL_CONFIGS[model as ModelSlug];

  if (!config) {
    return {
      title: "Model Not Found",
      description: "The requested model could not be found.",
    };
  }

  return {
    title: config.seoTitle,
    description: config.seoDescription,
  };
}

export default async function ModelPage({ params }: ModelPageProps) {
  const { model } = await params;
  if (model === "workspace") permanentRedirect("https://workspace.octalve.com");
  const config = MODEL_CONFIGS[model as ModelSlug];

  if (!config) {
    notFound();
  }

  return renderModelPage(model as ModelSlug);
}
