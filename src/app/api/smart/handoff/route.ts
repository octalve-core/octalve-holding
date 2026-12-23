import {
  gatewayEnabled,
  readSmallRequest,
  workspaceRequest,
} from "@/lib/ai/workspace";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!gatewayEnabled())
    return Response.json(
      { error: "Open Workspace to contact support." },
      { status: 503 },
    );
  try {
    const body = await readSmallRequest(request);
    if (
      body?.consent !== true ||
      !["general", "service", "project", "billing"].includes(body?.category)
    )
      return Response.json(
        { error: "Select a category and consent." },
        { status: 400 },
      );
    const result = await workspaceRequest("handoff", {
      category: body.category,
    });
    return Response.json(
      { code: result.code },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "Could not start handoff. Open Workspace to contact support." },
      { status: 503 },
    );
  }
}
