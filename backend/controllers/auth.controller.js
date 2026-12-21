import * as authService from "../services/auth.service.js";
import { clearAuthCookie, setAuthCookie } from "../utils/authCookie.js";

export const register = async (req, res) => {
  const user = await authService.registerUser(req.body ?? {});

  res.status(201).json({
    message: "Registration successful",
    user,
  });
};

export const login = async (req, res) => {
  const { token, user } = await authService.loginUser(req.body ?? {});

  setAuthCookie(res, token);

  res.status(200).json({
    message: "Login successful",
    user,
  });
};

export const logout = (req, res) => {
  clearAuthCookie(res);

  res.status(200).json({ message: "Logged out" });
};

export const getProfile = async (req, res) => {
  const user = await authService.getUserProfile(req.user.id);

  res.status(200).json({ user });
};
