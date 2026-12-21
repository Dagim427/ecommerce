import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  createUser,
  findUserByEmail,
  findUserById,
} from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A real bcrypt hash of a random text. When the email does not exist we still
// compare against it, so the answer takes the same time as a real login and
// nobody can find out which emails are registered by measuring the time.
const DUMMY_HASH =
  "$2b$12$MMWV6.ZVz2dGNBlORhyEFuMtrSeyanp/Y/YUzgw90YnyrkMItrFfG";

// Create a customer account.
export const registerUser = async ({ name, email, password } = {}) => {
  if (!name || !email || !password) {
    throw new AppError("All fields are required", 400);
  }

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    throw new AppError("Name, email and password must be text", 400);
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanName || !EMAIL_PATTERN.test(cleanEmail)) {
    throw new AppError("Enter a valid name and email", 400);
  }

  if (password.length < 8) {
    throw new AppError("Password must be at least 8 characters", 400);
  }

  // bcrypt only reads the first 72 characters
  if (password.length > 72) {
    throw new AppError("Password must be 72 characters or fewer", 400);
  }

  const existingUser = await findUserByEmail(cleanEmail);

  if (existingUser) {
    throw new AppError("Email already registered", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  try {
    const userId = await createUser(cleanName, cleanEmail, hashedPassword);

    return {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      role: "customer",
    };
  } catch (error) {
    // Two people registered the same email at the same moment.
    if (error.code === "ER_DUP_ENTRY") {
      throw new AppError("Email already registered", 409);
    }

    throw error;
  }
};

// Check the password and create a login token.
export const loginUser = async ({ email, password } = {}) => {
  if (!email || !password) {
    throw new AppError("Email and password required", 400);
  }

  if (typeof email !== "string" || typeof password !== "string") {
    throw new AppError("Email and password must be text", 400);
  }

  const user = await findUserByEmail(email.trim().toLowerCase());

  // Always run bcrypt, even when the email is unknown (see DUMMY_HASH).
  const isMatch = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);

  if (!user || !isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "1d",
    },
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

// Get the logged-in user.
export const getUserProfile = async (userId) => {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};
