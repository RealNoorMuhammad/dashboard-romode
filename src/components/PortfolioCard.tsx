import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { useCorpusStore } from '../state/useCorpusStore';
import { calculatePriorityScore } from '../utils/calculations';
import { useEffect, useState } from 'react';
import { Briefcase, Star, TrendingUp, Clock, Coins, Lock } from 'lucide-react';

export default function PortfolioCard() {
  const userNFTs = useCorpusStore((state) => state.userNFTs);
  const stakedNFTs = useCorpusStore((state) => state.stakedNFTs);
  const portfolioValue = useCorpusStore((state) => state.portfolioValue);
  const userJoinedDaysAgo = useCorpusStore((state) => state.userJoinedDaysAgo);
  const mintingStatus = useCorpusStore((state) => state.mintingStatus);

  const [shouldGlow, setShouldGlow] = useState(false);

  // Glow effect when minting succeeds
  useEffect(() => {
    if (mintingStatus === 'success') {
      setShouldGlow(true);
      setTimeout(() => setShouldGlow(false), 1500);
    }
  }, [mintingStatus]);

  const totalStaked = stakedNFTs.reduce((sum, stake) => sum + stake.amount, 0);
  const totalNFTs = userNFTs + totalStaked;

  // Calculate total days staked
  const totalDaysStaked = stakedNFTs.reduce((sum, stake) => {
    const daysStaked = Math.floor((Date.now() - stake.stakedAt) / 86400000);
    return sum + daysStaked * stake.amount;
  }, 0);

  const priorityScore = calculatePriorityScore({
    earlyAdoption: userJoinedDaysAgo > 30 ? 1 : 0,
    portfolioValue,
    daysStaked: totalDaysStaked,
    daysHolding: userJoinedDaysAgo,
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass card-lift rounded-2xl p-6 relative overflow-hidden ${
        shouldGlow ? 'animate-glow' : ''
      }`}
    >
      {/* Glow overlay when minting */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-emerald-500/20"
        animate={{
          opacity: shouldGlow ? [0, 0.5, 0] : 0,
        }}
        transition={{ duration: 1.5 }}
      />

      {/* Animated gradient background */}
      <motion.div
        className="absolute inset-0 opacity-20"
        style={{
          background: 'radial-gradient(circle at bottom right, rgba(139, 92, 246, 0.2), transparent 70%)',
        }}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.15, 0.25, 0.15],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <div className="relative z-10">
        {/* Header Row */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <motion.div 
              className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-cyan-600 flex items-center justify-center shadow-lg"
              whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
              transition={{ duration: 0.5 }}
            >
              <Briefcase size={18} strokeWidth={1.75} className="text-white" />
            </motion.div>
            <h3 className="text-xl font-bold gradient-text">Your Portfolio</h3>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Clock size={12} />
            <span className="font-mono">{userJoinedDaysAgo}d</span>
          </div>
        </div>

        {/* Main Stats Row */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {/* Total NFTs - Hero Stat */}
          <motion.div 
            className="col-span-1 glass p-4 rounded-xl text-center"
            whileHover={{ scale: 1.02 }}
          >
            <div className="text-xs text-gray-400 mb-1 uppercase tracking-wide">Total</div>
            <div className="text-3xl font-bold gradient-text font-mono">
              <CountUp end={totalNFTs} duration={1} preserveValue />
            </div>
          </motion.div>

          {/* Available */}
          <motion.div 
            className="glass glass-hover p-4 rounded-xl"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Coins size={12} className="text-green-400" />
              <span className="text-xs text-gray-400">Available</span>
            </div>
            <div className="text-2xl font-bold text-green-400 font-mono">
              <CountUp end={userNFTs} duration={0.5} preserveValue />
            </div>
          </motion.div>

          {/* Staked */}
          <motion.div 
            className="glass glass-hover p-4 rounded-xl"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <Lock size={12} className="text-blue-400" />
              <span className="text-xs text-gray-400">Staked</span>
            </div>
            <div className="text-2xl font-bold text-blue-400 font-mono">
              <CountUp end={totalStaked} duration={0.5} preserveValue />
            </div>
          </motion.div>
        </div>

        {/* Bottom Row - Value & Priority */}
        <div className="grid grid-cols-2 gap-3">
          {/* Portfolio Value */}
          <motion.div 
            className="glass p-3 rounded-xl"
            whileHover={{ scale: 1.02 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <TrendingUp size={14} className="text-purple-400" />
                <span className="text-xs text-gray-400">Value</span>
              </div>
              <div className="text-lg font-bold text-purple-400 font-mono">
                <CountUp
                  end={portfolioValue}
                  decimals={2}
                  duration={1}
                  prefix="◎"
                  preserveValue
                />
              </div>
            </div>
          </motion.div>

          {/* Priority Score */}
          <motion.div 
            className="glass p-3 rounded-xl relative overflow-hidden"
            whileHover={{ scale: 1.02 }}
          >
            {/* Background gradient */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-pink-500/10 to-purple-500/10"
              animate={{
                opacity: [0.5, 0.8, 0.5],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Star size={14} strokeWidth={1.75} fill="currentColor" className="text-pink-400" />
                <span className="text-xs text-gray-400">Priority</span>
              </div>
              <div className="text-lg font-bold text-pink-400 font-mono">
                <CountUp end={priorityScore} decimals={1} duration={1} preserveValue />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-purple-600/10 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-600/10 rounded-full blur-3xl -z-10" />
    </motion.div>
  );
}

