import React from 'react';
import { motion } from 'motion/react';

export const TransitionSpinner: React.FC = () => {
  return (
    <motion.div
      role="status"
      aria-label="Carregando módulo"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="min-h-[68vh] w-full flex flex-col items-center justify-center py-20 pointer-events-none select-none"
    >
      <div className="relative flex items-center justify-center w-14 h-14">
        {/* Soft Purple-to-Pink Ambient Glow */}
        <div
          className="absolute inset-0 rounded-full blur-lg opacity-50"
          style={{
            background:
              'linear-gradient(135deg, #5A4078 0%, #A34890 50%, #BE5F8C 100%)',
          }}
          aria-hidden="true"
        />

        {/* Rotating SVG Gradient Ring */}
        <svg
          className="w-12 h-12 animate-spin"
          viewBox="0 0 50 50"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="vicePurplePinkSpinner"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#5A4078" stopOpacity="0.15" />
              <stop offset="45%" stopColor="#7F4584" stopOpacity="0.85" />
              <stop offset="75%" stopColor="#A34890" />
              <stop offset="100%" stopColor="#BE5F8C" />
            </linearGradient>
          </defs>

          {/* Subtle Track Ring */}
          <circle
            cx="25"
            cy="25"
            r="20"
            stroke="#5A4078"
            strokeOpacity="0.28"
            strokeWidth="3.5"
          />

          {/* Primary Purple-to-Pink Spinning Arc */}
          <circle
            cx="25"
            cy="25"
            r="20"
            stroke="url(#vicePurplePinkSpinner)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="88 126"
          />
        </svg>

        {/* Inner Core Dot */}
        <div
          className="w-2 h-2 rounded-full shadow-[0_0_10px_#BE5F8C]"
          style={{
            background: 'linear-gradient(135deg, #7F4584 0%, #BE5F8C 100%)',
          }}
          aria-hidden="true"
        />
      </div>
      <span className="sr-only">Carregando...</span>
    </motion.div>
  );
};
