import { motion, AnimatePresence } from 'framer-motion';
import { useCorpusStore } from '../state/useCorpusStore';
import { useEffect, useState } from 'react';
import CountUp from 'react-countup';
import { calculateMintCost } from '../utils/calculations';
import { Check, Sparkles } from 'lucide-react';

interface MintDetails {
  quantity: number;
  totalCost: number;
  mintFee: number;
}

interface ConfettiParticle {
  id: number;
  x: number;
  y: number;
  size: { w: number; h: number };
  color: string;
  rotation: number;
  velocity: { x: number; y: number };
  rotationSpeed: number;
}

export default function SuccessModal() {
  const showModal = useCorpusStore((state) => state.showSuccessModal);
  const setShowModal = useCorpusStore((state) => state.setShowSuccessModal);
  const userNFTs = useCorpusStore((state) => state.userNFTs);
  const portfolioValue = useCorpusStore((state) => state.portfolioValue);
  const baseMintPrice = useCorpusStore((state) => state.baseMintPrice);
  const reserveRatio = useCorpusStore((state) => state.reserveRatio);
  
  const [particles, setParticles] = useState<ConfettiParticle[]>([]);
  const [mintDetails, setMintDetails] = useState<MintDetails | null>(null);
  const [previousNFTCount, setPreviousNFTCount] = useState(userNFTs);

  useEffect(() => {
    if (showModal) {
      // Calculate minted quantity
      const quantity = userNFTs - previousNFTCount;
      const { totalCost, mintFee } = calculateMintCost(baseMintPrice, reserveRatio, quantity);
      
      setMintDetails({
        quantity,
        totalCost,
        mintFee,
      });

      // Generate premium, realistic confetti particles
      const premiumColors = [
        '#3B82F6', // blue-500
        '#8B5CF6', // purple-500
        '#A78BFA', // purple-400
        '#60A5FA', // blue-400
        '#FFFFFF', // white
        '#E5E7EB', // gray-200 (subtle silver)
      ];
      
      const newParticles = Array.from({ length: 40 }, (_, i) => {
        // Varied particle types: rectangles and thin strips
        const isStrip = Math.random() > 0.5;
        const baseSize = 8 + Math.random() * 8; // 8-16px
        
        return {
          id: i,
          x: 50 + (Math.random() - 0.5) * 40, // Tighter initial spread
          y: 55 + (Math.random() - 0.5) * 20, // Start near center
          size: isStrip 
            ? { w: 3 + Math.random() * 2, h: baseSize } // Thin strips
            : { w: baseSize * 0.6, h: baseSize * 0.4 }, // Small rectangles
          color: premiumColors[Math.floor(Math.random() * premiumColors.length)],
          rotation: Math.random() * 360,
          velocity: {
            x: (Math.random() - 0.5) * 120, // Horizontal spread
            y: -100 - Math.random() * 80, // Initial upward velocity
          },
          rotationSpeed: (Math.random() - 0.5) * 400, // Varied tumbling
        };
      });
      setParticles(newParticles);
    } else {
      setPreviousNFTCount(userNFTs);
    }
  }, [showModal, userNFTs, previousNFTCount, baseMintPrice, reserveRatio]);

  return (
    <AnimatePresence>
      {showModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/70 backdrop-blur-md"
          onClick={() => setShowModal(false)}
        >
          {/* Premium confetti burst - luxury timing */}
          {particles.map((particle, index) => {
            // Spawn burst: 300-400ms staggered timing
            const spawnDelay = (index / particles.length) * 0.35;
            
            // Fall duration: 1.4-1.8s with unique variance per particle
            const fallDuration = 1.4 + Math.random() * 0.4;
            
            // Unique rotation speed for each particle (no synchronized spinning)
            const uniqueRotationSpeed = particle.rotationSpeed * (0.8 + Math.random() * 0.4);
            
            // Calculate gravity-based trajectory with varied velocities
            const gravity = 420; // Slightly increased for more weight
            const drag = 0.97; // Subtle air resistance
            
            // Horizontal drift with low amplitude (slight left/right variance)
            const horizontalDrift = (Math.random() - 0.5) * 60; // Lower amplitude
            const totalX = particle.velocity.x * fallDuration * drag + horizontalDrift;
            
            // Natural downward acceleration
            const totalY = particle.velocity.y * fallDuration + 0.5 * gravity * fallDuration * fallDuration;
            
            // Fade starts at 60% of fall duration
            const fadeStartTime = 0.6;
            
            return (
              <motion.div
                key={particle.id}
                className="absolute pointer-events-none"
                style={{
                  left: `${particle.x}%`,
                  top: `${particle.y}%`,
                  width: particle.size.w,
                  height: particle.size.h,
                  background: particle.color,
                  borderRadius: '1px',
                  boxShadow: particle.color === '#FFFFFF' || particle.color === '#E5E7EB'
                    ? '0 1px 2px rgba(0,0,0,0.1)'
                    : 'none',
                }}
                initial={{ 
                  scale: 0, 
                  opacity: 0, 
                  rotate: particle.rotation,
                  x: 0,
                  y: 0,
                }}
                animate={{
                  scale: [0, 1, 1],
                  opacity: [0, 0.95, 0.95, 0], // Hold opacity until 60%, then fade
                  x: totalX,
                  y: totalY,
                  rotate: particle.rotation + uniqueRotationSpeed * fallDuration,
                }}
                transition={{
                  delay: spawnDelay,
                  // Spawn phase: snappy premium pop
                  scale: {
                    duration: 0.3,
                    ease: [0.16, 1, 0.3, 1], // cubic-bezier for premium feel
                  },
                  // Position (fall): natural gravity acceleration
                  x: {
                    duration: fallDuration,
                    ease: 'easeIn', // Gravity-like feel
                  },
                  y: {
                    duration: fallDuration,
                    ease: 'easeIn', // Gravity-like downward acceleration
                  },
                  // Rotation: linear for natural tumble
                  rotate: {
                    duration: fallDuration,
                    ease: 'linear', // No synchronized spinning
                  },
                  // Opacity: starts fading at 60% of fall duration
                  opacity: {
                    duration: fallDuration,
                    times: [0, 0.05, fadeStartTime, 1], // Fade starts at 60%
                    ease: 'easeIn',
                  },
                }}
              />
            );
          })}

          {/* Modal Container - Slide up from bottom */}
          <motion.div
            initial={{ y: 100, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 100, opacity: 0, scale: 0.9 }}
            transition={{
              type: 'spring',
              damping: 25,
              stiffness: 300,
              duration: 0.3,
            }}
            className="relative w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Glass-morphism card */}
            <div className="glass rounded-3xl p-4 sm:p-6 relative overflow-hidden backdrop-blur-xl bg-gray-900/80 border-2 border-white/10">
              {/* Animated glow background */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-br from-green-500/20 via-emerald-500/20 to-teal-500/20"
                animate={{
                  opacity: [0.3, 0.6, 0.3],
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />

              <div className="relative z-10">
                {/* Success Icon with glow */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    delay: 0.1,
                    type: 'spring',
                    stiffness: 200,
                    damping: 15,
                  }}
                  className="mb-3"
                >
                  <div className="relative mx-auto w-16 h-16">
                    {/* Pulsing glow ring */}
                    <motion.div
                      className="absolute inset-0 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 blur-xl"
                      animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.5, 0.8, 0.5],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                    {/* Icon */}
                    <div className="relative w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-lg">
                      <Check size={32} strokeWidth={3} className="text-white" />
                    </div>
                  </div>
                </motion.div>

                {/* Title */}
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  className="text-2xl sm:text-3xl font-bold mb-1 text-center"
                >
                  <span className="gradient-text">Mint Successful!</span>
                </motion.h2>

                {/* Subtitle */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.3 }}
                  className="text-gray-300 text-center mb-4 text-sm"
                >
                  Your NFTs have been minted on Solana successfully
                </motion.p>

                {/* NFT Preview Card */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                  className="mb-4 relative"
                >
                  <div className="aspect-video rounded-xl bg-gradient-to-br from-purple-500 via-cyan-500 to-green-500 p-1 relative overflow-hidden">
                    {/* Animated shimmer */}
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
                    <div className="w-full h-full rounded-xl bg-gray-900 flex items-center justify-center relative overflow-hidden">
                      {/* Sparkle background */}
                      <div className="absolute inset-0 opacity-20">
                        {Array.from({ length: 10 }).map((_, i) => (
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
                        <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-purple-500/30 to-cyan-500/30 flex items-center justify-center">
                          <Sparkles size={36} strokeWidth={1.5} className="text-purple-400" />
                        </div>
                        <div className="text-lg sm:text-xl font-bold gradient-text">CORPUS NFT</div>
                        <div className="text-xs text-gray-400 mt-1 font-mono">
                          #{Math.floor(Math.random() * 10000).toString().padStart(4, '0')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Glow effect */}
                  <motion.div
                    className="absolute inset-0 rounded-xl bg-gradient-to-br from-purple-500 to-cyan-600 blur-2xl -z-10"
                    animate={{
                      opacity: [0.3, 0.6, 0.3],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                </motion.div>

                {/* Mint Details */}
                {mintDetails && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.3 }}
                    className="glass p-3 sm:p-4 rounded-xl mb-4 space-y-2"
                  >
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="text-gray-400">Quantity Minted</span>
                      <span className="font-bold text-green-400 font-mono">
                        {mintDetails.quantity} NFT{mintDetails.quantity > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="text-gray-400">Total Cost</span>
                      <span className="font-bold text-purple-400 font-mono">
                        ◎ {mintDetails.totalCost.toFixed(3)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="text-gray-400">Network Fee</span>
                      <span className="font-semibold font-mono">
                        ◎ {mintDetails.mintFee.toFixed(3)}
                      </span>
                    </div>
                    
                    <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-2" />
                    
                    <div className="flex justify-between">
                      <span className="text-xs sm:text-sm text-gray-400">New NFT Balance</span>
                      <motion.span
                        initial={{ scale: 1.3, color: '#10B981' }}
                        animate={{ scale: 1, color: '#A78BFA' }}
                        transition={{ duration: 0.5 }}
                        className="font-bold text-lg sm:text-xl gradient-text font-mono"
                      >
                        <CountUp end={userNFTs} duration={1} />
                      </motion.span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs sm:text-sm text-gray-400">Portfolio Value</span>
                      <motion.span
                        initial={{ scale: 1.3, color: '#10B981' }}
                        animate={{ scale: 1, color: '#A78BFA' }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="font-bold text-base sm:text-lg text-purple-400 font-mono"
                      >
                        <CountUp end={portfolioValue} decimals={2} duration={1} prefix="◎ " />
                      </motion.span>
                    </div>
                  </motion.div>
                )}

                {/* Action Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.3 }}
                  className="flex gap-2 sm:gap-3"
                >
                  <motion.button
                    onClick={() => setShowModal(false)}
                    className="flex-1 glass glass-hover px-3 sm:px-6 py-3 rounded-xl text-sm sm:text-base font-semibold relative overflow-hidden group"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                  >
                    <span className="relative z-10">Continue Minting</span>
                  </motion.button>
                  
                  <motion.button
                    onClick={() => {
                      setShowModal(false);
                      // Scroll to portfolio - assuming it's visible on the same page
                      document.querySelector('[class*="PortfolioCard"]')?.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'center' 
                      });
                    }}
                    className="flex-1 px-3 sm:px-6 py-3 rounded-xl text-sm sm:text-base font-semibold relative overflow-hidden bg-gradient-to-r from-purple-600 to-cyan-600"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-purple-600"
                      animate={{
                        opacity: [0, 1, 0],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                    <span className="relative z-10">View Portfolio</span>
                  </motion.button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

