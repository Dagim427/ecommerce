import { useEffect, useState } from "react";

import {
  getProfile,
  loginUser,
  logoutUser,
  registerUser,
} from "../services/authService";
import { AuthContext } from "./AuthContext";

const readSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);

  useEffect(() => {
    localStorage.removeItem("token");

    if (!localStorage.getItem("user")) return;

    let ignore = false;

    getProfile()
      .then((freshUser) => {
        if (ignore) return;

        localStorage.setItem("user", JSON.stringify(freshUser));
        setUser(freshUser);
      })
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  const register = (userData) => registerUser(userData);

  const login = async (credentials) => {
    const { user } = await loginUser(credentials);

    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);

    return user;
  };

  const logout = async () => {
    await logoutUser().catch(() => null);

    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        register,
        login,
        logout,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
