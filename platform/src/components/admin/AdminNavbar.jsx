import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiMenu, FiUser, FiChevronDown, FiSettings, FiLogOut } from "react-icons/fi";
import { useAdminAuth } from "../../context/AdminAuthContext";

const PAGE_TITLES = {
  "/admin": "Dashboard",
  "/admin/profile": "Admin Profile",
  "/admin/users": "All Users",
  "/admin/user-requests": "New User Requests",
  "/admin/tasks": "Manage Tasks",
  "/admin/videos": "Manage Videos",
  "/admin/withdraw-requests": "Withdraw Requests",
  "/admin/withdrawal-reports": "Withdrawal Reports",
  "/admin/referrals": "Referral Commissions",
  "/admin/levels": "Manage Levels",
  "/admin/packages": "Manage Packages",
  "/admin/popups": "Login Popups",
  "/admin/notifications": "Side Notifications",
  "/admin/task-history": "Task History",
  "/admin/push-notifications": "Push Notifications",
  "/admin/package-History": "Purchase History",
  "/admin/purchase-requests": "Purchase Requests",
  "/admin/site-settings": "Site Settings",
  "/admin/certifications": "Certifications",
  "/admin/refunds": "Refund Requests",
};

const AdminNavbar = ({ onMenuClick }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { adminLogout, adminUser } = useAdminAuth();

  const pageTitle = PAGE_TITLES[location.pathname] || "Admin Panel";

  const handleLogout = () => {
    setDropdownOpen(false);
    adminLogout();
  };

  return (
    <div className="sticky top-0 z-30 w-full h-18 bg-white border-b border-slate-100 flex items-center justify-between px-4 sm:px-6 py-4 shadow-sm">

      {/* LEFT */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-100 transition-all duration-200 cursor-pointer lg:hidden"
        >
          <FiMenu className="text-2xl text-slate-700" />
        </button>

        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          {pageTitle}
        </h1>
      </div>

      {/* RIGHT — Profile */}
      <div className="relative">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-white shadow-md">
            <FiUser className="text-lg" />
          </div>
          <div className="hidden sm:flex flex-col items-start">
            <span className="text-slate-800 font-semibold text-sm leading-tight">
              {adminUser?.name || adminUser?.firstName || "Admin"}
            </span>
            <span className="text-slate-400 text-xs">Super Admin</span>
          </div>
          <FiChevronDown className="text-slate-400 text-lg" />
        </button>

        {/* DROPDOWN */}
        {dropdownOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setDropdownOpen(false)} />
            <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50">
              <button
                onClick={() => { navigate("/admin/profile"); setDropdownOpen(false); }}
                className="w-full flex items-center gap-3 px-5 py-4 hover:bg-slate-50 transition-all duration-200 cursor-pointer"
              >
                <FiSettings className="text-slate-400 text-lg" />
                <span className="text-slate-700 text-base">Settings</span>
              </button>

              <div className="border-t border-slate-100" />

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-5 py-4 hover:bg-red-50 transition-all duration-200 cursor-pointer"
              >
                <FiLogOut className="text-red-500 text-lg" />
                <span className="text-red-500 font-medium text-base">Logout</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminNavbar;