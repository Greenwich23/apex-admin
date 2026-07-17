import { createContext, useContext, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import apiClient from "../api/client";
import { queryClient } from "../lib/queryClient";

const AuthContext = createContext(undefined);

function getStoredUser() {
  try {
    const raw = localStorage.getItem("apex_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }) => {
      const response = await apiClient.post("/auth/login", { email, password });
      return response.data;
    },
  });

  async function login(email, password) {
    try {
      const result = await loginMutation.mutateAsync({ email, password });
      const loggedInUser = result.data.user;

      if (loggedInUser.role !== "admin") {
        return {
          success: false,
          message: "This account is not authorized for admin access.",
        };
      }

      localStorage.setItem("apex_token", result.data.token);
      localStorage.setItem("apex_user", JSON.stringify(loggedInUser));
      setUser(loggedInUser);

      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Login failed",
      };
    }
  }

  function logout() {
    localStorage.removeItem("apex_token");
    localStorage.removeItem("apex_user");
    setUser(null);
    queryClient.clear();
  }

  const value = {
    user,
    isAuthenticated: !!user,
    isAdmin: user?.role === "admin",
    login,
    logout,
    isLoggingIn: loginMutation.isPending,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
