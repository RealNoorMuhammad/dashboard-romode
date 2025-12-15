import { create } from 'zustand';

export interface StakedNFT {
  amount: number;
  lockPeriod: number; // in days
  lockEndsAt: number; // timestamp
  stakedAt: number; // timestamp
}

export type MintingStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface CorpusState {
  // Protocol state
  reserveRatio: number;
  baseMintPrice: number;
  totalReserveBalance: number;
  circulatingSupply: number;

  // User state
  userNFTs: number;
  stakedNFTs: StakedNFT[];
  userJoinedDaysAgo: number;
  portfolioValue: number;

  // UI state
  mintingStatus: MintingStatus;
  showSuccessModal: boolean;
  toasts: ToastMessage[];
  nextRedemptionWindow: number;
  userQueuePosition: number;

  // Actions
  mintNFTs: (quantity: number) => Promise<void>;
  stakeNFTs: (amount: number, lockPeriod: number) => void;
  unstakeNFTs: (index: number) => void;
  redeemNFTs: (amount: number) => Promise<void>;
  setShowSuccessModal: (show: boolean) => void;
  addToast: (message: string, type: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
}

export const useCorpusStore = create<CorpusState>((set, get) => ({
  // Initial state
  reserveRatio: 0.65,
  baseMintPrice: 1.0,
  totalReserveBalance: 12500,
  circulatingSupply: 8432,

  userNFTs: 5,
  stakedNFTs: [
    {
      amount: 3,
      lockPeriod: 90,
      lockEndsAt: Date.now() + 90 * 86400000,
      stakedAt: Date.now() - 45 * 86400000,
    },
  ],
  userJoinedDaysAgo: 45,
  portfolioValue: 13.5,

  mintingStatus: 'idle',
  showSuccessModal: false,
  toasts: [],
  nextRedemptionWindow: Date.now() + 5 * 86400000,
  userQueuePosition: 23,

  // Actions
  mintNFTs: async (quantity: number) => {
    set({ mintingStatus: 'loading' });

    // Simulate blockchain transaction
    await new Promise((resolve) => setTimeout(resolve, 2500));

    const currentState = get();
    const newNFTs = currentState.userNFTs + quantity;
    const newPortfolioValue = currentState.portfolioValue + quantity * 1.73;
    const newCirculatingSupply = currentState.circulatingSupply + quantity;

    set({
      userNFTs: newNFTs,
      portfolioValue: newPortfolioValue,
      circulatingSupply: newCirculatingSupply,
      mintingStatus: 'success',
      showSuccessModal: true,
    });

    get().addToast('Mint Successful! 🎉', 'success');

    // Reset status after animation
    setTimeout(() => {
      set({ mintingStatus: 'idle' });
    }, 1000);
  },

  stakeNFTs: (amount: number, lockPeriod: number) => {
    const currentState = get();
    
    if (amount > currentState.userNFTs) {
      get().addToast('Insufficient NFTs to stake', 'error');
      return;
    }

    const newStake: StakedNFT = {
      amount,
      lockPeriod,
      lockEndsAt: Date.now() + lockPeriod * 86400000,
      stakedAt: Date.now(),
    };

    set({
      userNFTs: currentState.userNFTs - amount,
      stakedNFTs: [...currentState.stakedNFTs, newStake],
    });

    get().addToast(`Staked ${amount} NFT${amount > 1 ? 's' : ''} for ${lockPeriod} days`, 'success');
  },

  unstakeNFTs: (index: number) => {
    const currentState = get();
    const stake = currentState.stakedNFTs[index];

    if (!stake) return;

    const daysRemaining = Math.max(
      0,
      Math.ceil((stake.lockEndsAt - Date.now()) / 86400000)
    );

    if (daysRemaining > 0) {
      const penaltyPercent = (daysRemaining / stake.lockPeriod) * 25;
      get().addToast(
        `Early exit will incur ${penaltyPercent.toFixed(1)}% penalty`,
        'info'
      );
    }

    const newStakedNFTs = currentState.stakedNFTs.filter((_, i) => i !== index);

    set({
      userNFTs: currentState.userNFTs + stake.amount,
      stakedNFTs: newStakedNFTs,
    });

    get().addToast(`Unstaked ${stake.amount} NFT${stake.amount > 1 ? 's' : ''}`, 'success');
  },

  redeemNFTs: async (amount: number) => {
    const currentState = get();

    if (amount > currentState.userNFTs) {
      get().addToast('Insufficient NFTs to redeem', 'error');
      return;
    }

    set({ mintingStatus: 'loading' });

    // Simulate redemption
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const redeemValue = amount * currentState.baseMintPrice * currentState.reserveRatio;

    set({
      userNFTs: currentState.userNFTs - amount,
      portfolioValue: currentState.portfolioValue - amount * 1.73,
      circulatingSupply: currentState.circulatingSupply - amount,
      mintingStatus: 'idle',
    });

    get().addToast(`Redeemed ${amount} NFTs for ${redeemValue.toFixed(2)} SOL`, 'success');
  },

  setShowSuccessModal: (show: boolean) => set({ showSuccessModal: show }),

  addToast: (message: string, type: ToastMessage['type']) => {
    const id = Date.now().toString();
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));

    // Auto remove after 3 seconds
    setTimeout(() => {
      get().removeToast(id);
    }, 3000);
  },

  removeToast: (id: string) => {
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    }));
  },
}));

