// Core calculation functions for the Corpus protocol

export interface MintCalculation {
  mintPrice: number;
  mintFee: number;
  totalCost: number;
}

export interface PriorityScoreParams {
  earlyAdoption: number;
  portfolioValue: number;
  daysStaked: number;
  daysHolding: number;
}

export interface StakingPenaltyParams {
  daysRemaining: number;
  totalLockPeriod: number;
}

export interface RedemptionParams {
  totalNFTs: number;
  reserveRatio: number;
}

/**
 * Calculate mint price, fee, and total cost
 */
export function calculateMintCost(
  basePrice: number,
  reserveRatio: number,
  quantity: number
): MintCalculation {
  const mintPrice = basePrice * (1 + reserveRatio);
  const mintFee = mintPrice * 0.05;
  const totalCost = (mintPrice + mintFee) * quantity;

  return {
    mintPrice,
    mintFee,
    totalCost,
  };
}

/**
 * Calculate user priority score
 */
export function calculatePriorityScore({
  earlyAdoption,
  portfolioValue,
  daysStaked,
  daysHolding,
}: PriorityScoreParams): number {
  const score =
    earlyAdoption * 1.5 +
    portfolioValue * 0.8 +
    daysStaked * 0.5 +
    daysHolding * 0.3;

  return Math.round(score * 10) / 10;
}

/**
 * Calculate staking penalty for early exit
 */
export function calculateStakingPenalty({
  daysRemaining,
  totalLockPeriod,
}: StakingPenaltyParams): number {
  const penalty = (daysRemaining / totalLockPeriod) * 0.25;
  return Math.round(penalty * 1000) / 1000;
}

/**
 * Calculate redemption parameters
 */
export function calculateRedemption(
  params: RedemptionParams
): { maxRedeemable: number; redeemFee: number } {
  const maxRedeemable = Math.floor(params.totalNFTs * params.reserveRatio);
  const redeemFee = 0.05 * (1 - params.reserveRatio);

  return {
    maxRedeemable,
    redeemFee: Math.round(redeemFee * 1000) / 1000,
  };
}

/**
 * Calculate APY from daily rate
 */
export function calculateAPY(dailyRate: number): number {
  return Math.round(dailyRate * 365 * 100) / 100;
}

/**
 * Get reserve health status
 */
export function getReserveHealth(
  reserveRatio: number
): { status: 'healthy' | 'warning' | 'critical'; color: string } {
  if (reserveRatio > 0.6) {
    return { status: 'healthy', color: '#10B981' };
  } else if (reserveRatio >= 0.3) {
    return { status: 'warning', color: '#F59E0B' };
  } else {
    return { status: 'critical', color: '#EF4444' };
  }
}

/**
 * Format currency with proper decimals
 */
export function formatCurrency(value: number, decimals: number = 2): string {
  return value.toFixed(decimals);
}

/**
 * Format time remaining
 */
export function formatTimeRemaining(timestamp: number): string {
  const now = Date.now();
  const diff = timestamp - now;

  if (diff <= 0) return 'Expired';

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}




