import React, { useEffect, useRef, useState } from 'react';

interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
  animateBy?: 'words' | 'letters';
  direction?: 'top' | 'bottom';
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

export const BlurText: React.FC<BlurTextProps> = ({
  text,
  className = '',
  delay = 80,
  animateBy = 'words',
  direction = 'bottom',
  as: Tag = 'p',
}) => {
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const segments = animateBy === 'words' ? text.split(' ') : text.split('');
  const offset = direction === 'top' ? '-14px' : '14px';

  return (
    <Tag ref={ref as React.RefObject<never>} className={`inline-block ${className}`}>
      {segments.map((segment, idx) => (
        <span
          key={`${segment}-${idx}`}
          style={{
            transitionDelay: `${idx * delay}ms`,
            transform: inView ? 'translateY(0)' : `translateY(${offset})`,
            filter: inView ? 'blur(0px)' : 'blur(8px)',
            opacity: inView ? 1 : 0,
          }}
          className="inline-block transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,filter,opacity]"
        >
          {segment === ' ' ? '\u00A0' : segment}
          {animateBy === 'words' && idx < segments.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
};
