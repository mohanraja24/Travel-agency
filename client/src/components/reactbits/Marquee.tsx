import React from 'react';

interface MarqueeProps {
  items: string[];
  className?: string;
}

export const Marquee: React.FC<MarqueeProps> = ({ items, className = '' }) => {
  const repeated = [...items, ...items];

  return (
    <div
      className={`group relative flex overflow-hidden border-y border-borderLight bg-white py-3.5 ${className}`}
    >
      <div className="flex shrink-0 animate-marquee items-center gap-10 whitespace-nowrap group-hover:[animation-play-state:paused]">
        {repeated.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-navy/80"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-sand" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};
