import React, { createContext, useContext, useEffect, useState } from "react";

import { api, getToken, setToken } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only "loading" if there is a saved token we still need to verify with the server
  const [loading, setLoading] = useState(() => Boolean(getToken()));
  // true after the user clicks Logout (as opposed to a session that expired)
  const [loggedOut, setLoggedOut] = useState(false);

  // On first load: if a token exists, ask the server who it belongs to
  useEffect(() => {
    if (!getToken()) return undefined;

    let cancelled = false;

    api
      .getProfile()
      .then(({ user: me }) => {
        if (!cancelled) setUser(me);
      })
      .catch((err) => {
        // Bad/expired token → forget it. Network error → keep it, user can retry later.
        if (!cancelled && err.status === 401) setToken(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Any API call that gets a 401 for a logged-in user ends the session
  useEffect(() => {
    const onUnauthorized = () => {
      setToken(null);
      setUser(null);
    };

    window.addEventListener("skillsync-unauthorized", onUnauthorized);
    return () => window.removeEventListener("skillsync-unauthorized", onUnauthorized);
  }, []);

  const login = async (email, password, remember = true) => {
    const { token, user: me } = await api.login({ email, password });
    setToken(token, remember);
    setLoggedOut(false);
    setUser(me);
    return me;
  };

  const register = async (payload) => {
    const { token, user: me } = await api.register(payload);
    setToken(token, true);
    setLoggedOut(false);
    setUser(me);
    return me;
  };

  const logout = () => {
    setToken(null);
    setLoggedOut(true);
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const { user: me } = await api.updateProfile(payload);
    setUser(me);
    return me;
  };

  const value = { user, loading, loggedOut, login, register, logout, updateProfile };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");

  return ctx;
}
