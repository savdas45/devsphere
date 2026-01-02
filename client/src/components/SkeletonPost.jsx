import React from 'react';

const SkeletonPost = () => {
  return (
    <div className="glass-panel rounded-3xl p-5 mb-8 relative overflow-hidden">
      {/* Shimmer Effect */}
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent z-20"></div>

      {/* Header */}
      <div className="flex gap-3 items-center mb-4">
        <div className="w-12 h-12 rounded-full bg-white/10"></div>
        <div className="space-y-2">
           <div className="w-32 h-4 bg-white/10 rounded"></div>
           <div className="w-20 h-3 bg-white/5 rounded"></div>
        </div>
      </div>

      {/* Body Text */}
      <div className="space-y-2 mb-4">
         <div className="w-full h-4 bg-white/5 rounded"></div>
         <div className="w-3/4 h-4 bg-white/5 rounded"></div>
      </div>

      {/* Media Placeholder */}
      <div className="w-full h-64 bg-white/5 rounded-2xl mb-4"></div>

      {/* Footer Actions */}
      <div className="flex justify-between mt-4">
         <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-white/10"></div>
            <div className="w-8 h-8 rounded-full bg-white/10"></div>
            <div className="w-8 h-8 rounded-full bg-white/10"></div>
         </div>
         <div className="w-8 h-8 rounded-full bg-white/10"></div>
      </div>
    </div>
  );
};

export default SkeletonPost;