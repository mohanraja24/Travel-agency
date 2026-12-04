import React from 'react';

interface ShinyTextProps {
  text: string;
  disabled?: boolean;
  speed?: number;
  className?: string;
}

export const ShinyText: React.FC<ShinyTextProps> = ({
  text,
  disabled = false,
  speed = 4,
  className = '',
}) => {
  return (
    <span
      className={`inline-block bg-clip-text ${
        disabled
          ? ''
          : 'animate-shine bg-[linear-gradient(120deg,rgba(223,196,150,0.85)_40%,rgba(255,255,255,0.98)_50%,rgba(223,196,150,0.85)_60%)] bg-[length:200%_100%] text-transparent'
      } ${className}`}
      style={{
        animationDuration: `${speed}s`,
      }}
    >
      {text}
    </span>
  );
};
