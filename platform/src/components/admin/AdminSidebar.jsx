import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FiX, FiGrid, FiUsers, FiUserPlus, FiList, FiVideo,
  FiDollarSign, FiFileText, FiLink, FiSettings,
  FiPackage, FiBell, FiZap, FiClock, FiAward,
  FiRotateCcw,
} from "react-icons/fi";
import logo from "../../assets/logo.png";

const MENU_ITEMS = [
  { id: 1,  title: "Dashboard",            icon: <FiGrid />,       path: "/admin",                    group: "main"    },
  { id: 2,  title: "All Users",            icon: <FiUsers />,      path: "/admin/users",              group: "users"   },
  // { id: 3,  title: "New User Requests",    icon: <FiUserPlus />,   path: "/admin/user-requests",      group: "users"   },
  { id: 4,  title: "Manage Packages",      icon: <FiPackage />,    path: "/admin/packages",           group: "content" },
  { id: 5,  title: "Manage Tasks",         icon: <FiList />,       path: "/admin/tasks",              group: "content" },
  { id: 6,  title: "Task History",         icon: <FiClock />,      path: "/admin/task-history",       group: "content" },
  { id: 7,  title: "Manage Videos",        icon: <FiVideo />,      path: "/admin/videos",             group: "content" },
  { id: 8,  title: "Manage Levels",        icon: <FiSettings />,   path: "/admin/levels",             group: "content" },
  { id: 17, title: "Site Settings",        icon: <FiSettings />,   path: "/admin/site-settings",      group: "content" },
  { id: 9,  title: "Withdraw Requests",    icon: <FiDollarSign />, path: "/admin/withdraw-requests",  group: "finance" },
  { id: 10, title: "Withdrawal Reports",   icon: <FiFileText />,   path: "/admin/withdrawal-reports", group: "finance" },
  { id: 11, title: "Referral Commissions", icon: <FiLink />,       path: "/admin/referrals",          group: "finance" },
  { id: 15, title: "Purchase History",     icon: <FiPackage />,    path: "/admin/package-History",    group: "finance" },
  { id: 16, title: "Purchase Requests",    icon: <FiClock />,      path: "/admin/purchase-requests",  group: "finance" },
  { id: 12, title: "Login Popups",         icon: <FiBell />,       path: "/admin/popups",             group: "notif"   },
  { id: 13, title: "Side Notifications",   icon: <FiZap />,        path: "/admin/notifications",      group: "notif"   },
  { id: 14, title: "Push Notifications",   icon: <FiBell />,       path: "/admin/push-notifications", group: "notif"   },
  { id: 15, title: "Certifications",       icon: <FiAward />,      path: "/admin/certifications",     group: "content" },
  { id: 16, title: "Refund Requests", icon: <FiRotateCcw />, path: "/admin/refunds", group: "finance" },
];

const GROUP_LABELS = {
  main:    null,
  users:   "Users",
  content: "Content",
  finance: "Finance",
  notif:   "Notifications",
};

const AdminSidebar = ({ isOpen, onClose }) => {
  let navigate = useNavigate();
  const groups = ["main", "users", "content", "finance", "notif"];

  return (
    <>
      {isOpen && (
        <div onClick={onClose} className="fixed inset-0 bg-black/30 z-40 lg:hidden backdrop-blur-sm" />
      )}

      <div className={`
        fixed top-0 left-0 h-screen w-[270px] bg-white z-50 border-r border-slate-100
        flex flex-col overflow-y-auto transition-transform duration-300 shadow-2xl
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:z-auto lg:h-screen lg:flex-shrink-0
      `}>

        {/* TOP */}
        <div className="relative flex flex-col px-5 py-5 border-b border-slate-100">
          <button onClick={onClose}
            className="absolute right-4 top-4 w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-all cursor-pointer lg:hidden">
            <FiX className="text-lg" />
          </button>
          <img src={logo} alt="DarazClick" onClick={()=> navigate('/admin')} loading="lazy" className="w-32 cursor-pointer" />
          <span className="text-slate-400 text-xs mt-1.5 font-semibold tracking-widest uppercase">
            Admin Panel
          </span>
        </div>

        {/* MENU */}
        <nav className="flex flex-col py-3 px-3 flex-1">
          {groups.map((group) => {
            const items = MENU_ITEMS.filter(m => m.group === group);
            const label = GROUP_LABELS[group];
            return (
              <div key={group}>
                {label && (
                  <p className="px-3 pt-4 pb-1.5 text-slate-400 text-xs font-bold uppercase tracking-widest">
                    {label}
                  </p>
                )}
                {items.map((item) => (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    end={item.path === "/admin"}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 cursor-pointer mb-0.5 ${
                        isActive
                          ? "bg-gradient-to-r from-[#FF6B00] to-[#E91E8C] text-white shadow-md shadow-orange-200"
                          : "text-slate-500 hover:bg-orange-50 hover:text-[#FF6B00]"
                      }`
                    }
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span>{item.title}</span>
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        {/* BOTTOM */}
        <div className="px-5 py-4 border-t border-slate-100">
          <p className="text-slate-400 text-xs text-center">DarazClick Admin v1.0</p>
        </div>
      </div>
    </>
  );
};

export default AdminSidebar;