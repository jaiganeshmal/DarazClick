import React, { useEffect, useState } from "react";
import api from "../services/api";
import logo from "../assets/logo.png";
import {
    FiMenu, FiX, FiHome, FiBriefcase, FiSend, FiCheckSquare, FiAward, FiUsers, FiPlay, FiMessageCircle, FiGlobe,
    FiHeadphones, FiClock, FiUser, FiSettings, FiLogOut, FiChevronDown, FiShield,
} from "react-icons/fi";
import { useLocation, useNavigate, NavLink } from "react-router-dom";
import NotificationBell from "../pages/dashboard/NotificationBell";
import { useAuth } from "../context/AuthContext";

const MENU_ITEMS = [
    { id: 1, title: "Dashboard", icon: <FiHome />, path: "/dashboard" },
    { id: 2, title: "Wallet", icon: <FiBriefcase />, path: "/dashboard/wallet" },
    { id: 3, title: "Withdraw", icon: <FiSend />, path: "/dashboard/withdraw" },
    { id: 4, title: "Tasks", icon: <FiCheckSquare />, path: "/dashboard/tasks" },
    { id: 5, title: "Packages", icon: <FiAward />, path: "/dashboard/packages" },
    { id: 6, title: "Referral", icon: <FiUsers />, path: "/dashboard/referral" },
    { id: 7, title: "Videos", icon: <FiPlay />, path: "/dashboard/videos" },
    { id: 8, title: "Channel", icon: <FiMessageCircle />, path: null, external: true },
    { id: 9, title: "Community", icon: <FiGlobe />, path: null, external: true },
    { id: 10, title: "Support", icon: <FiHeadphones />, path: "/dashboard/support" },
    { id: 11, title: "History", icon: <FiClock />, path: "/dashboard/history" },
    { id: 12, title: "Certifications", icon: <FiShield />, path: "/dashboard/certifications" },
];

const DashboardNavbar = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [links, setLinks] = useState({ channel: "", community: "" });

    const location = useLocation();
    const navigate = useNavigate();
    const { logout, user } = useAuth();

    useEffect(() => {
        const loadLinks = async () => {
            try {
                const res = await api.get("/settings");
                const s = res.data.data || {};
                setLinks({
                    channel: s.whatsappChannel || "",
                    community: s.whatsappCommunity || "",
                });
            } catch (_) {
                // settings fail ho to sidebar phir bhi chale
            }
        };
        loadLinks();
    }, []);

    const handleMenuClick = (item) => {
        if (item.external) {
            const url = item.title === "Channel" ? links.channel : links.community;
            if (!url) {
                alert("Link is not configured yet. Please contact support.");
                return;
            }
            window.open(url, "_blank", "noopener,noreferrer");
        } else {
            navigate(item.path);
        }
        setSidebarOpen(false);
    };

    const handleLogout = () => {
        setProfileOpen(false);
        logout();
    };

    const pageTitle = location.pathname.split("/").filter(Boolean).pop() || "dashboard";

    return (
        <>
            {/* ── TOP NAVBAR ── */}
            <div className="sticky top-0 z-40 w-full h-20 bg-white/90 backdrop-blur-md border-b border-orange-100 flex items-center justify-between px-4 sm:px-6">

                {/* LEFT */}
                <div className="flex items-center gap-4">
                    <button onClick={() => setSidebarOpen(true)}
                        className="w-11 h-11 rounded-xl flex items-center justify-center hover:bg-orange-50 transition-all duration-300 cursor-pointer">
                        <FiMenu className="text-2xl text-slate-700" />
                    </button>
                    <h1 className="text-2xl font-bold text-slate-900 capitalize">{pageTitle}</h1>
                    <NotificationBell />
                </div>

                {/* RIGHT — Profile */}
                <div className="relative">
                    <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 cursor-pointer">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-white shadow-lg flex-shrink-0">
                            {user?.profileImage
                                ? <img src={user.profileImage} alt="Profile" loading="lazy" className="w-full h-full object-cover" />
                                : <FiUser className="text-xl" />
                            }
                        </div>
                        <FiChevronDown className="text-slate-500 text-lg" />
                    </button>

                    {profileOpen && (
                        <>
                            <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                            <div className="absolute right-0 mt-4 w-64 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50">
                                <button onClick={() => { navigate("/dashboard/profile"); setProfileOpen(false); }}
                                    className="w-full flex items-center gap-4 px-5 py-4 hover:bg-orange-50 transition-all cursor-pointer">
                                    <FiUser className="text-xl text-[#FF6B00]" />
                                    <span className="text-base text-slate-700 font-medium">Profile</span>
                                </button>
                                <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-orange-50 transition-all cursor-pointer">
                                    <FiSettings className="text-xl text-slate-400" />
                                    <span className="text-base text-slate-700 font-medium">Settings</span>
                                </button>
                                <button className="w-full flex items-center gap-4 px-5 py-4 hover:bg-orange-50 transition-all cursor-pointer">
                                    <FiShield className="text-xl text-slate-400" />
                                    <span className="text-base text-slate-700 font-medium">2FA Security</span>
                                </button>
                                <div className="border-t border-slate-100" />
                                <button onClick={handleLogout}
                                    className="w-full flex items-center gap-4 px-5 py-4 hover:bg-red-50 transition-all cursor-pointer">
                                    <FiLogOut className="text-xl text-red-500" />
                                    <span className="text-base text-red-500 font-semibold">Logout</span>
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* ── OVERLAY ── */}
            {sidebarOpen && (
                <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 bg-black/30 z-40 backdrop-blur-sm" />
            )}

            {/* ── SIDEBAR ── */}
            <div className={`fixed top-0 left-0 h-screen w-[280px] bg-white z-50 transform transition-all duration-300 overflow-y-auto shadow-2xl border-r border-slate-100 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>

                {/* Header */}
                <div className="relative px-6 py-6 border-b border-slate-100">
                    <button onClick={() => setSidebarOpen(false)}
                        className="absolute right-4 top-4 w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-all cursor-pointer">
                        <FiX className="text-lg" />
                    </button>
                    <img src={logo} alt="DarazClick" onClick={() => navigate('/dashboard')} loading="lazy" className="w-32 mt-1 cursor-pointer" />
                    <span className="text-slate-400 text-xs mt-2 font-semibold tracking-widest uppercase block">
                        User Panel
                    </span>
                </div>

                {/* Menu */}
                <nav className="flex flex-col py-3 px-3">
                    {MENU_ITEMS.map((item) => {
                        if (item.external) {
                            return (
                                <button key={item.id} onClick={() => handleMenuClick(item)}
                                    className="flex items-center gap-4 px-4 py-3 rounded-2xl text-slate-500 hover:bg-orange-50 hover:text-[#FF6B00] transition-all duration-200 cursor-pointer w-full text-left mb-1">
                                    <span className="text-xl">{item.icon}</span>
                                    <span className="text-sm font-semibold">{item.title}</span>
                                </button>
                            );
                        }
                        return (
                            <NavLink key={item.id} to={item.path} end={item.path === "/dashboard"}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) =>
                                    `flex items-center gap-4 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 cursor-pointer mb-1 ${isActive
                                        ? "bg-gradient-to-r from-[#FF6B00] to-[#E91E8C] text-white shadow-md shadow-orange-200"
                                        : "text-slate-500 hover:bg-orange-50 hover:text-[#FF6B00]"
                                    }`
                                }>
                                <span className="text-xl">{item.icon}</span>
                                <span>{item.title}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                {/* Bottom */}
                <div className="px-6 py-5 border-t border-slate-100 mt-2">
                    {/* User info */}
                    {user && (
                        <div className="flex items-center gap-3 bg-orange-50 rounded-2xl px-4 py-3 mb-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                {user.firstName?.[0] || <FiUser />}
                            </div>
                            <div className="min-w-0">
                                <p className="text-slate-800 font-bold text-sm truncate">{user.firstName} {user.lastName}</p>
                                <p className="text-slate-400 text-xs truncate">{user.email}</p>
                            </div>
                        </div>
                    )}
                    <button onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-red-50 text-red-500 font-semibold text-sm hover:bg-red-100 transition-all cursor-pointer">
                        <FiLogOut className="text-base" /> Logout
                    </button>
                    <p className="text-slate-400 text-xs text-center mt-3">DarazClick v1.0</p>
                </div>
            </div>
        </>
    );
};

export default DashboardNavbar;