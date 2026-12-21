import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  createUser,
  findUserByEmail,
  findUserById,
} from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";

const DUMMY_HASH =
  "$2b$12$MMWV6.ZVz2dGNBlORhyEFuMtrSeyanp/Y/YUzgw90YnyrkMItrFfG";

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
    if (error.code === "ER_DUP_ENTRY") {
      throw new AppError("Email already registered", 409);
    }

    throw error;
  }
};

export const loginUser = async ({ email, password }) => {
  const user = await findUserByEmail(email);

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

export const getUserProfile = async (userId) => {
  const user = await findUserById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};
