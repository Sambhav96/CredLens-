import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface AIOrbProps {
  className?: string;
}

export const AIOrb: React.FC<AIOrbProps> = ({ className }) => {
  return (
    <div className={cn("relative w-20 h-20 flex items-center justify-center", className)}>
      {/* Outer Ring 1 */}
      <motion.div
        className="absolute inset-0 rounded-full border border-cs-violet/30"
        animate={{
          scale: [1, 1.15, 1],
          opacity: [1, 0, 1],
        }}
        transition={{
          duration: 3,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      />
      
      {/* Outer Ring 2 (Delayed) */}
      <motion.div
        className="absolute inset-0 rounded-full border border-cs-cyan/30"
        animate={{
          scale: [1, 1.15, 1],
          opacity: [1, 0, 1],
        }}
        transition={{
          duration: 3,
          ease: "easeInOut",
          repeat: Infinity,
          delay: 1,
        }}
      />

      {/* Inner Glowing Sphere */}
      <motion.div
        className="w-14 h-14 rounded-full shadow-glow-violet"
        style={{
          background: 'radial-gradient(circle at 30% 30%, #22D3EE, #7C3AED, #111827)',
        }}
        animate={{
          filter: ['hue-rotate(0deg)', 'hue-rotate(360deg)'],
        }}
        transition={{
          duration: 10,
          ease: "linear",
          repeat: Infinity,
        }}
      />
    </div>
  );
};

export default AIOrb;
