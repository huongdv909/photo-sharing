import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import fetchModel from "../lib/fetchModelData";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchModel("/admin/me")
      .then((user) => {
        if (active) setCurrentUser(user);
      })
      .catch(() => {
        if (active) setCurrentUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (loginName, password) => {
    const user = await fetchModel("/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login_name: loginName, password }),
    });
    setCurrentUser(user);
    return user;
  }, []);

  const logout = useCallback(async () => {
    await fetchModel("/admin/logout", { method: "POST" });
    setCurrentUser(null);
  }, []);

  const value = useMemo(() => ({
    currentUser,
    authLoading,
    login,
    logout,
    setCurrentUser,
  }), [currentUser, authLoading, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
