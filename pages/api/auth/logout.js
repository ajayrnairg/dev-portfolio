import {
  BACKEND_URL,
  clearAuthCookie,
  fetchBackendWithTimeout,
} from "../../../lib/backendConfig";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method not allowed" });
  }

  res.setHeader("Set-Cookie", clearAuthCookie(req));
  try {
    await fetchBackendWithTimeout(
      `${BACKEND_URL}/api/v1/auth/logout`,
      { method: "POST" },
      3000
    );
  } catch {
    // Best-effort backend cookie cleanup; same-origin cookie is already cleared
  }

  return res.status(200).json({ authenticated: false });
}
