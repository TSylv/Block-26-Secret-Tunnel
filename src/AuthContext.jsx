import { createContext, useContext, useState } from "react";

const API = "https://fsa-jwt-practice.herokuapp.com";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState();
  const [location, setLocation] = useState("GATE");


  async function signup(username) {
    const res = await fetch(`${API}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username,
        password: "super-secret-999",
      }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data?.message || "Signup failed");
    }

    setToken(data.token);
    setLocation("TABLET");
    return data;
  }

  // --- authenticate ---
  async function authenticate() {
    if (!token) {
      throw new Error("No token available — please sign up first.");
    }

    const res = await fetch(`${API}/authenticate`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data?.message || "Authentication failed");
    }

    setLocation("TUNNEL");
    return data;
  }

  const value = { location, token, signup, authenticate };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw Error("useAuth must be used within an AuthProvider");
  return context;
}
