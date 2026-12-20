import { ReactNode, useEffect, useState } from 'react';

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export function PageTransition({ children, className = '' }: PageTransitionProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animation on mount
    setIsVisible(true);
  }, []);

  return (
    <div
      className={`animate-fade-in ${className}`}
      style={{
        animation: isVisible ? 'smoothFadeIn 0.6s ease-out' : 'none',
      }}
    >
      {children}
    </div>
  );
}

export default PageTransition;
