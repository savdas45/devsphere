import { motion } from 'framer-motion';

const Poll = ({ options, totalVotes, onVote, votedIndex }) => {
  return (
    <div className="mt-3 space-y-3">
      {options.map((opt, idx) => {
        const percent = totalVotes === 0 ? 0 : Math.round((opt.votes / totalVotes) * 100);
        const isVoted = votedIndex === idx;

        return (
          <div 
            key={idx} 
            onClick={() => onVote(idx)}
            className={`relative h-12 rounded-lg cursor-pointer border overflow-hidden transition-all
              ${isVoted ? 'border-primary' : 'border-slate-700 hover:border-slate-500'}
            `}
          >
            {/* Animated Background Bar */}
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className={`absolute top-0 left-0 h-full ${isVoted ? 'bg-primary/30' : 'bg-slate-700/50'}`}
            />
            
            {/* Text & Percentage */}
            <div className="absolute inset-0 flex items-center justify-between px-4 z-10">
              <span className="font-medium text-sm">{opt.text} {isVoted && "✅"}</span>
              <span className="font-bold text-sm">{percent}%</span>
            </div>
          </div>
        );
      })}
      <p className="text-xs text-slate-400 pl-1">{totalVotes} votes</p>
    </div>
  );
};

export default Poll;