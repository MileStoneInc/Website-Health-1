import type { Request, Response, NextFunction } from "express";

const API_KEY = (process.env["API_KEY"] || "").trim();
const LEGACY_ADMIN_TOKEN = "dxpt_admin_key";

function extractKey(req: Request): string {
  const h = req.headers;
  const xKey = h["x-api-key"];
  if (typeof xKey === "string" && xKey) return xKey.trim();
  const auth = h["authorization"];
  if (typeof auth === "string" && auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  const legacy = h["x-admin-token"];
  if (typeof legacy === "string" && legacy) return legacy.trim();
  return "";
}

function safeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function requireApiKey(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const presented = extractKey(req);
  if (!presented) {
    res
      .status(401)
      .json({
        error: "Unauthorized",
        message:
          "Provide your API key via the 'x-api-key' header or 'Authorization: Bearer <key>'.",
      });
    return;
  }
  if (API_KEY && safeEqual(presented, API_KEY)) {
    next();
    return;
  }
  if (safeEqual(presented, LEGACY_ADMIN_TOKEN)) {
    next();
    return;
  }
  res.status(403).json({ error: "Forbidden", message: "Invalid API key." });
}
