import { encode } from "@toon-format/toon";

export function isToonEnabled(): boolean {
  return (
    process.env.ENABLE_TOON === "1" ||
    process.env.ENABLE_TOON === "true" ||
    process.env.MCP_ENABLE_TOON === "1" ||
    process.env.MCP_ENABLE_TOON === "true"
  );
}

/**
 * Intercepts MCP JSON responses and converts them to TOON when:
 * - ENABLE_TOON or MCP_ENABLE_TOON is set
 * - Client sends Accept: application/toon (in addition to required application/json, text/event-stream)
 */
export async function toonResponseInterceptor(
  res: Response,
  acceptHeader: string | undefined
): Promise<Response | null> {
  if (
    !isToonEnabled() ||
    !acceptHeader?.includes("application/toon") ||
    !res.headers.get("Content-Type")?.includes("application/json")
  ) {
    return null;
  }

  const body = await res.clone().json();
  const toonBody = encode(body);
  const headers = new Headers(res.headers);
  headers.set("Content-Type", "application/toon");

  return new Response(toonBody, {
    status: res.status,
    headers,
  });
}
