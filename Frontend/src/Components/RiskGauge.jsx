import React, { useEffect, useState } from 'react';
import { TONE_CLASSES } from '../utils/securityEvaluation.js';

export default function RiskGauge({ riskIndex = 0, tone = 'emerald', threatLevel = 'MINIMAL', size = 128 }) {
  const clamped = Math.min(Math.max(Math.round(Number(riskIndex) || 0), 0), 100);
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (clamped / 100) * circumference;

  const [animatedOffset, setAnimatedOffset] = useState(circumference);
  const palette = TONE_CLASSES[tone] || TONE_CLASSES.emerald;

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setAnimatedOffset(targetOffset);
    });
    return () => cancelAnimationFrame(raf);
  }, [targetOffset]);

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#181818"
          strokeWidth={strokeWidth}
        />
        {/* Active Arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={palette.hex}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animatedOffset}
          style={{
            transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease',
            filter: `drop-shadow(0 0 8px ${palette.hex}55)`,
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span className={`font-mono text-2xl font-black tracking-tight ${palette.text}`}>
          {clamped}%
        </span>
        <span className="font-mono text-[9px] tracking-widest text-neutral-500 uppercase mt-0.5">
          {threatLevel}
        </span>
      </div>
    </div>
  );
}
