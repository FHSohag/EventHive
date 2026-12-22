import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env.js";
import AppError from "../utils/AppError.js";

const authMiddleware = ( req: Request, res: Response, next: NextFunction ): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError("Authentication required", 401);
    }

    // Accept both "Bearer <token>" and raw tokens
    const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : authHeader;

    if (!token) {
      throw new AppError("Invalid token", 401);
    }

    const decoded = jwt.verify(token, config.jwt_secret);

    if (
      typeof decoded === "string" || !Number.isInteger(decoded.id) || decoded.id <= 0 || !["attendee", "organizer"].includes(decoded.role as string)
    ) {
      throw new AppError("Invalid token", 401);
    }

    req.user = {
      id: decoded.id,
      role: decoded.role as "attendee" | "organizer",
    };

    next();
  } catch (error) {
    next(
      error instanceof AppError ? error : new AppError("Invalid or expired token", 401)
    );
  }
};

export default authMiddleware;