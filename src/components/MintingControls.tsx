import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useCorpusStore } from '../state/useCorpusStore';
import { calculateMintCost } from '../utils/calculations';
import ProgressBar from './ProgressBar';
import { Sparkles } from 'lucide-react';

export default function MintingControls() {
  const [quantity, setQuantity] = useState(1);
  const [mintProgress, setMintProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [mintingPhase, setMintingPhase] = useState<'preparing' | 'reserving' | 'finalizing' | null>(null);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number }>>([]);

  const baseMintPrice = useCorpusStore((state) => state.baseMintPrice);
  const reserveRatio = useCorpusStore((state) => state.reserveRatio);
  const mintingStatus = useCorpusStore((state) => state.mintingStatus);
  const mintNFTs = useCorpusStore((state) => state.mintNFTs);

  const { mintPrice, mintFee, totalCost } = calculateMintCost(
    baseMintPrice,
    reserveRatio,
    quantity
  );

  // Generate floating particles on hover
  useEffect(() => {
    if (isHovered && mintingStatus !== 'loading') {
      const interval = setInterval(() => {
        setParticles((prev) => {
          const newParticles = [...prev];
          if (newParticles.length > 8) {
            newParticles.shift();
          }
          newParticles.push({
            id: Date.now() + Math.random(),
            x: Math.random() * 100,
            y: Math.random() * 100,
          });
          return newParticles;
        });
      }, 200);
      return () => clearInterval(interval);
    } else {
      setParticles([]);
    }
  }, [isHovered, mintingStatus]);

  // Progress animation with phases during minting
  useEffect(() => {
    if (mintingStatus === 'loading') {
      setMintProgress(0);
      setMintingPhase('preparing');
      
      const interval = setInterval(() => {
        setMintProgress((prev) => {
          const next = prev + 4;
          
          // Update phase based on progress
          if (next >= 30 && next < 70) {
            setMintingPhase('reserving');
          } else if (next >= 70) {
            setMintingPhase('finalizing');
          }
          
          if (next >= 100) {
            clearInterval(interval);
            return 100;
          }
          return next;
        });
      }, 100);
      return () => clearInterval(interval);
    } else {
      setMintProgress(0);
      setMintingPhase(null);
    }
  }, [mintingStatus]);

  const handleMint = async () => {
    if (quantity < 1 || quantity > 10 || mintingStatus === 'loading') return;
    
    // 10% chance of error for demo purposes
    const shouldError = Math.random() < 0.1;
    
    if (shouldError) {
      // Simulate error
      useCorpusStore.setState({ mintingStatus: 'error' });
      useCorpusStore.getState().addToast('Mint failed — please try again', 'error');
      
      setTimeout(() => {
        useCorpusStore.setState({ mintingStatus: 'idle' });
      }, 1500);
      return;
    }
    
    await mintNFTs(quantity);
  };

  const getMintingStatusText = () => {
    if (mintingPhase === 'preparing') return 'Preparing Solana mint…';
    if (mintingPhase === 'reserving') return 'Reserving assets…';
    if (mintingPhase === 'finalizing') return 'Finalizing on Solana…';
    return 'Minting…';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass card-lift rounded-2xl p-5 relative overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Animated background gradient */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-purple-600/5 via-cyan-600/5 to-green-600/5"
        animate={{
          opacity: isHovered ? 1 : 0.5,
        }}
        transition={{ duration: 0.3 }}
      />

      <div className="relative z-10">
        {/* Quantity Selector - Compact */}
        <div className="mb-4">
          <div className="flex items-center gap-3">
            <motion.button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="glass glass-hover w-10 h-10 rounded-lg flex items-center justify-center text-xl disabled:opacity-30 disabled:cursor-not-allowed"
              whileHover={{ scale: quantity > 1 ? 1.05 : 1 }}
              whileTap={{ scale: quantity > 1 ? 0.95 : 1 }}
            >
              −
            </motion.button>

            <input
              type="number"
              min={1}
              max={10}
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.min(10, Math.max(1, parseInt(e.target.value) || 1)))
              }
              className="flex-1 glass text-center text-2xl font-bold py-2 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:outline-none transition-colors font-mono"
            />

            <motion.button
              onClick={() => setQuantity(Math.min(10, quantity + 1))}
              disabled={quantity >= 10}
              className="glass glass-hover w-10 h-10 rounded-lg flex items-center justify-center text-xl disabled:opacity-30 disabled:cursor-not-allowed"
              whileHover={{ scale: quantity < 10 ? 1.05 : 1 }}
              whileTap={{ scale: quantity < 10 ? 0.95 : 1 }}
            >
              +
            </motion.button>
          </div>
        </div>

        {/* Price Breakdown - Compact */}
        <div className="glass p-4 rounded-xl mb-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Base Price</span>
            <span className="font-semibold font-mono">◎ {baseMintPrice.toFixed(3)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">Mint Price (with reserve)</span>
            <span className="font-semibold font-mono">◎ {mintPrice.toFixed(3)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">Network Fee (5%)</span>
            <span className="font-semibold font-mono">◎ {mintFee.toFixed(3)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-400">Quantity</span>
            <span className="font-semibold font-mono">× {quantity}</span>
          </div>

          <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-2" />

          <div className="flex justify-between items-center pt-1">
            <span className="font-bold">Total Cost</span>
            <motion.span
              key={totalCost}
              initial={{ scale: 1.1, color: '#A78BFA' }}
              animate={{ scale: 1, color: '#FFFFFF' }}
              className="font-bold gradient-text text-xl font-mono"
            >
              ◎ {totalCost.toFixed(3)}
            </motion.span>
          </div>
        </div>

        {/* Progress Bar (shown during minting) */}
        {mintingStatus === 'loading' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4"
          >
            <div className="flex justify-between text-xs mb-2">
              <motion.span
                key={mintingPhase}
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-purple-400 font-medium"
              >
                {getMintingStatusText()}
              </motion.span>
              <span className="font-semibold font-mono">{mintProgress}%</span>
            </div>
            <ProgressBar progress={mintProgress} />
          </motion.div>
        )}

        {/* Mint Button */}
        <motion.div className="relative">
          {/* Floating particles around button on hover */}
          <AnimatePresence>
            {particles.map((particle) => (
              <motion.div
                key={particle.id}
                className="absolute w-1 h-1 bg-purple-400 rounded-full pointer-events-none"
                style={{
                  left: `${particle.x}%`,
                  top: `${particle.y}%`,
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0],
                  y: [-20, -40],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
              />
            ))}
          </AnimatePresence>

          <motion.button
            onClick={handleMint}
            disabled={mintingStatus === 'loading'}
            className="w-full py-4 rounded-xl font-bold text-base relative overflow-hidden disabled:cursor-not-allowed"
            animate={{
              scale: isHovered && mintingStatus !== 'loading' ? 1.01 : 1,
              boxShadow: isHovered && mintingStatus !== 'loading'
                ? '0 0 20px rgba(168, 85, 247, 0.3), 0 0 40px rgba(59, 130, 246, 0.2)'
                : '0 0 0px rgba(168, 85, 247, 0)',
            }}
            whileTap={{ scale: mintingStatus === 'loading' ? 1 : 0.98 }}
            transition={{ duration: 0.15 }}
          >
            {/* Error shake animation */}
            <motion.div
              className="absolute inset-0"
              animate={
                mintingStatus === 'error'
                  ? {
                      x: [0, -10, 10, -10, 10, 0],
                    }
                  : {}
              }
              transition={{ duration: 0.5 }}
            >
              {/* Animated gradient background */}
              <motion.div
                className={`absolute inset-0 ${
                  mintingStatus === 'error'
                    ? 'bg-gradient-to-r from-red-600 via-red-500 to-red-600'
                    : 'bg-gradient-to-r from-purple-600 via-cyan-600 to-green-600'
                }`}
                animate={{
                  backgroundPosition:
                    mintingStatus === 'loading'
                      ? ['0% 50%', '100% 50%', '0% 50%']
                      : ['0% 50%'],
                }}
                transition={{
                  duration: 3,
                  repeat: mintingStatus === 'loading' ? Infinity : 0,
                  ease: 'linear',
                }}
                style={{
                  backgroundSize: '200% 100%',
                }}
              />

              {/* Shimmer overlay on hover */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                style={{
                  backgroundSize: '200% 100%',
                }}
                animate={{
                  backgroundPosition:
                    isHovered && mintingStatus !== 'loading'
                      ? ['0% 0%', '200% 0%']
                      : '0% 0%',
                }}
                transition={{
                  duration: 1.5,
                  repeat: isHovered && mintingStatus !== 'loading' ? Infinity : 0,
                  ease: 'linear',
                }}
              />
            </motion.div>

            {/* Button content */}
            <span className="relative z-10 flex items-center justify-center gap-2">
              {mintingStatus === 'loading' ? (
                <>
                  <motion.div
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                  <span className="text-sm">{getMintingStatusText()}</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} strokeWidth={1.75} />
                  Mint {quantity} NFT{quantity > 1 ? 's' : ''}
                </>
              )}
            </span>

            {/* Glow effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-purple-600 to-cyan-600 blur-xl opacity-50 -z-10"
              animate={{
                opacity: isHovered && mintingStatus !== 'loading' ? [0.2, 0.4, 0.2] : 0.2,
              }}
              transition={{
                duration: 2,
                repeat: isHovered && mintingStatus !== 'loading' ? Infinity : 0,
                ease: 'easeInOut',
              }}
            />
          </motion.button>
        </motion.div>

        {/* Quick action buttons */}
        <div className="flex gap-2 mt-3">
          {[1, 3, 5, 10].map((num) => (
            <motion.button
              key={num}
              onClick={() => setQuantity(num)}
              className={`flex-1 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                quantity === num
                  ? 'bg-purple-600 text-white'
                  : 'glass glass-hover text-gray-300'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {num}
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

