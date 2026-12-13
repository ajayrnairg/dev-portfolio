import {
  AUTH_COOKIE_NAME,
  clearAuthCookie,
  decodeJwtPayload,
  getJwtRemainingSeconds,
  parseCookies,
} from "../../../lib/backendConfig";

export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ message: "Method not allowed" });
  }

  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

  const cookies = parseCookies(req.headers.cookie || "");
  const token = cookies[AUTH_COOKIE_NAME];

  if (!token) {
    return res.status(200).json({ authenticated: false });
  }

  const remaining = getJwtRemainingSeconds(token);
  if (remaining <= 0) {
    res.setHeader("Set-Cookie", clearAuthCookie(req));
    return res.status(200).json({ authenticated: false });
  }

  const payload = decodeJwtPayload(token);
  return res.status(200).json({
    authenticated: true,
    email: payload?.sub || null,
    expiresIn: remaining,
  });
}
