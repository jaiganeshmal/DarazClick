import React from "react";

const DashboardCard = ({
  title,
  value,
  icon,
}) => {
  return (
    <div
      className="
        bg-white
        rounded-2xl
        p-5
        shadow-sm
        flex
        items-center
        justify-between
      "
    >
      <div>
        <h3 className="text-slate-500 text-sm">
          {title}
        </h3>

        <h2 className="text-2xl font-bold mt-2 text-slate-800">
          {value}
        </h2>
      </div>

      <div
        className="
          w-14
          h-14
          rounded-xl
          bg-violet-100
          flex
          items-center
          justify-center
          text-violet-600
          text-2xl
        "
      >
        {icon}
      </div>
    </div>
  );
};

export default DashboardCard;