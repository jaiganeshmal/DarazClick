import React, { useState, useEffect, useRef } from "react";
import logo from "../../assets/logo.png";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../../services/api";
import toast from "react-hot-toast";

const VerifyOtp = () => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const inputRefs = useRef([]);

  const email = location.state?.email || "";
  const isAdmin = location.state?.isAdmin || false; // ✅ Admin check

  useEffect(() => {
    if (!email) {
      toast.error("Please initiate the password reset process first.");
    }
  }, [email]);

  const handleChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  // handleSubmit me changes
  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpValue = otp.join("");
    if (otpValue.length < 6) {
      toast.error("Please enter the full 6-digit verification code");
      return;
    }
    setLoading(true);

    try {
      const route = isAdmin ? "/admin/verify-otp" : "/auth/verify-otp";
      const response = await api.post(route, { email, otp: otpValue });
      const resetToken = response.data.data?.tempToken || response.data.tempToken || response.data.resetToken;

      navigate("/reset-password", { state: { resetToken, isAdmin } });
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) return;
    try {
      const route = isAdmin ? "/admin/forgot-password" : "/auth/forgot-password";
      await api.post(route, { email });
      toast.success("A new verification code has been sent!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend code");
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
              Verify OTP 🔐
            </h1>
            <p className="text-slate-500 mt-3 text-sm leading-6">
              Enter the 6-digit verification code sent
              to your email address: <strong>{email || "your email"}</strong>
            </p>
          </div>

          {/* OTP INPUTS */}
          <form onSubmit={handleSubmit}>
            <div className="flex justify-center gap-2.5 mb-8">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (inputRefs.current[idx] = el)}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="w-12 h-12 rounded-2xl border border-purple-200 bg-purple-50/60 text-center text-xl font-bold outline-none focus:border-purple-500"
                />
              ))}
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              disabled={loading || !email}
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8C00] text-white font-bold text-base shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer disabled:opacity-50"
            >
              {loading ? "Loading..." : "Verify OTP →"}
            </button>
          </form>

          {/* RESEND */}
          <p className="text-center text-slate-500 text-sm mt-6">
            Didn't receive code?{" "}
            <button
              type="button"
              onClick={handleResend}
              disabled={!email}
              className="text-[#FF6B00] font-bold cursor-pointer disabled:opacity-50"
            >
              Resend
            </button>
          </p>

          {/* BACK */}
          <p className="text-center text-slate-500 text-sm mt-3">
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

export default VerifyOtp;