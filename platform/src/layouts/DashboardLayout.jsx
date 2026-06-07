import React from "react";
import { Outlet } from "react-router-dom";
import DashboardNavbar from "./DashboardNavbar";
import LoginPopup from "../pages/dashboard/LoginPopup";
import { useAuth } from "../context/AuthContext";

const DashboardLayout = () => {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-cyan-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          {/* Logo ya spinner */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center shadow-lg shadow-orange-200 animate-pulse">
            <span className="text-white font-extrabold text-2xl">D</span>
          </div>
          {/* Spinner */}
          <div className="w-8 h-8 border-4 border-orange-200 border-t-[#FF6B00] rounded-full animate-spin" />
          <p className="text-slate-400 text-sm font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-cyan-50">
      <DashboardNavbar />
      <LoginPopup />
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;