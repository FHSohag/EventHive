import jwt from "jsonwebtoken";
import config from "../../config/env.js";
import bcrypt from "bcrypt";
import AppError from "../../utils/AppError.js";
import { findUserByEmail, createUser } from "./auth.repository.js";

// SignUp service
interface SignupData {
  name: string;
  email: string;
  password: string;
  role?: "attendee" | "organizer";
}

export const signup = async (data: SignupData) => {
  const { name, email, password, role = "attendee" } = data;

  // Validate required fields
  if (!name || !email || !password) {
    throw new AppError("Name, email and password are required", 400);
  }

  // Validate role
  if (!["attendee", "organizer"].includes(role)) {
    throw new AppError("Invalid user role", 400);
  }

  // Check whether email already exists
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AppError("Email already registered", 409);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = await createUser(name, email, hashedPassword, role);

  // Never return password
  const { password: _, ...userWithoutPassword } = user;

  return userWithoutPassword;
};

// Login service
interface LoginData {
  email: string;
  password: string;
}

export const login = async (data: LoginData) => {
  const { email, password } = data;

  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const user = await findUserByEmail(email);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    config.jwt_secret,
    {
      expiresIn: config.jwt_expires_in,
    } as jwt.SignOptions,
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};
