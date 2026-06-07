import React from "react";

const CustomButton = ({
  text,
  type = "button",
  onClick,
  className = "",
  disabled = false,
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full
        py-3
        px-4
        rounded-xl
        bg-violet-600
        hover:bg-violet-700
        text-white
        font-semibold
        transition-all
        duration-300
        cursor-pointer
        disabled:opacity-50
        disabled:cursor-not-allowed
        ${className}
      `}
    >
      {text}
    </button>
  );
};

export default CustomButton;