import React from "react";

const Loader = () => {
  return (
    <div className="fixed inset-0 z-50 bg-white bg-opacity-80 flex items-center justify-center">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-blue-600 border-opacity-75"></div>
    </div>
  );
};

export default Loader;
