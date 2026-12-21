import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  createUser,
  findUserByEmail,
  findUserById,
} from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";

// A real bcrypt hash of a random text. When the email does not exist we still
// compare against it, so the answer takes the same time as a real login and
// nobody can find out which emails are registered by measuring the time.
const DUMMY_HASH =
  "$2b$12$MMWV6.ZVz2dGNBlORhyEFuMtrSeyanp/Y/YUzgw90YnyrkMItrFfG";

// Create a customer account.
export const registerUser = async ({ name, email, password }) => {
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AppError("Email already registered", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  try {
    const userId = await createUser(name, email, hashedPassword);

    return {
      id: userId,
      name,
      email,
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
export const loginUser = async ({ email, password }) => {
  const user = await findUserByEmail(email);

  // Always run bcrypt, even when the email is unknown (see DUMMY_HASH).
  const isMatch = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);

  if (!user || !isMatch) {
    throw new AppError("Invalid email or password", 401);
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
