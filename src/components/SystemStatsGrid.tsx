import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { useCorpusStore } from '../state/useCorpusStore';
import {
  calculatePriorityScore,
  getReserveHealth,
  calculateRedemption,
} from '../utils/calculations';
import { Activity, Coins, RefreshCw, Vault, Layers, Star } from 'lucide-react';

export default function SystemStatsGrid() {
  const reserveRatio = useCorpusStore((state) => state.reserveRatio);
  const baseMintPrice = useCorpusStore((state) => state.baseMintPrice);
  const totalReserveBalance = useCorpusStore((state) => state.totalReserveBalance);
  const circulatingSupply = useCorpusStore((state) => state.circulatingSupply);
  const portfolioValue = useCorpusStore((state) => state.portfolioValue);
  const userJoinedDaysAgo = useCorpusStore((state) => state.userJoinedDaysAgo);
  const stakedNFTs = useCorpusStore((state) => state.stakedNFTs);

  const reserveHealth = getReserveHealth(reserveRatio);
  const mintPrice = baseMintPrice * (1 + reserveRatio);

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

  const { redeemFee } = calculateRedemption({
    totalNFTs: 10,
    reserveRatio,
  });

  const stats = [
    {
      label: 'Reserve Ratio',
      value: reserveRatio,
      suffix: '%',
      multiplier: 100,
      color: reserveHealth.color,
      showHealthBar: true,
      icon: Activity,
    },
    {
      label: 'Current Mint Price',
      value: mintPrice,
      suffix: ' SOL',
      color: '#8B5CF6',
      icon: Coins,
    },
    {
      label: 'Redeem Fee',
      value: redeemFee,
      suffix: '%',
      multiplier: 100,
      color: '#3B82F6',
      icon: RefreshCw,
    },
    {
      label: 'Total Reserve Balance',
      value: totalReserveBalance,
      suffix: ' SOL',
      color: '#10B981',
      icon: Vault,
    },
    {
      label: 'Circulating Supply',
      value: circulatingSupply,
      suffix: ' NFTs',
      color: '#F59E0B',
      icon: Layers,
    },
    {
      label: 'Your Priority Score',
      value: priorityScore,
      color: '#EC4899',
      icon: Star,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05, duration: 0.3 }}
          whileHover={{ y: -4 }}
          className="glass card-lift p-6 rounded-2xl relative overflow-hidden group cursor-pointer"
        >
          {/* Background glow */}
          <motion.div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at center, ${stat.color}20, transparent 70%)`,
            }}
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <motion.div
                whileHover={{ scale: 1.2, rotate: 10 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                <stat.icon 
                  size={20} 
                  strokeWidth={1.75}
                  style={{ color: stat.color, opacity: 0.85 }}
                />
              </motion.div>
              <motion.span
                className="text-xs font-semibold px-2 py-1 rounded-full"
                style={{
                  backgroundColor: `${stat.color}20`,
                  color: stat.color,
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
                LIVE
              </motion.span>
            </div>

            <div className="mb-2">
              <div className="text-3xl font-bold mb-1 font-mono">
                <CountUp
                  end={stat.value * (stat.multiplier || 1)}
                  decimals={stat.suffix?.includes('SOL') ? 2 : stat.multiplier ? 1 : 0}
                  duration={1}
                  separator=","
                  preserveValue
                />
                <span className="text-lg ml-1" style={{ color: stat.color }}>
                  {stat.suffix}
                </span>
              </div>
              <div className="text-sm text-gray-400">{stat.label}</div>
            </div>

            {/* Enhanced health bar for reserve ratio */}
            {stat.showHealthBar && (
              <motion.div 
                className="mt-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="h-2.5 bg-gray-800/80 rounded-full overflow-hidden relative">
                  {/* Gradient background */}
                  <div className="absolute inset-0 health-bar-gradient opacity-20" />
                  
                  {/* Animated fill */}
                  <motion.div
                    className="h-full rounded-full relative overflow-hidden"
                    style={{ backgroundColor: stat.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${reserveRatio * 100}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                  >
                    {/* Shimmer effect */}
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
                  
                  {/* Threshold pulse */}
                  {reserveRatio >= 0.65 && (
                    <motion.div
                      className="absolute right-0 top-0 w-1 h-full bg-white"
                      animate={{
                        opacity: [0.3, 1, 0.3],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                      }}
                    />
                  )}
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1.5">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    Critical
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                    Healthy
                  </span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Subtle border gradient on hover */}
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{
              background: `linear-gradient(135deg, ${stat.color}00, ${stat.color}20)`,
            }}
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          />
        </motion.div>
      ))}
    </div>
  );
}

