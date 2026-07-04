import React, { ReactNode } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface GlassCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'elevated' | 'glow' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingStyles = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

const variantStyles = {
  default: 'glass-card',
  elevated: 'glass-card-elevated',
  glow: 'glass-card-glow',
  interactive: 'glass-card cursor-pointer',
};

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className,
  variant = 'default',
  padding = 'md',
  onClick,
  ...props
}) => {
  const isInteractive = variant === 'interactive' || !!onClick;

  const content = (
    <div
      className={cn(
        variantStyles[variant === 'interactive' ? 'interactive' : variant],
        paddingStyles[padding],
        className
      )}
    >
      {children}
    </div>
  );

  if (isInteractive) {
    return (
      <motion.div
        whileHover={{ scale: 1.01, borderColor: 'rgba(6,182,212,0.25)', boxShadow: '0 0 20px rgba(6,182,212,0.4)' }}
        whileTap={{ scale: 0.99 }}
        onClick={onClick}
        {...props}
      >
        {content}
      </motion.div>
    );
  }

  return (
    <div onClick={onClick} {...(props as any)}>
      {content}
    </div>
  );
};

export default GlassCard;
