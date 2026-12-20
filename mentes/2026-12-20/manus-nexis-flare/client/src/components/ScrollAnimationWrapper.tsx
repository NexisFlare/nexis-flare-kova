import { ReactNode } from 'react';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { cn } from '@/lib/utils';

interface ScrollAnimationWrapperProps {
  children: ReactNode;
  animation?: 'fade-in' | 'slide-up' | 'slide-down' | 'scale-in' | 'rotate-in';
  className?: string;
  threshold?: number;
  rootMargin?: string;
  triggerOnce?: boolean;
}

export function ScrollAnimationWrapper({
  children,
  animation = 'fade-in',
  className = '',
  threshold = 0.1,
  rootMargin = '0px',
  triggerOnce = true,
}: ScrollAnimationWrapperProps) {
  const { ref, isVisible } = useScrollAnimation({
    threshold,
    rootMargin,
    triggerOnce,
  });

  const animationClass = {
    'fade-in': 'animate-fade-in',
    'slide-up': 'animate-slide-up',
    'slide-down': 'animate-slide-down',
    'scale-in': 'animate-scale-in',
    'rotate-in': 'animate-rotate-in',
  }[animation];

  return (
    <div
      ref={ref}
      className={cn(
        'transition-opacity duration-300',
        isVisible ? animationClass : 'opacity-0',
        className
      )}
    >
      {children}
    </div>
  );
}

export default ScrollAnimationWrapper;
