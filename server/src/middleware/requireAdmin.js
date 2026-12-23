import { ADMIN_COOKIE, verifySessionToken } from "../lib/auth.js";

function readCookie(header, name) {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

export function requireAdmin(req, res, next) {
  const token = readCookie(req.headers.cookie, ADMIN_COOKIE);
  if (!verifySessionToken(token)) {
    return res.status(401).json({ ok: false, error: "مش مسموح" });
  }
  return next();
}
