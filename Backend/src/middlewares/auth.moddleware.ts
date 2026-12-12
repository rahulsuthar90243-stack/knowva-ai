import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

function getToken(req: Request) {
  const authorization = req.headers.authorization;
  const bearerToken = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (bearerToken) return bearerToken;

  const cookies = req.headers.cookie?.split(";");
  const tokenCookie = cookies?.find((cookie) => cookie.trim().startsWith("token="));
  return tokenCookie?.slice(tokenCookie.indexOf("=") + 1).trim();
}

export const authenticated = (req: Request, res: Response, next: NextFunction) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: "Authentication is not configured." });
  }

  const token = getToken(req);
  if (!token) return res.status(401).json({ message: "Not authenticated" });

  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, secret);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  if (typeof decoded === "string" || typeof decoded.id !== "string") {
    return res.status(401).json({ message: "Invalid or expired token" });
  }

  req.userId = decoded.id;
  return next();
};
