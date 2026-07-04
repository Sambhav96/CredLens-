import React from 'react';
import { cn } from '@/lib/utils';
import { STATUS_CONFIG } from '@/lib/constants';

export interface StatusBadgeProps {
  status: keyof typeof STATUS_CONFIG;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium gap-1.5 backdrop-blur-md",
        config.bgColor,
        config.textColor,
        config.borderColor,
        className
      )}
    >
      <Icon size={14} />
      {config.label}
    </div>
  );
};

export default StatusBadge;
