import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getScoreTier, getScoreArcPath } from '@/lib/utils';
import { cn } from '@/lib/utils';

export interface ScoreGaugeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  showDelta?: boolean;
  delta?: number;
  animated?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 80,
  md: 160,
  lg: 240,
  xl: 320,
};

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score,
  size = 'md',
  showLabel = true,
  showDelta = false,
  delta = 0,
  animated = true,
  className,
}) => {
  const [mounted, setMounted] = useState(!animated);
  const pxSize = sizeMap[size];
  const strokeWidth = pxSize * 0.08;
  const radius = (pxSize - strokeWidth) / 2;
  const cx = pxSize / 2;
  const cy = pxSize / 2 + pxSize * 0.15; // Offset center down slightly

  const minScore = 300;
  const maxScore = 900;
  const clampedScore = Math.max(minScore, Math.min(maxScore, score));
  const scorePercent = (clampedScore - minScore) / (maxScore - minScore);

  // 220 degree sweep: start at 160, end at 380 (or 20)
  const startAngle = 160;
  const endAngle = 380;
  const sweepAngle = 220;
  
  const circumference = 2 * Math.PI * radius;
  const arcLength = (sweepAngle / 360) * circumference;
  const dashOffset = arcLength - (scorePercent * arcLength);

  const { color, label } = getScoreTier(clampedScore);

  // Calculate dot position
  const currentAngle = startAngle + (sweepAngle * scorePercent);
  const currentAngleRad = (currentAngle * Math.PI) / 180;
  const dotX = cx + radius * Math.cos(currentAngleRad);
  const dotY = cy + radius * Math.sin(currentAngleRad);

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setMounted(true), 100);
      return () => clearTimeout(timer);
    }
  }, [animated]);

  return (
    <div className={cn("relative flex flex-col items-center justify-center", className)} style={{ width: pxSize, height: pxSize * 0.8 }}>
      <svg width={pxSize} height={pxSize * 0.8} viewBox={`0 0 ${pxSize} ${pxSize * 0.8}`} className="overflow-visible">
        <defs>
          <linearGradient id={`gauge-gradient-${pxSize}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <filter id={`glow-${pxSize}`}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Background Arc */}
        <path
          d={getScoreArcPath(pxSize, strokeWidth, startAngle, endAngle)}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Foreground Arc */}
        <motion.path
          d={getScoreArcPath(pxSize, strokeWidth, startAngle, endAngle)}
          fill="none"
          stroke={`url(#gauge-gradient-${pxSize})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${arcLength} ${circumference}`}
          initial={{ strokeDashoffset: animated ? arcLength : dashOffset }}
          animate={{ strokeDashoffset: mounted ? dashOffset : arcLength }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />
        
        {/* Endpoint Dot */}
        {mounted && (
          <motion.circle
            r={strokeWidth * 0.6}
            fill="#FFFFFF"
            filter={`url(#glow-${pxSize})`}
            cx={dotX}
            cy={dotY}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3, duration: 0.3 }}
          />
        )}
      </svg>

      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
          <span className="font-space-grotesk font-bold text-cs-text-primary" style={{ fontSize: pxSize * 0.25, lineHeight: 1 }}>
            {score}
          </span>
          <span className="font-inter font-medium mt-1" style={{ color, fontSize: pxSize * 0.08 }}>
            {label}
          </span>
          {showDelta && delta !== 0 && (
            <span className={cn(
              "font-inter font-medium mt-1 flex items-center",
              delta > 0 ? "text-cs-green" : "text-cs-red"
            )} style={{ fontSize: pxSize * 0.07 }}>
              {delta > 0 ? '↑' : '↓'} {Math.abs(delta)} pts
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default ScoreGauge;
