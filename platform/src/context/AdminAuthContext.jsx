import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [adminUser, setAdminUser]   = useState(null);
  const [adminToken, setAdminToken] = useState(null);
  const [loading, setLoading]       = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const storedToken = localStorage.getItem("adminToken");
    if (storedToken) {
      setAdminToken(storedToken);
      // ✅ localStorage se user nahi — database se fresh fetch karo
      api.get("/user/profile", {
        headers: { Authorization: `Bearer ${storedToken}` }
      })
      .then(res => {
        const freshUser = res.data.data;
        // ✅ Admin check
        if (freshUser?.isAdmin === true) {
          setAdminUser(freshUser);
        } else {
          localStorage.removeItem("adminToken");
          setAdminToken(null);
          setAdminUser(null);
        }
      })
      .catch(() => {
        localStorage.removeItem("adminToken");
        setAdminToken(null);
        setAdminUser(null);
      })
      .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const adminLogin = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post("/auth/login", { email, password, isAdmin: true });

      const receivedToken = response.data.token || response.data.data?.token;
      const receivedUser  = response.data.data?.user || response.data.data;

      if (!receivedToken || !receivedUser) {
        throw new Error("Invalid response format from server");
      }

      if (receivedUser.isAdmin !== true) {
        throw new Error("Not authorized as admin");
      }

      setAdminToken(receivedToken);
      setAdminUser(receivedUser);

      // ✅ Sirf token save karo — user nahi
      localStorage.setItem("adminToken", receivedToken);

      navigate("/admin");
      return { success: true };
    } catch (error) {
      console.error("Admin login error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const adminLogout = async () => {
    try {
      await api.post("/admin/logout");
    } catch (err) {
      console.error(err);
    } finally {
      localStorage.removeItem("adminToken"); // ✅ sirf token remove
      setAdminToken(null);
      setAdminUser(null);
      navigate("/admin/login");
    }
  };

  return (
    <AdminAuthContext.Provider value={{ adminUser, adminToken, loading, adminLogin, adminLogout, setAdminUser }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
};