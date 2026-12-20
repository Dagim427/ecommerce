import * as authService from "../services/auth.service.js";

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

  res.status(200).json({
    message: "Login successful",
    token,
    user,
  });
};

// GET LOGGED-IN USER
export const getProfile = async (req, res) => {
  const user = await authService.getUserProfile(req.user.id);

  res.status(200).json({ user });
};
