// src/pages/NotFound.jsx

import React from "react";
import { Link } from "react-router-dom";

import {
  FiAlertTriangle,
  FiArrowLeft,
  FiHome,
} from "react-icons/fi";

const NotFound = () => {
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
          max-w-2xl
          bg-white/90
          backdrop-blur-md
          rounded-[35px]
          shadow-2xl
          overflow-hidden
          border
          border-white/50
        "
      >
        {/* TOP GRADIENT BAR */}

        <div
          className="
            h-2
            bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]
          "
        />





        {/* CONTENT */}

        <div
          className="
            px-6
            sm:px-10
            py-12
            text-center
          "
        >
          {/* ICON */}

          <div
            className="
              w-28
              h-28
              mx-auto
              rounded-full
              -to-r
             bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]
              flex
              items-center
              justify-center
              shadow-xl
            "
          >
            <FiAlertTriangle className="text-white text-5xl" />
          </div>





          {/* 404 */}

          <h1
            className="
              text-7xl
              sm:text-8xl
              font-extrabold
              mt-8
             bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]
              bg-clip-text
              text-transparent
            "
          >
            404
          </h1>





          {/* TITLE */}

          <h2
            className="
              text-3xl
              sm:text-4xl
              font-bold
              text-slate-900
              mt-5
            "
          >
            Page Not Found
          </h2>





          {/* DESCRIPTION */}

          <p
            className="
              text-slate-500
              text-base
              sm:text-lg
              leading-8
              max-w-lg
              mx-auto
              mt-4
            "
          >
            Oops! The page you are looking for
            doesn’t exist or may have been moved.
          </p>





          {/* BUTTONS */}

          <div
            className="
              flex
              flex-col
              sm:flex-row
              items-center
              justify-center
              gap-4
              mt-10
            "
          >
            {/* GO BACK */}

            <button
              onClick={() => window.history.back()}
              className="
                w-full
                sm:w-auto
                h-14
                px-8
                rounded-2xl
                border
                border-slate-200
                bg-white
                flex
                items-center
                justify-center
                gap-3
                text-slate-700
                font-semibold
                hover:bg-slate-50
                transition-all
                duration-300
                cursor-pointer
              "
            >
              <FiArrowLeft className="text-xl" />

              Go Back
            </button>





            {/* HOME */}

            <Link
              to="/"
              className="
                w-full
                sm:w-auto
                h-14
                px-8
                rounded-2xl
               bg-gradient-to-r from-[#FF6B00] to-[#FF8C00]
                flex
                items-center
                justify-center
                gap-3
                text-white
                font-bold
                shadow-lg
                hover:scale-[1.02]
                transition-all
                duration-300
              "
            >
              <FiHome className="text-xl" />

              Back To Home
            </Link>
          </div>





          {/* SMALL TEXT */}

          <p
            className="
              text-slate-400
              text-sm
              mt-10
            "
          >
            DarazCLick © 2026 — All Rights Reserved
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;