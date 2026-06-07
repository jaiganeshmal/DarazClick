// src/pages/auth/Login.jsx

import React, { useState } from "react";
import logo from "../../assets/logo.png";
import { Link } from "react-router-dom";
import { FiUser, FiLock } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter your email and password");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials or account pending approval.");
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
        py-10
      "
    >
      <div
        className="
          w-full
          max-w-7xl
          grid
          lg:grid-cols-2
          gap-10
          items-center
        "
      >

        {/* LEFT SIDE */}

        <div
          className="
            hidden
            lg:flex
            flex-col
            justify-center
            px-10
          "
        >
          <img
            src={logo}
            alt="logo"
            loading="lazy"
            className="w-56 mb-8"
          />

          <h1
            className="
              text-5xl
              font-extrabold
              text-slate-900
              leading-tight
            "
          >
            Welcome to DarazCLick!
          </h1>

          <p
            className="
              text-slate-500
              mt-5
              text-lg
              max-w-lg
              leading-8
            "
          >
            Join our community, complete tasks,
            watch videos, earn rewards and enjoy
            amazing benefits.
          </p>

          {/* FEATURES */}

          <div className="flex flex-wrap gap-4 mt-10">

            <div
              className="
                bg-white
                px-5
                py-4
                rounded-2xl
                shadow-sm
                flex
                items-center
                gap-3
              "
            >
              <span className="text-2xl">🏆</span>

              <div>
                <h3 className="font-semibold text-sm">
                  Complete Tasks
                </h3>

                <p className="text-xs text-slate-500">
                  Earn Rewards
                </p>
              </div>
            </div>

            <div
              className="
                bg-white
                px-5
                py-4
                rounded-2xl
                shadow-sm
                flex
                items-center
                gap-3
              "
            >
              <span className="text-2xl">🎁</span>

              <div>
                <h3 className="font-semibold text-sm">
                  Exciting Rewards
                </h3>

                <p className="text-xs text-slate-500">
                  Win Prizes
                </p>
              </div>
            </div>

            <div
              className="
                bg-white
                px-5
                py-4
                rounded-2xl
                shadow-sm
                flex
                items-center
                gap-3
              "
            >
              <span className="text-2xl">👥</span>

              <div>
                <h3 className="font-semibold text-sm">
                  Invite & Earn
                </h3>

                <p className="text-xs text-slate-500">
                  More Benefits
                </p>
              </div>
            </div>

          </div>
        </div>





        {/* RIGHT SIDE */}

        <div
          className="
            w-full
            flex
            justify-center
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
                bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]
              "
            />



            <div className="p-6 sm:p-10">

              {/* MOBILE LOGO */}

              <div
                className="
                  flex
                  justify-center
                  lg:hidden
                  mb-8
                "
              >
                <img
                  src={logo}
                  alt="logo"
                  loading="lazy"
                  className="w-40"
                />
              </div>





              {/* HEADING */}

              <h1
                className="
                  text-4xl
                  font-extrabold
                  text-slate-900
                "
              >
                Welcome Back 👋
              </h1>

              <p
                className="
                  text-slate-500
                  mt-3
                  text-base
                "
              >
                Sign in to your DarazCLick account
              </p>

              {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-500 rounded-xl text-sm border border-red-100">
                  {error}
                </div>
              )}





              {/* FORM */}

              <form onSubmit={handleSubmit} className="mt-8 space-y-6">

                {/* EMAIL */}

                <div>

                  <label
                    className="
                      text-slate-600 text-sm font-semibold
                    "
                  >
                    Username or Email
                  </label>

                  <div
                    className="
                      mt-3
                      h-14
                      rounded-2xl
                      border
                      border-purple-200
                      bg-purple-50/60
                      flex
                      items-center
                      px-4
                    "
                  >

                    <FiUser
                      className="
                        text-slate-400
                        text-xl
                      "
                    />

                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter username or email"
                      className="
                        w-full
                        h-full
                        bg-transparent
                        outline-none
                        px-3
                        text-slate-700
                      "
                    />

                  </div>

                </div>





                {/* PASSWORD */}

                <div>

                  <label
                    className="
                      text-slate-600 text-sm font-semibold
                    "
                  >
                    Password
                  </label>

                  <div
                    className="
                      mt-3
                      h-14
                      rounded-2xl
                      border
                      border-purple-200
                      bg-purple-50/60
                      flex
                      items-center
                      px-4
                    "
                  >

                    <FiLock
                      className="
                        text-slate-400
                        text-xl
                      "
                    />

                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="
                        w-full
                        h-full
                        bg-transparent
                        outline-none
                        px-3
                        text-slate-700
                      "
                    />

                  </div>

                </div>





                {/* OPTIONS */}

                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-3
                    flex-wrap
                  "
                >

                  <label
                    className="
                      flex
                      items-center
                      gap-2
                      text-slate-500
                    "
                  >
                    <input type="checkbox" />

                    Remember me
                  </label>

                  <Link
                    to="/forgot-password"
                    className="
                      text-orange-600
                      font-semibold
                      hover:underline
                    "
                  >
                    Forgot Password?
                  </Link>

                </div>





                {/* BUTTON */}

                <button
                  type="submit"
                  disabled={loading}
                  className="
                    w-full
                    h-14
                    rounded-2xl
                   bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]
                    text-white
                    font-bold
                    text-xl
                    shadow-lg
                    hover:scale-[1.02]
                    transition-all
                    duration-300
                    cursor-pointer
                    disabled:opacity-50
                  "
                >
                  {loading ? "Loading..." : "Sign In →"}
                </button>

              </form>



              {/* DIVIDER */}

              <div
                className="
                  flex
                  items-center
                  gap-4
                  my-8
                "
              >

                <div className="flex-1 h-[1px] bg-slate-200" />

                <span className="text-slate-400 text-sm">
                  New to DarazCLick?
                </span>

                <div className="flex-1 h-[1px] bg-slate-200" />

              </div>





              {/* REGISTER */}

              <p
                className="
                  text-center
                  text-slate-500
                  text-lg
                "
              >
                Don’t have an account?{" "}

                <Link
                  to="/register"
                  className="
                    text-orange-600
                    font-bold
                    hover:underline
                  "
                >
                  Register here
                </Link>

              </p>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default Login;