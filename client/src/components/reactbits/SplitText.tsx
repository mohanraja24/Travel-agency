import React, { useEffect, useRef, useState } from 'react';

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

export const SplitText: React.FC<SplitTextProps> = ({
  text,
  className = '',
  delay = 45,
  as: Tag = 'h2',
}) => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);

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
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = text.split(' ');

  return (
    <Tag ref={ref as React.RefObject<never>} className={`overflow-hidden ${className}`}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom">
          <span
            style={{
              transitionDelay: `${idx * delay}ms`,
              transform: visible ? 'translateY(0)' : 'translateY(105%)',
              opacity: visible ? 1 : 0,
            }}
            className="inline-block transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          >
            {word}
          </span>
          {idx < words.length - 1 && '\u00A0'}
        </span>
      ))}
    </Tag>
  );
};
