
import type { Request, Response, NextFunction } from "express";
import { signup, login } from "./auth.service.js";

export const signupController = async (req: Request, res: Response, next: NextFunction ): Promise<void> => {
  try {
    const user = await signup(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const loginController = async ( req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await login(req.body);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};