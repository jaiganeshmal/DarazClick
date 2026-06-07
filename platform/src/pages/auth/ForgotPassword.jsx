// src/pages/auth/ForgotPassword.jsx

import React, { useState } from "react";
import logo from "../../assets/logo.png";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FiMail } from "react-icons/fi";
import api from "../../services/api";

const ForgotPassword = () => {
  const location = useLocation();
  const isAdmin = location.state?.isAdmin || false;
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please provide your email address");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const route = isAdmin ? "/admin/forgot-password" : "/auth/forgot-password";
      await api.post(route, { email });
      navigate("/verify-otp", { state: { email, isAdmin } });
    } catch (err) {
      setError(err.response?.data?.message || "No account found with this email address.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="
        min-h-screen
        bg-gradient-to-br
        from-pink-50
        via-purple-50
        to-cyan-50
        flex
        items-center
        justify-center
        px-4
        py-8
      "
    >
      <div
        className="
          w-full
          max-w-md
          bg-white/90
          backdrop-blur-md
          rounded-[35px]
          shadow-xl
          overflow-hidden
        "
      >

        {/* TOP BORDER */}

        <div
          className="
            h-2
            bg-gradient-to-r
            from-[#FF6B00] to-[#FF8C00]
          "
        />




        {/* CONTENT */}

        <div className="px-6 py-8 sm:px-10 sm:py-10">

          {/* LOGO */}

          <div className="flex justify-center mb-6">

            <img
              src={logo}
              alt="logo"
              loading="lazy"
              className="w-36"
            />

          </div>





          {/* HEADING */}

          <div className="text-center mb-8">

            <h1
              className="
                text-3xl
                font-extrabold
                text-slate-900
              "
            >
              Forgot Password?
            </h1>

            <p
              className="
                text-slate-500
                mt-3
                text-sm
                leading-6
              "
            >
              Enter your email address and we’ll
              send you an OTP verification code.
            </p>

          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-500 rounded-xl text-sm border border-red-100 mb-6">
              {error}
            </div>
          )}





          {/* FORM */}

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>

              <label
                className="
                  text-xs
                  font-bold
                  uppercase
                  tracking-wide
                  text-slate-700
                "
              >
                Email Address
              </label>

              <div
                className="
                  mt-2
                  h-12
                  rounded-2xl
                  border
                  border-purple-200
                  bg-purple-50/60
                  flex
                  items-center
                  px-4
                  focus-within:border-orange-400
                  transition-all
                "
              >
                <FiMail
                  className="
                    text-slate-400
                    text-lg
                  "
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="
                    w-full
                    h-full
                    bg-transparent
                    outline-none
                    px-3
                    text-sm
                    text-slate-700
                  "
                />
              </div>

            </div>





            {/* BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="
                w-full
                h-12
                rounded-2xl
                bg-gradient-to-r
               from-[#FF6B00] to-[#FF8C00]
                text-white
                font-bold
                text-base
                shadow-lg
                hover:scale-[1.02]
                transition-all
                duration-300
                cursor-pointer
                disabled:opacity-50
              "
            >
              {loading ? "Loading..." : "Send OTP →"}
            </button>

          </form>





          {/* BACK */}

          <p
            className="
              text-center
              text-slate-500
              text-sm
              mt-7
            "
          >
            Back to{" "}

            <Link
              to={isAdmin ? "/admin/login" : "/"}
              className="
                text-[#FF6B00]
                font-bold
                hover:underline
              "
            >
              Sign In
            </Link>

          </p>

        </div>

      </div>
    </div>
  );
};

export default ForgotPassword;