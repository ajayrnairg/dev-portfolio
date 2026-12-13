import {
  AUTH_COOKIE_NAME,
  BACKEND_URL,
  clearAuthCookie,
  fetchBackendWithTimeout,
  getJwtRemainingSeconds,
  parseCookies,
} from "../../../lib/backendConfig";

const ALLOWED_SEGMENT_RE = /^[a-zA-Z0-9_-]+$/;

export default async function handler(req, res) {
  const { slug = [] } = req.query;
  const segments = Array.isArray(slug) ? slug : [slug];

  if (
    segments.length === 0 ||
    segments.some((seg) => !ALLOWED_SEGMENT_RE.test(String(seg)))
  ) {
    return res.status(400).json({ message: "Invalid admin API path" });
  }

  const cookies = parseCookies(req.headers.cookie || "");
  const token = cookies[AUTH_COOKIE_NAME];

  if (!token || getJwtRemainingSeconds(token) <= 0) {
    if (token) {
      res.setHeader("Set-Cookie", clearAuthCookie(req));
    }
    return res.status(401).json({ message: "Authentication required" });
  }

  const targetUrl = `${BACKEND_URL}/api/v1/admin/${segments.join("/")}`;
  const method = req.method || "GET";

  const fetchOptions = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  };

  const hasJsonBody =
    (method === "POST" || method === "PUT" || method === "PATCH") &&
    req.body !== undefined &&
    req.body !== "";

  if (hasJsonBody) {
    fetchOptions.headers["Content-Type"] = "application/json";
    fetchOptions.body = typeof req.body === "string" ? req.body : JSON.stringify(req.body);
  }

  try {
    const upstream = await fetchBackendWithTimeout(targetUrl, fetchOptions);

    if (upstream.status === 401 || upstream.status === 403) {
      res.setHeader("Set-Cookie", clearAuthCookie(req));
    }

    if (upstream.ok && method !== "GET" && typeof res.revalidate === "function") {
      // Refresh ISR cache for public pages before returning so Preview sees fresh SSR data
      await Promise.allSettled([
        res.revalidate("/"),
        res.revalidate("/about"),
        res.revalidate("/work"),
      ]);
    }

    if (upstream.status === 204) {
      return res.status(204).end();
    }

    const text = await upstream.text();
    let payload = null;
    try {
      payload = text ? JSON.parse(text) : null;
    } catch {
      payload = text ? { message: text } : null;
    }

    if (payload === null) {
      return res.status(upstream.status).end();
    }
    return res.status(upstream.status).json(payload);
  } catch (err) {
    if (err.name === "AbortError") {
      return res.status(504).json({ message: "Backend request timed out. Please try again." });
    }
    return res.status(502).json({ message: "Failed to reach backend service." });
  }
}
