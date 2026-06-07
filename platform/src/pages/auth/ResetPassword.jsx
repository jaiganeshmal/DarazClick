// src/pages/auth/ResetPassword.jsx

import React, { useState, useEffect } from "react";
import logo from "../../assets/logo.png";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FiLock } from "react-icons/fi";
import api from "../../services/api";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const resetToken = location.state?.resetToken || "";
  const isAdmin = location.state?.isAdmin || false; // ✅ Admin check

  useEffect(() => {
    if (!resetToken) {
      setError("Please verify your OTP first to get a reset token.");
    }
  }, [resetToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      setError("Please fill out both password fields");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setError("");
    setLoading(true);

    try {
      if (isAdmin) {
        // ✅ Admin reset — token Authorization header me bhejta hai
        await api.post(
          "/admin/reset-password",
          { password },
          { headers: { Authorization: `Bearer ${resetToken}` } }
        );
      } else {
        // ✅ User reset — tempToken body me bhejta hai
        await api.post("/auth/reset-password", {
          tempToken: resetToken,
          password,
        });
      }

      setSuccess("Your password has been successfully updated!");
      setTimeout(() => {
        // ✅ Admin ko admin login pe bhejo, user ko home pe
        navigate(isAdmin ? "/admin/login" : "/");
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password. Token may have expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-cyan-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white/90 backdrop-blur-md rounded-[35px] shadow-xl overflow-hidden">

        {/* TOP BORDER */}
        <div className="h-2 bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]" />

        {/* CONTENT */}
        <div className="px-6 py-8 sm:px-10 sm:py-10">

          {/* LOGO */}
          <div className="flex justify-center mb-6">
            <img src={logo} alt="logo" loading="lazy" className="w-36" />
          </div>

          {/* HEADING */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900">
              Reset Password 🔑
            </h1>
            <p className="text-slate-500 mt-3 text-sm leading-6">
              Create a new secure password for your account.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-500 rounded-xl text-sm border border-red-100 mb-6 text-center">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 bg-green-50 text-green-600 rounded-xl text-sm border border-green-100 mb-6 text-center">
              {success}
            </div>
          )}

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* NEW PASSWORD */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-700">
                New Password
              </label>
              <div className="mt-2 h-12 rounded-2xl border border-purple-200 bg-purple-50/60 flex items-center px-4">
                <FiLock className="text-slate-400 text-lg" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full h-full bg-transparent outline-none px-3 text-sm text-slate-700"
                />
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-slate-700">
                Confirm Password
              </label>
              <div className="mt-2 h-12 rounded-2xl border border-purple-200 bg-purple-50/60 flex items-center px-4">
                <FiLock className="text-slate-400 text-lg" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full h-full bg-transparent outline-none px-3 text-sm text-slate-700"
                />
              </div>
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              disabled={loading || !resetToken}
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-base shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer disabled:opacity-50"
            >
              {loading ? "Loading..." : "Reset Password →"}
            </button>

          </form>

          {/* BACK */}
          <p className="text-center text-slate-500 text-sm mt-7">
            Back to{" "}
            <Link
              to={isAdmin ? "/admin/login" : "/"}
              className="text-[#FF6B00] font-bold hover:underline"
            >
              Sign In
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
};

export default ResetPassword;