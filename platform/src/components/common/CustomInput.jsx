import React from "react";

const CustomInput = ({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  name,
}) => {
  return (
    <div className="w-full flex flex-col gap-2">
      <label className="text-sm font-medium text-slate-700">
        {label}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        name={name}
        className="
          w-full
          h-12
          px-4
          rounded-xl
          border
          border-slate-300
          outline-none
          focus:border-violet-500
          bg-white
        "
      />
    </div>
  );
};

export default CustomInput;