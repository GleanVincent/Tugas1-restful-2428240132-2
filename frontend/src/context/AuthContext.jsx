import { useEffect, useState } from "react";
import api, { getApiError } from "../api";
import AuthContext from "./auth-context.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() =>
    Boolean(sessionStorage.getItem("token")),
  );
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (!token) return undefined;

    let active = true;
    api
      .get("/Auth/me")
      .then(({ data }) => {
        if (active) setUser(data.user);
      })
      .catch((error) => {
        if (error.response?.status === 401) {
          sessionStorage.removeItem("token");
          if (active) setUser(null);
        } else if (active) {
          setSessionError(getApiError(error));
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const { data } = await api.post("/Auth/login", credentials);
    sessionStorage.setItem("token", data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    sessionStorage.removeItem("token");
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, checking, sessionError, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
