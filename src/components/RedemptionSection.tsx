import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useCorpusStore } from '../state/useCorpusStore';
import { calculateRedemption, formatTimeRemaining } from '../utils/calculations';
import { Repeat, Clock } from 'lucide-react';

export default function RedemptionSection() {
  const [redeemAmount, setRedeemAmount] = useState(1);
  const [, setCurrentTime] = useState(Date.now());

  const userNFTs = useCorpusStore((state) => state.userNFTs);
  const reserveRatio = useCorpusStore((state) => state.reserveRatio);
  const baseMintPrice = useCorpusStore((state) => state.baseMintPrice);
  const nextRedemptionWindow = useCorpusStore((state) => state.nextRedemptionWindow);
  const userQueuePosition = useCorpusStore((state) => state.userQueuePosition);
  const redeemNFTs = useCorpusStore((state) => state.redeemNFTs);
  const mintingStatus = useCorpusStore((state) => state.mintingStatus);

  const isWindowOpen = Date.now() >= nextRedemptionWindow;

  // Update timer every second
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const { maxRedeemable, redeemFee } = calculateRedemption({
    totalNFTs: userNFTs,
    reserveRatio,
  });

  const redeemValue = redeemAmount * baseMintPrice * reserveRatio;
  const feeAmount = redeemValue * redeemFee;
  const totalReceived = redeemValue - feeAmount;

  const handleRedeem = async () => {
    if (!isWindowOpen || redeemAmount < 1 || redeemAmount > maxRedeemable) return;
    await redeemNFTs(redeemAmount);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="glass card-lift rounded-2xl p-8 relative overflow-hidden"
    >
      {/* Animated gradient background */}
      <motion.div
        className="absolute inset-0 opacity-30"
        style={{
          background: 'radial-gradient(circle at top left, rgba(249, 115, 22, 0.15), transparent 70%)',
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
            <h3 className="text-2xl font-bold gradient-text">Redemption Portal</h3>
            <p className="text-sm text-gray-400 mt-1">
              Redeem NFTs for underlying SOL
            </p>
          </div>
          <motion.div 
            className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg"
            animate={{
              rotate: [0, 360],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            <Repeat size={22} strokeWidth={1.75} className="text-white" />
          </motion.div>
        </div>

      {/* Window Status */}
      <motion.div
        className={`p-4 rounded-xl mb-6 ${
          isWindowOpen
            ? 'bg-green-500/20 border-2 border-green-500/50'
            : 'bg-orange-500/20 border-2 border-orange-500/50'
        }`}
        animate={{
          boxShadow: isWindowOpen
            ? [
                '0 0 20px rgba(34, 197, 94, 0.3)',
                '0 0 40px rgba(34, 197, 94, 0.5)',
                '0 0 20px rgba(34, 197, 94, 0.3)',
              ]
            : 'none',
        }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-3 h-3 rounded-full ${
                isWindowOpen ? 'bg-green-400' : 'bg-orange-400'
              } animate-pulse`}
            />
            <div>
              <div className="font-semibold">
                {isWindowOpen ? 'Window Open' : 'Window Closed'}
              </div>
              <div className="text-xs text-gray-400">
                {isWindowOpen
                  ? 'You can redeem now'
                  : `Opens in ${formatTimeRemaining(nextRedemptionWindow)}`}
              </div>
            </div>
          </div>

          {!isWindowOpen && (
            <div className="text-right">
              <div className="text-2xl font-bold">{formatTimeRemaining(nextRedemptionWindow)}</div>
              <div className="text-xs text-gray-400">remaining</div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <motion.div 
          className="glass glass-hover p-4 rounded-xl"
          whileHover={{ scale: 1.02, y: -2 }}
          transition={{ type: 'spring', stiffness: 400 }}
        >
          <div className="text-sm text-gray-400 mb-1">Max Redeemable</div>
          <div className="text-2xl font-bold text-blue-400 font-mono">{maxRedeemable} NFTs</div>
        </motion.div>

        <motion.div 
          className="glass glass-hover p-4 rounded-xl"
          whileHover={{ scale: 1.02, y: -2 }}
          transition={{ type: 'spring', stiffness: 400 }}
        >
          <div className="text-sm text-gray-400 mb-1">Redemption Fee</div>
          <div className="text-2xl font-bold text-orange-400 font-mono">{(redeemFee * 100).toFixed(1)}%</div>
        </motion.div>

        <motion.div 
          className="glass glass-hover p-4 rounded-xl col-span-2"
          whileHover={{ scale: 1.02, y: -2 }}
          transition={{ type: 'spring', stiffness: 400 }}
        >
          <div className="text-sm text-gray-400 mb-1">Your Queue Position</div>
          <div className="flex items-center gap-2">
            <div className="text-2xl font-bold text-purple-400 font-mono">#{userQueuePosition}</div>
            <span className="text-xs text-gray-500">(based on priority score)</span>
          </div>
        </motion.div>
      </div>

      {/* Amount Input */}
      {isWindowOpen && (
        <>
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-3 text-gray-300">
              Amount to Redeem (Max: {maxRedeemable})
            </label>
            <div className="flex items-center gap-3">
              <motion.button
                onClick={() => setRedeemAmount(Math.max(1, redeemAmount - 1))}
                disabled={redeemAmount <= 1}
                className="glass glass-hover w-10 h-10 rounded-lg flex items-center justify-center disabled:opacity-30"
                whileHover={{ scale: redeemAmount > 1 ? 1.05 : 1 }}
                whileTap={{ scale: redeemAmount > 1 ? 0.95 : 1 }}
              >
                −
              </motion.button>

              <input
                type="number"
                min={1}
                max={maxRedeemable}
                value={redeemAmount}
                onChange={(e) =>
                  setRedeemAmount(
                    Math.min(maxRedeemable, Math.max(1, parseInt(e.target.value) || 1))
                  )
                }
                className="flex-1 glass text-center text-xl font-bold py-3 rounded-lg bg-white/5 border-2 border-white/10 focus:border-orange-500 focus:outline-none transition-colors"
              />

              <motion.button
                onClick={() => setRedeemAmount(Math.min(maxRedeemable, redeemAmount + 1))}
                disabled={redeemAmount >= maxRedeemable}
                className="glass glass-hover w-10 h-10 rounded-lg flex items-center justify-center disabled:opacity-30"
                whileHover={{ scale: redeemAmount < maxRedeemable ? 1.05 : 1 }}
                whileTap={{ scale: redeemAmount < maxRedeemable ? 0.95 : 1 }}
              >
                +
              </motion.button>

              <motion.button
                onClick={() => setRedeemAmount(maxRedeemable)}
                disabled={maxRedeemable === 0}
                className="glass glass-hover px-4 py-3 rounded-lg text-sm font-semibold disabled:opacity-30"
                whileHover={{ scale: maxRedeemable > 0 ? 1.05 : 1 }}
                whileTap={{ scale: maxRedeemable > 0 ? 0.95 : 1 }}
              >
                MAX
              </motion.button>
            </div>
          </div>

          {/* Value Breakdown */}
          <div className="glass p-4 rounded-xl mb-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Redemption Value</span>
              <span className="font-semibold font-mono">◎ {redeemValue.toFixed(3)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Fee ({(redeemFee * 100).toFixed(1)}%)</span>
              <span className="font-semibold text-orange-400 font-mono">-◎ {feeAmount.toFixed(3)}</span>
            </div>
            <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            <div className="flex justify-between">
              <span className="font-bold">You Receive</span>
              <motion.span 
                className="text-xl font-bold text-green-400 font-mono"
                key={totalReceived}
                initial={{ scale: 1.2, color: '#10B981' }}
                animate={{ scale: 1, color: '#4ADE80' }}
                transition={{ duration: 0.3 }}
              >
                ◎ {totalReceived.toFixed(3)}
              </motion.span>
            </div>
          </div>

          {/* Redeem Button */}
          <motion.button
            onClick={handleRedeem}
            disabled={maxRedeemable === 0 || mintingStatus === 'loading'}
            className="w-full py-4 rounded-xl font-bold bg-gradient-to-r from-orange-500 to-red-600 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden group shadow-lg"
            whileHover={{ scale: maxRedeemable > 0 ? 1.02 : 1, y: maxRedeemable > 0 ? -2 : 0 }}
            whileTap={{ scale: maxRedeemable > 0 ? 0.98 : 1 }}
            transition={{ type: 'spring', stiffness: 400 }}
            style={{
              boxShadow: maxRedeemable > 0 ? '0 8px 20px rgba(249, 115, 22, 0.3)' : 'none',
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
              {mintingStatus === 'loading' ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.div
                    className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                  Redeeming...
                </span>
              ) : (
                `Redeem ${redeemAmount} NFT${redeemAmount > 1 ? 's' : ''}`
              )}
            </span>
          </motion.button>
        </>
      )}

      {/* Locked Message */}
      {!isWindowOpen && (
        <motion.div 
          className="glass p-6 rounded-xl text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <motion.div 
            className="w-16 h-16 mx-auto mb-3 rounded-xl bg-orange-500/20 flex items-center justify-center"
            animate={{
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <Clock size={32} strokeWidth={1.75} className="text-orange-400" />
          </motion.div>
          <p className="text-gray-400 mb-2">Redemption window is currently closed</p>
          <p className="text-sm text-gray-500">
            Windows open every 7 days to maintain protocol stability
          </p>
        </motion.div>
      )}
      </div>
    </motion.div>
  );
}

