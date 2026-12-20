import type { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError.js";

const authorize = (...allowedRoles: ("attendee" | "organizer")[]) => {
  return (req: Request, res: Response, next: NextFunction ): void => {
    if (!req.user) {
      next(new AppError("Authentication required", 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError("You are not authorized to perform this action", 403));
      return;
    }

    next();
  };
};

export default authorize;