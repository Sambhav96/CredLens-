import React from 'react';
import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RISK_TIER_CONFIG } from '@/lib/constants';

export interface RiskBadgeProps {
  tier: 'low' | 'medium' | 'high';
  size?: 'sm' | 'md';
  className?: string;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ tier, size = 'sm', className }) => {
  const config = RISK_TIER_CONFIG[tier];
  const Icon = tier === 'low' ? ShieldCheck : tier === 'medium' ? ShieldAlert : ShieldX;

  const sizeStyles = {
    sm: 'px-2.5 py-1 text-xs gap-1.5',
    md: 'px-3 py-1.5 text-sm gap-2',
  };

  const iconSizes = {
    sm: 14,
    md: 16,
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border backdrop-blur-md font-medium",
        sizeStyles[size],
        config.bgColor,
        config.textColor,
        config.borderColor,
        className
      )}
    >
      <Icon size={iconSizes[size]} />
      {config.label}
    </div>
  );
};

export default RiskBadge;
