// src/pages/admin/AdminLogin.jsx

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiMail, FiLock, FiEye, FiEyeOff, FiShield } from "react-icons/fi";
import logo from "../../assets/logo.png";
import { useAdminAuth } from "../../context/AdminAuthContext";

const AdminLogin = () => {
    const [form, setForm] = useState({ email: "", password: "" });
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { adminLogin } = useAdminAuth();

    const handle = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(""); };

    const handleSubmit = async () => {
        if (!form.email || !form.password) return setError("Please fill all fields.");

        setLoading(true);
        try {
            // Real API invocation through administrative auth context
            await adminLogin(form.email, form.password);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Invalid email or password, or not authorized as administrator."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => { if (e.key === "Enter") handleSubmit(); };

    return (
        <div className="min-h-screen bg-white flex items-center justify-center px-4 font-sans">
            <div className="w-full max-w-md">

                {/* Card */}
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden">

                    {/* Top gradient bar */}
                    <div className="h-2 bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]" />

                    <div className="px-8 py-8">

                        {/* Logo + Title */}
                        <div className="flex flex-col items-center gap-3 mb-8">
                            <img src={logo} alt="DarazClick" loading="lazy" className="w-36" />
                            <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-2xl px-4 py-2">
                                <FiShield className="text-orange-500 text-lg" />
                                <span className="text-orange-600 font-bold text-sm uppercase tracking-wide">Admin Panel</span>
                            </div>
                            <p className="text-slate-400 text-sm text-center mt-1">
                                Sign in to access the admin dashboard
                            </p>
                        </div>

                        {/* Form */}
                        <div className="flex flex-col gap-4">

                            {/* Email */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-slate-600 text-sm font-semibold">Email Address</label>
                                <div className="flex items-center gap-3 h-13 px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
                                    <FiMail className="text-slate-400 text-lg flex-shrink-0" />
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handle}
                                        onKeyDown={handleKeyDown}
                                        placeholder="admin@darazclick.com"
                                        className="flex-1 bg-transparent outline-none text-slate-700 text-sm"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-slate-600 text-sm font-semibold">Password</label>
                                <div className="flex items-center gap-3 h-13 px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-100 transition-all">
                                    <FiLock className="text-slate-400 text-lg flex-shrink-0" />
                                    <input
                                        type={showPass ? "text" : "password"}
                                        name="password"
                                        value={form.password}
                                        onChange={handle}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Enter your password"
                                        className="flex-1 bg-transparent outline-none text-slate-700 text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPass(!showPass)}
                                        className="text-slate-400 hover:text-slate-600 cursor-pointer flex-shrink-0"
                                    >
                                        {showPass ? <FiEyeOff /> : <FiEye />}
                                    </button>
                                </div>
                            </div>

                            {/* Error */}
                            {error && (
                                <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
                                    <p className="text-red-500 text-sm font-semibold">{error}</p>
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-base shadow-lg hover:opacity-90 active:scale-95 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed mt-2"
                            >
                                {loading ? "Signing in..." : "Sign In to Admin Panel"}
                            </button>

                        </div>

                        <p className="text-center text-slate-400 text-xs mt-4">
                            <Link
                                to="/forgot-password"
                                state={{ isAdmin: true }}
                                className="text-orange-500 font-semibold hover:underline"
                            >
                                Forgot Password?
                            </Link>
                        </p>

                        {/* Security note */}
                        <div className="mt-6 flex items-center gap-2 justify-center">
                            <FiShield className="text-slate-300 text-sm" />
                            <p className="text-slate-300 text-xs">This area is restricted to authorized admins only</p>
                        </div>

                    </div>
                </div>

                {/* Back to user site */}
                <p className="text-center text-slate-400 text-sm mt-4">
                    Not an admin?{" "}
                    <a href="/" className="text-orange-500 font-semibold hover:underline cursor-pointer">
                        Go to User Login
                    </a>
                </p>

            </div>
        </div>
    );
};

export default AdminLogin;