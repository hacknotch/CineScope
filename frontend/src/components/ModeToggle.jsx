import React from 'react';

const ModeToggle = ({ mode, setMode }) => {
  return (
    <div className="flex bg-[#1a1a1a] border border-[#2a2a2a] rounded-full p-1 w-fit mb-6">
      <button
        onClick={() => setMode('review')}
        className={`${
          mode === 'review'
            ? 'bg-white text-black font-medium'
            : 'text-gray-400 hover:text-white'
        } text-sm px-5 py-1.5 rounded-full transition-all duration-200`}
      >
        Review Analysis
      </button>
      <button
        onClick={() => setMode('movie')}
        className={`${
          mode === 'movie'
            ? 'bg-white text-black font-medium'
            : 'text-gray-400 hover:text-white'
        } text-sm px-5 py-1.5 rounded-full transition-all duration-200`}
      >
        Movie Search
      </button>
    </div>
  );
};

export default ModeToggle;
