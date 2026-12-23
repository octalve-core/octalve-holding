/** Optional, short-lived Vercel preview share authentication. Never used in production. */
type Environment = Record<string, string | undefined>;
let cached: { origin: string; token: string; cookie: string; until: number } | undefined;

export async function previewCookie(
  origin: URL,
  signal: AbortSignal,
  env: Environment = process.env,
  request: typeof fetch = fetch,
): Promise<string | undefined> {
  const token = env.SMART_WORKSPACE_PREVIEW_SHARE;
  if (!token) return undefined;
  if (env.VERCEL_ENV !== "preview" || env.SMART_RELEASE_TARGET !== "staging" ||
      origin.origin !== env.SMART_EXPECTED_WORKSPACE_ORIGIN || origin.protocol !== "https:" ||
      !origin.hostname.endsWith(".vercel.app") || origin.hostname === "octalve-workspace.vercel.app" ||
      origin.hostname === "octalve-suite-portal.vercel.app" || origin.username || origin.password ||
      origin.pathname !== "/" || origin.search || origin.hash || !/^[A-Za-z0-9_-]{16,512}$/.test(token)) {
    throw new Error("Preview share authentication requires a pinned staging deployment");
  }
  if (cached && cached.origin === origin.origin && cached.token === token && cached.until > Date.now())
    return cached.cookie;
  const link = new URL("/", origin);
  link.searchParams.set("_vercel_share", token);
  const response = await request(link, { method: "GET", redirect: "manual", cache: "no-store", signal });
  // A share link redirects to the same deployment and sets a temporary protection cookie.
  const location = response.headers.get("location");
  if (response.status < 300 || response.status >= 400 || !location ||
      new URL(location, origin).origin !== origin.origin) throw new Error("Preview share authentication failed");
  const raw = response.headers.getSetCookie?.() || [];
  const cookies = raw.map((value) => value.split(";", 1)[0]).filter((value) => /^[!#$%&'*+.^_`|~0-9A-Za-z-]+=[^;\r\n]+$/.test(value));
  if (!cookies.length) throw new Error("Preview protection cookie unavailable");
  const cookie = cookies.join("; ");
  cached = { origin: origin.origin, token, cookie, until: Date.now() + 5 * 60_000 };
  return cookie;
}
