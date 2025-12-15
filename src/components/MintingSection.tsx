import { motion } from 'framer-motion';
import { useState } from 'react';
import { Sparkles, Activity } from 'lucide-react';
import { useCorpusStore } from '../state/useCorpusStore';
import { getReserveHealth } from '../utils/calculations';
import CountUp from 'react-countup';

export default function MintingSection() {
  const [isHovered, setIsHovered] = useState(false);
  const reserveRatio = useCorpusStore((state) => state.reserveRatio);
  const baseMintPrice = useCorpusStore((state) => state.baseMintPrice);
  const reserveHealth = getReserveHealth(reserveRatio);
  const currentMintPrice = baseMintPrice * (1 + reserveRatio);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="glass card-lift rounded-3xl p-6 relative overflow-hidden h-full"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated background gradient */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-cyan-600/10 to-green-600/10"
        animate={{
          opacity: isHovered ? 1 : 0.5,
          scale: isHovered ? 1.02 : 1,
        }}
        transition={{ duration: 0.3 }}
      />

      {/* Shimmer effect - background */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
        style={{
          backgroundSize: '200% 100%',
        }}
        animate={{
          backgroundPosition: isHovered ? ['0% 0%', '200% 0%'] : '0% 0%',
        }}
        transition={{
          duration: 2,
          repeat: isHovered ? Infinity : 0,
          ease: 'linear',
        }}
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center mb-6">
          <motion.h2
            className="text-3xl font-bold mb-2 gradient-text"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Mint Corpus NFTs
          </motion.h2>
          <p className="text-gray-400 text-sm">
            Premium algorithmic NFTs with dynamic pricing
          </p>
        </div>

        {/* Reserve Ratio & Price Display */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass p-4 rounded-xl mb-6 space-y-4"
        >
          {/* Reserve Ratio with Health Indicator */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Activity size={16} style={{ color: reserveHealth.color }} />
                <span className="text-sm text-gray-400">Reserve Ratio</span>
              </div>
              <div className="flex items-center gap-2">
                <motion.span
                  key={reserveRatio}
                  initial={{ scale: 1.2, color: reserveHealth.color }}
                  animate={{ scale: 1, color: reserveHealth.color }}
                  transition={{ duration: 0.3 }}
                  className="text-xl font-bold font-mono"
                  style={{ color: reserveHealth.color }}
                >
                  <CountUp
                    end={reserveRatio * 100}
                    decimals={1}
                    duration={0.5}
                    preserveValue
                  />
                  %
                </motion.span>
                <motion.span
                  className="text-xs px-2 py-1 rounded-full font-semibold"
                  style={{
                    backgroundColor: `${reserveHealth.color}20`,
                    color: reserveHealth.color,
                  }}
                  animate={{
                    opacity: [0.7, 1, 0.7],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  {reserveHealth.status.toUpperCase()}
                </motion.span>
              </div>
            </div>
            {/* Health Bar */}
            <div className="h-2 bg-gray-800/80 rounded-full overflow-hidden relative">
              <div className="absolute inset-0 health-bar-gradient opacity-20" />
              <motion.div
                className="h-full rounded-full relative overflow-hidden"
                style={{ backgroundColor: reserveHealth.color }}
                initial={{ width: 0 }}
                animate={{ width: `${reserveRatio * 100}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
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

          {/* Current Mint Price */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <span className="text-sm text-gray-400">Current Mint Price</span>
            <motion.span
              key={currentMintPrice}
              initial={{ scale: 1.1, color: '#A78BFA' }}
              animate={{ scale: 1, color: '#FFFFFF' }}
              transition={{ duration: 0.3 }}
              className="text-lg font-bold gradient-text font-mono"
            >
              <CountUp
                end={currentMintPrice}
                decimals={3}
                duration={0.5}
                prefix="◎ "
                preserveValue
              />
            </motion.span>
          </div>
        </motion.div>

        {/* NFT Preview - Smaller */}
        <motion.div
          className="relative max-w-sm mx-auto"
          whileHover={{ scale: 1.02 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <div className="aspect-square rounded-2xl bg-gradient-to-br from-purple-500 via-cyan-500 to-green-500 p-1">
            <div className="w-full h-full rounded-2xl bg-gray-900 flex items-center justify-center relative overflow-hidden">
              {/* Animated background pattern */}
              <div className="absolute inset-0 opacity-20">
                {Array.from({ length: 15 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 bg-white rounded-full"
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                    }}
                    animate={{
                      opacity: [0.2, 1, 0.2],
                      scale: [1, 1.5, 1],
                    }}
                    transition={{
                      duration: 2 + Math.random() * 2,
                      repeat: Infinity,
                      delay: Math.random() * 2,
                    }}
                  />
                ))}
              </div>

              <div className="relative z-10 text-center">
                <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center">
                  <Sparkles size={36} strokeWidth={1.5} className="text-purple-400" />
                </div>
                <div className="text-xl font-bold gradient-text">CORPUS</div>
                <div className="text-xs text-gray-400 mt-1">
                  #{Math.floor(Math.random() * 10000)}
                </div>
              </div>
            </div>
          </div>

          {/* Glow effect when hovering */}
          <motion.div
            className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500 to-cyan-600 blur-2xl -z-10"
            animate={{
              opacity: isHovered ? 0.3 : 0.15,
            }}
            transition={{ duration: 0.3 }}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}
