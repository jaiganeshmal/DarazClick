import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]     = useState(null);
  const [token, setToken]   = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
      // ✅ localStorage se user nahi — database se fresh fetch karo
      api.get("/user/profile", {
        headers: { Authorization: `Bearer ${storedToken}` }
      })
      .then(res => setUser(res.data.data))
      .catch(() => {
        // Token invalid — logout karo
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post("/auth/login", { email, password });

      const receivedToken = response.data.token || response.data.data?.token;
      const receivedUser  = response.data.data?.user || response.data.data;

      if (!receivedToken || !receivedUser) {
        throw new Error("Invalid response format from server");
      }

      setToken(receivedToken);
      setUser(receivedUser);

      // ✅ Sirf token save karo — user nahi
      localStorage.setItem("token", receivedToken);

      if (receivedUser.isAdmin === true) {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
      return { success: true };
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error(err);
    } finally {
      localStorage.removeItem("token"); // ✅ sirf token remove
      setToken(null);
      setUser(null);
      navigate("/");
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};