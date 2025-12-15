import { motion } from 'framer-motion';
import Header from './components/Header';
import MintingSection from './components/MintingSection';
import MintingControls from './components/MintingControls';
import SystemStatsGrid from './components/SystemStatsGrid';
import PortfolioCard from './components/PortfolioCard';
import StakingSection from './components/StakingSection';
import RedemptionSection from './components/RedemptionSection';
import SuccessModal from './components/SuccessModal';
import Toast from './components/Toast';

function App() {
  return (
    <div className="min-h-screen pb-12">
      <Header />

      <div className="max-w-7xl mx-auto px-8">
        {/* System Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <SystemStatsGrid />
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left Column - NFT Preview */}
          <div className="lg:col-span-2">
            <MintingSection />
          </div>

          {/* Right Column - Portfolio + Minting Controls */}
          <div className="space-y-6">
            <PortfolioCard />
            <MintingControls />
          </div>
        </div>

        {/* Secondary Grid - Staking & Redemption */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <StakingSection />
          <RedemptionSection />
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 text-center text-gray-500 text-sm"
        >
          <div className="glass inline-block px-6 py-3 rounded-full">
            <span className="gradient-text font-semibold">Corpus Dashboard</span>
            <span className="mx-2">•</span>
            <span>Fractional NFTs on Solana</span>
          </div>
        </motion.footer>
      </div>

      {/* Global UI Components */}
      <SuccessModal />
      <Toast />

      {/* Decorative background elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/4 -left-20 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-1/4 -right-20 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-green-600/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      </div>
    </div>
  );
}

export default App;

