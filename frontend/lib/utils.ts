import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { SCORE_TIERS, RISK_TIER_CONFIG } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getScoreTier(score: number) {
  const tier = SCORE_TIERS.find(t => score >= t.min && score <= t.max) || SCORE_TIERS[0];
  
  let bgColor = 'bg-cs-surface-mid';
  if (tier.color === '#10B981') bgColor = 'bg-cs-green/10';
  else if (tier.color === '#F59E0B') bgColor = 'bg-cs-amber/10';
  else if (tier.color === '#EF4444') bgColor = 'bg-cs-red/10';

  return {
    label: tier.label,
    color: tier.color,
    bgColor
  };
}

export function getRiskColor(tier: 'low' | 'medium' | 'high'): string {
  return RISK_TIER_CONFIG[tier].textColor;
}

export function formatScore(score: number): string {
  return score.toString().padStart(3, '0');
}

export function formatCurrency(amount: number, currency: string = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date));
}

export function formatRelativeTime(date: string | Date): string {
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const daysDifference = Math.round(
    (new Date(date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );
  
  if (daysDifference === 0) return 'Today';
  if (daysDifference === 1) return 'Tomorrow';
  if (daysDifference === -1) return 'Yesterday';
  
  return rtf.format(daysDifference, 'day');
}

export function getScoreArcPath(size: number, strokeWidth: number, startAngle: number, endAngle: number): string {
  const radius = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2 + size * 0.15;

  const startRad = (startAngle * Math.PI) / 180;
  const endRad = (endAngle * Math.PI) / 180;

  const startX = cx + radius * Math.cos(startRad);
  const startY = cy + radius * Math.sin(startRad);
  const endX = cx + radius * Math.cos(endRad);
  const endY = cy + radius * Math.sin(endRad);

  const sweepFlag = endAngle - startAngle <= 180 ? 0 : 1;

  return `M ${startX} ${startY} A ${radius} ${radius} 0 ${sweepFlag} 1 ${endX} ${endY}`;
}
