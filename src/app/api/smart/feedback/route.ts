import {
  gatewayEnabled,
  readSmallRequest,
  verifyFeedback,
  workspaceRequest,
} from "@/lib/ai/workspace";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!gatewayEnabled())
    return Response.json({ error: "Feedback unavailable" }, { status: 503 });
  try {
    const body = await readSmallRequest(request);
    const claims = verifyFeedback(body?.token);
    if (
      !claims ||
      !["helpful", "incorrect", "incomplete", "other"].includes(body?.rating)
    )
      return Response.json({ error: "Invalid feedback" }, { status: 400 });
    await workspaceRequest("feedback", { ...claims, rating: body.rating });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Could not save feedback" }, { status: 400 });
  }
}
