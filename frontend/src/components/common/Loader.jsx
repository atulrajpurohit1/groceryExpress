import React from "react";

const Loader = ({ fullPage = false }) => {
  if (fullPage) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-gray-100 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="text-primary font-bold animate-pulse">Loading amazing groceries...</p>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center p-12">
      <div className="w-10 h-10 border-4 border-gray-100 border-t-primary rounded-full animate-spin"></div>
    </div>
  );
};

export default Loader;
