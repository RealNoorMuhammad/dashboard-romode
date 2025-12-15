import { motion } from 'framer-motion';
import { useState } from 'react';
import logo from '../assets/logo.png';
import { User, Verified } from 'lucide-react';

// Mock user data - simulating logged-in state
const mockUser = {
  id: '123456789',
  username: 'RobloxPlayer',
  displayName: 'Roblox Player',
  avatarUrl: 'https://tr.rbxcdn.com/30DAY-AvatarHeadshot-7225CCD78AD9F01857D3BE60746DD4BA-Png/150/150/AvatarHeadshot/Png/noFilter',
};

export default function Header() {
  const [imageError, setImageError] = useState(false);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="glass-deep border-b border-white/10 py-6 px-8 mb-8 sticky top-0 z-40 backdrop-blur-2xl"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <motion.img
            src={logo}
            alt="Corpus Logo"
            className="w-12 h-12 rounded-xl shadow-lg"
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400 }}
            style={{
              boxShadow: '0 8px 20px rgba(168, 85, 247, 0.3)',
            }}
          />
          {/* Text visible only on desktop */}
          <div className="hidden md:block">
            <h1 className="text-3xl font-bold gradient-text">Corpus Dashboard</h1>
            <p className="text-sm text-gray-400">Fractional NFTs on Solana</p>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          {/* User Profile Card - visible on all screens */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.02 }}
            className="flex items-center gap-2 sm:gap-3 glass glass-hover px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl cursor-pointer relative overflow-hidden group"
          >
            {/* Subtle gradient hover effect */}
            <motion.div 
              className="absolute inset-0 bg-gradient-to-r from-green-500/10 via-cyan-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            />
            
            {/* Avatar with gradient border */}
            <div className="relative">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-green-400 via-cyan-500 to-purple-500 p-[2px]">
                {!imageError ? (
                  <motion.img
                    src={mockUser.avatarUrl}
                    alt={mockUser.username}
                    className="w-full h-full rounded-[6px] sm:rounded-[10px] object-cover bg-gray-800"
                    onError={() => setImageError(true)}
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                  />
                ) : (
                  <div className="w-full h-full rounded-[6px] sm:rounded-[10px] bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center">
                    <User size={16} className="text-gray-400 sm:w-5 sm:h-5" />
                  </div>
                )}
              </div>
              {/* Online indicator */}
              <motion.div 
                className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 bg-green-500 rounded-full border-2 border-gray-900"
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            </div>
            
            {/* User info */}
            <div className="relative z-10">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className="text-xs sm:text-sm font-bold text-white">
                  {mockUser.displayName}
                </span>
                <Verified size={12} className="text-cyan-400 fill-cyan-400/20 sm:w-3.5 sm:h-3.5" />
              </div>
              <div className="text-[10px] sm:text-xs text-gray-400 font-mono">@{mockUser.username}</div>
            </div>
          </motion.div>

          {/* Network status */}
          <div className="hidden sm:block text-right glass px-4 py-2.5 rounded-xl">
            <div className="text-xs text-gray-400 mb-0.5">Network</div>
            <div className="flex items-center gap-2 justify-end">
              <motion.div 
                className="w-2 h-2 rounded-full bg-green-400"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.7, 1, 0.7],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
              <span className="font-semibold text-green-400">Solana</span>
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  );
}

