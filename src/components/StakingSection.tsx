import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useCorpusStore } from '../state/useCorpusStore';
import {
  calculateAPY,
  calculateStakingPenalty,
  formatTimeRemaining,
} from '../utils/calculations';
import { Lock, Unlock, Check } from 'lucide-react';

const LOCK_PERIODS = [
  { days: 30, apy: 10.8 },
  { days: 90, apy: 32.4 },
  { days: 180, apy: 64.8 },
];

const DAILY_RATE = 0.001; // 0.1% daily

export default function StakingSection() {
  const [selectedPeriod, setSelectedPeriod] = useState(90);
  const [stakeAmount, setStakeAmount] = useState(1);
  const [, setCurrentTime] = useState(Date.now());

  const userNFTs = useCorpusStore((state) => state.userNFTs);
  const stakedNFTs = useCorpusStore((state) => state.stakedNFTs);
  const stakeNFTs = useCorpusStore((state) => state.stakeNFTs);
  const unstakeNFTs = useCorpusStore((state) => state.unstakeNFTs);

  const apy = calculateAPY(DAILY_RATE);

  // Update timer every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleStake = () => {
    if (stakeAmount < 1 || stakeAmount > userNFTs) return;
    stakeNFTs(stakeAmount, selectedPeriod);
    setStakeAmount(1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass card-lift rounded-2xl p-8 relative overflow-hidden"
    >
      {/* Animated gradient background */}
      <motion.div
        className="absolute inset-0 opacity-30"
        style={{
          background: 'radial-gradient(circle at top right, rgba(16, 185, 129, 0.15), transparent 70%)',
        }}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.2, 0.3, 0.2],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold gradient-text">Stake Your NFTs</h3>
            <p className="text-sm text-gray-400 mt-1">
              Earn <span className="text-green-400 font-semibold font-mono">{(DAILY_RATE * 100).toFixed(1)}%</span> daily ≈ <span className="text-green-400 font-semibold font-mono">{apy}%</span> APY
            </p>
          </div>
          <motion.div 
            className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg"
            whileHover={{ rotate: [0, -10, 10, 0] }}
            transition={{ duration: 0.5 }}
          >
            <Lock size={22} strokeWidth={1.75} className="text-white" />
          </motion.div>
        </div>

      {/* Lock Period Selection */}
      <div className="mb-6">
        <label className="block text-sm font-semibold mb-3 text-gray-300">
          Select Lock Period
        </label>
        <div className="grid grid-cols-3 gap-3">
          {LOCK_PERIODS.map((period) => (
            <motion.button
              key={period.days}
              onClick={() => setSelectedPeriod(period.days)}
              className={`p-4 rounded-xl font-semibold transition-all relative overflow-hidden ${
                selectedPeriod === period.days
                  ? 'bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg'
                  : 'glass glass-hover'
              }`}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400 }}
            >
              {selectedPeriod === period.days && (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{
                    x: ['-100%', '200%'],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />
              )}
              <div className="relative z-10">
                <div className="text-2xl font-bold font-mono">{period.days}</div>
                <div className="text-xs opacity-90">days</div>
                <div className="text-xs mt-1 opacity-75 font-mono">{period.apy}% APY</div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Amount Input */}
      <div className="mb-6">
        <label className="block text-sm font-semibold mb-3 text-gray-300">
          Amount to Stake (Available: {userNFTs})
        </label>
        <div className="flex items-center gap-3">
          <motion.button
            onClick={() => setStakeAmount(Math.max(1, stakeAmount - 1))}
            disabled={stakeAmount <= 1}
            className="glass glass-hover w-10 h-10 rounded-lg flex items-center justify-center disabled:opacity-30"
            whileHover={{ scale: stakeAmount > 1 ? 1.05 : 1 }}
            whileTap={{ scale: stakeAmount > 1 ? 0.95 : 1 }}
          >
            −
          </motion.button>

          <input
            type="number"
            min={1}
            max={userNFTs}
            value={stakeAmount}
            onChange={(e) =>
              setStakeAmount(Math.min(userNFTs, Math.max(1, parseInt(e.target.value) || 1)))
            }
            className="flex-1 glass text-center text-xl font-bold py-3 rounded-lg bg-white/5 border-2 border-white/10 focus:border-green-500 focus:outline-none transition-colors"
          />

          <motion.button
            onClick={() => setStakeAmount(Math.min(userNFTs, stakeAmount + 1))}
            disabled={stakeAmount >= userNFTs}
            className="glass glass-hover w-10 h-10 rounded-lg flex items-center justify-center disabled:opacity-30"
            whileHover={{ scale: stakeAmount < userNFTs ? 1.05 : 1 }}
            whileTap={{ scale: stakeAmount < userNFTs ? 0.95 : 1 }}
          >
            +
          </motion.button>

          <motion.button
            onClick={() => setStakeAmount(userNFTs)}
            disabled={userNFTs === 0}
            className="glass glass-hover px-4 py-3 rounded-lg text-sm font-semibold disabled:opacity-30"
            whileHover={{ scale: userNFTs > 0 ? 1.05 : 1 }}
            whileTap={{ scale: userNFTs > 0 ? 0.95 : 1 }}
          >
            MAX
          </motion.button>
        </div>
      </div>

      {/* Stake Button */}
      <motion.button
        onClick={handleStake}
        disabled={userNFTs === 0 || stakeAmount < 1}
        className="w-full py-4 rounded-xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed mb-8 relative overflow-hidden group shadow-lg"
        whileHover={{ scale: userNFTs > 0 ? 1.02 : 1, y: userNFTs > 0 ? -2 : 0 }}
        whileTap={{ scale: userNFTs > 0 ? 0.98 : 1 }}
        transition={{ type: 'spring', stiffness: 400 }}
        style={{
          boxShadow: userNFTs > 0 ? '0 8px 20px rgba(16, 185, 129, 0.3)' : 'none',
        }}
      >
        {/* Shimmer effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          initial={{ x: '-100%' }}
          whileHover={{ x: '200%' }}
          transition={{ duration: 0.6 }}
        />
        <span className="relative z-10">
          Stake {stakeAmount} NFT{stakeAmount > 1 ? 's' : ''} for {selectedPeriod} Days
        </span>
      </motion.button>

      {/* Active Stakes */}
      <div>
        <h4 className="text-lg font-semibold mb-4">Active Stakes</h4>

        {stakedNFTs.length === 0 ? (
          <div className="glass p-6 rounded-xl text-center text-gray-400">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gray-800/50 flex items-center justify-center">
              <Unlock size={24} strokeWidth={1.75} className="text-gray-500" />
            </div>
            <p>No active stakes</p>
          </div>
        ) : (
          <div className="space-y-3">
            {stakedNFTs.map((stake, index) => {
              const daysRemaining = Math.max(
                0,
                Math.ceil((stake.lockEndsAt - Date.now()) / 86400000)
              );
              const isUnlocked = daysRemaining === 0;
              const penalty = calculateStakingPenalty({
                daysRemaining,
                totalLockPeriod: stake.lockPeriod,
              });

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ x: 4 }}
                  className="glass glass-hover p-4 rounded-xl"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <motion.div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          isUnlocked
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-blue-500/20 text-blue-400'
                        }`}
                        animate={
                          !isUnlocked
                            ? {
                                rotate: [0, -5, 5, -5, 0],
                              }
                            : {}
                        }
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      >
                        {isUnlocked ? (
                          <Unlock size={20} strokeWidth={1.75} />
                        ) : (
                          <Lock size={20} strokeWidth={1.75} />
                        )}
                      </motion.div>
                      <div>
                        <div className="font-semibold font-mono">
                          {stake.amount} NFT{stake.amount > 1 ? 's' : ''}
                        </div>
                        <div className="text-xs text-gray-400">
                          {stake.lockPeriod} day lock
                        </div>
                      </div>
                    </div>

                    <motion.button
                      onClick={() => unstakeNFTs(index)}
                      className={`px-4 py-2 rounded-lg font-semibold text-sm ${
                        isUnlocked
                          ? 'bg-green-500 hover:bg-green-600'
                          : 'bg-orange-500 hover:bg-orange-600'
                      } transition-colors shadow-md`}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ type: 'spring', stiffness: 400 }}
                    >
                      {isUnlocked ? 'Unstake' : 'Early Exit'}
                    </motion.button>
                  </div>

                  {/* Progress bar */}
                  <div className="mb-2">
                    <div className="h-1.5 bg-gray-800/80 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full relative ${
                          isUnlocked ? 'bg-green-500' : 'bg-blue-500'
                        }`}
                        initial={{ width: 0 }}
                        animate={{
                          width: `${
                            ((stake.lockPeriod - daysRemaining) / stake.lockPeriod) * 100
                          }%`,
                        }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                      >
                        {/* Shimmer on progress bar */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                          animate={{
                            x: ['-100%', '200%'],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                        />
                      </motion.div>
                    </div>
                  </div>

                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">
                      {isUnlocked ? (
                        <span className="text-green-400 font-semibold flex items-center gap-1">
                          <Check size={14} strokeWidth={2} /> Unlocked
                        </span>
                      ) : (
                        <span className="font-mono">{formatTimeRemaining(stake.lockEndsAt)} remaining</span>
                      )}
                    </span>
                    {!isUnlocked && (
                      <span className="text-orange-400 font-mono">
                        Early exit: {(penalty * 100).toFixed(1)}% penalty
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
      </div>
    </motion.div>
  );
}

