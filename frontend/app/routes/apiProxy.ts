import { backend } from "~/lib/backend.server";
import type { Route } from "./+types/apiProxy";

export async function loader({ request }: Route.LoaderArgs) {
  const { pathname, search } = new URL(request.url);

  let upstream: Response;
  try {
    upstream = await fetch(`${backend.url}${pathname}${search}`, {
      headers: {
        Accept: request.headers.get("Accept") ?? "*/*",
        Authorization: `Bearer ${backend.pat}`,
      },
      signal: request.signal,
    });
  } catch (error) {
    if (request.signal.aborted) throw error;
    console.error("[api-proxy] Backend request failed:", error);
    return Response.json({ error: "Backend unavailable" }, { status: 502 });
  }

  const headers = new Headers();
  const contentType = upstream.headers.get("Content-Type");
  if (contentType) headers.set("Content-Type", contentType);

  if (contentType?.startsWith("text/event-stream")) {
    // no-transform stops the server's compression from buffering the stream
    headers.set("Cache-Control", "no-cache, no-transform");
  } else {
    const cacheControl = upstream.headers.get("Cache-Control");
    if (cacheControl) headers.set("Cache-Control", cacheControl);
  }

  return new Response(upstream.body, { status: upstream.status, headers });
}
