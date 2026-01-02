import React from 'react';
import { Code2 } from 'lucide-react';

const MobileHeader = () => {
  return (
    <div className="md:hidden fixed top-0 left-0 w-full z-50 px-4 py-3 bg-black/60 backdrop-blur-md border-b border-gray-800 transition-all duration-300 animate-slide-down">
      <div className="flex items-center justify-center gap-2">
        {/* Animated Icon */}
        <div className="p-1.5 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 shadow-lg shadow-blue-500/20">
            <Code2 size={20} className="text-white" />
        </div>

        {/* Super Animated Text */}
        <h1 className="text-xl font-black tracking-wider bg-gradient-to-r from-white via-blue-400 to-purple-500 bg-clip-text text-transparent bg-300% animate-gradient-flow">
          DEVSPHERE
        </h1>
      </div>

      {/* Inline Styles for Custom Animations */}
      <style>{`
        @keyframes slideDown {
          from { transform: translateY(-100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes gradientFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-slide-down {
          animation: slideDown 0.5s ease-out forwards;
        }
        .animate-gradient-flow {
          animation: gradientFlow 3s ease infinite;
          background-size: 200% auto;
        }
      `}</style>
    </div>
  );
};

export default MobileHeader;