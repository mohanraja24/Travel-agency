import React, { useEffect, useRef, useState } from 'react';

interface AnimatedContentProps {
  children: React.ReactNode;
  distance?: number;
  direction?: 'vertical' | 'horizontal';
  reverse?: boolean;
  durationMs?: number;
  initialOpacity?: number;
  scale?: number;
  delayMs?: number;
  className?: string;
}

export const AnimatedContent: React.FC<AnimatedContentProps> = ({
  children,
  distance = 28,
  direction = 'vertical',
  reverse = false,
  durationMs = 700,
  initialOpacity = 0,
  scale = 0.98,
  delayMs = 0,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const signedDist = reverse ? -distance : distance;
  const hiddenTransform =
    direction === 'horizontal'
      ? `translate3d(${signedDist}px, 0, 0) scale(${scale})`
      : `translate3d(0, ${signedDist}px, 0) scale(${scale})`;

  return (
    <div
      ref={ref}
      style={{
        transitionDuration: `${durationMs}ms`,
        transitionDelay: `${delayMs}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        opacity: visible ? 1 : initialOpacity,
      }}
      className={`h-full transition-[transform,opacity] will-change-[transform,opacity] ${className}`}
    >
      {children}
    </div>
  );
};
