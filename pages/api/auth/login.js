import {
  BACKEND_URL,
  fetchBackendWithTimeout,
  getJwtRemainingSeconds,
  serializeAuthCookie,
} from "../../../lib/backendConfig";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { email, password } = req.body || {};
  if (!email || !String(email).trim() || !password || !String(password).trim()) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const upstream = await fetchBackendWithTimeout(`${BACKEND_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: String(email).trim(),
        password: String(password),
      }),
    });

    const text = await upstream.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text || "Unexpected response from authentication server" };
    }

    if (!upstream.ok || !data?.token) {
      return res
        .status(upstream.ok ? 401 : upstream.status)
        .json({ message: data?.message || "Invalid email or password." });
    }

    const maxAge = getJwtRemainingSeconds(data.token) || 86400;
    res.setHeader("Set-Cookie", serializeAuthCookie(data.token, req, maxAge));
    return res.status(200).json({ authenticated: true, email: String(email).trim() });
  } catch (err) {
    if (err.name === "AbortError") {
      return res
        .status(504)
        .json({ message: "Authentication server timed out. Please try again." });
    }
    return res.status(502).json({ message: "Unable to reach authentication server." });
  }
}
