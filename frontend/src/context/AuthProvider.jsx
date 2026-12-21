import { useEffect, useState } from "react";

import {
  getProfile,
  loginUser,
  logoutUser,
  registerUser,
} from "../services/authService";
import { AuthContext } from "./AuthContext";

// The login token is an httpOnly cookie that JavaScript cannot read. Only the
// public user details (name, email, role) are kept here, to show the right
// menu at once. The server still checks the cookie on every request, so
// changing this value by hand gives no extra rights.
const readSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);

  // When the page opens, ask the server whether the login is still valid and
  // refresh the user details (for example a changed role).
  useEffect(() => {
    // Remove the token that older versions kept in localStorage.
    localStorage.removeItem("token");

    if (!localStorage.getItem("user")) return;

    let ignore = false;

    getProfile()
      .then((freshUser) => {
        if (ignore) return;

        localStorage.setItem("user", JSON.stringify(freshUser));
        setUser(freshUser);
      })
      // An expired login (401) is handled in api.js. Other errors, such as a
      // sleeping server, must not log the user out.
      .catch(() => {});

    return () => {
      ignore = true;
    };
  }, []);

  // Register a new user.
  const register = (userData) => registerUser(userData);

  // Login an existing user. The server sets the cookie.
  const login = async (credentials) => {
    const { user } = await loginUser(credentials);

    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);

    return user;
  };

  // Logout: the server removes the cookie.
  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Even if the server cannot be reached, leave on this device.
    }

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
