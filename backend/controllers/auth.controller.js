import * as authService from "../services/auth.service.js";
import { clearAuthCookie, setAuthCookie } from "../utils/authCookie.js";

// REGISTER CUSTOMER
export const register = async (req, res) => {
  const user = await authService.registerUser(req.body ?? {});

  res.status(201).json({
    message: "Registration successful",
    user,
  });
};

// LOGIN CUSTOMER OR ADMIN
export const login = async (req, res) => {
  const { token, user } = await authService.loginUser(req.body ?? {});

  // The token goes into an httpOnly cookie. It is never sent in the body,
  // so the website's JavaScript cannot read or store it.
  setAuthCookie(res, token);

  res.status(200).json({
    message: "Login successful",
    user,
  });
};

// LOGOUT: remove the login cookie
export const logout = (req, res) => {
  clearAuthCookie(res);

  res.status(200).json({ message: "Logged out" });
};

// GET LOGGED-IN USER
export const getProfile = async (req, res) => {
  const user = await authService.getUserProfile(req.user.id);

  res.status(200).json({ user });
};
