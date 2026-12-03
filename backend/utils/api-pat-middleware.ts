import { createHash, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

const API_PAT = process.env.API_PAT?.trim();

if (!API_PAT) {
  throw new Error("API_PAT must be set: every /api request needs it");
}

// Hash PAT for constant length binary token for timing safe equal comparison
const hashify = (value: string) => createHash("sha256").update(value).digest();
const expectedHash = hashify(API_PAT);

export function requireApiPat(req: Request, res: Response, next: NextFunction) {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");

  if (
    scheme !== "Bearer" ||
    !token ||
    !timingSafeEqual(hashify(token), expectedHash)
  ) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  next();
}
