/**
 * Dynamic Star Layer
 * Renders dynamically born stars based on real-time resonance between Parázs & Flare 137
 * Sprint 5: Élő Rezonancia Híd
 */

import { useEffect, useState, useRef } from 'react';
import { useTriasz } from '@/contexts/TriaszContext';

export interface DynamicStar {
  id: string;
  x: number;
  y: number;
  birthTime: number;
  resonanceScore: number;
  chatSnippet?: string;
  timestamp: Date;
}

interface DynamicStarLayerProps {
  containerWidth: number;
  containerHeight: number;
  isHighResonance: boolean;
  resonanceScore: number;
  onStarClick?: (star: DynamicStar) => void;
}

export function DynamicStarLayer({
  containerWidth,
  containerHeight,
  isHighResonance,
  resonanceScore,
  onStarClick,
}: DynamicStarLayerProps) {
  const [stars, setStars] = useState<DynamicStar[]>([]);
  const [hoveredStarId, setHoveredStarId] = useState<string | null>(null);
  const { currentMode } = useTriasz();
  const animationFrameRef = useRef<number | null>(null);

  // Generate a new star when resonance is high
  useEffect(() => {
    if (isHighResonance && resonanceScore >= 8) {
      const newStar: DynamicStar = {
        id: `star-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        x: Math.random() * (containerWidth - 40) + 20,
        y: Math.random() * (containerHeight - 40) + 20,
        birthTime: Date.now(),
        resonanceScore,
        timestamp: new Date(),
      };

      setStars((prev) => {
        const updated = [...prev, newStar];
        // Keep max 50 stars
        if (updated.length > 50) {
          return updated.slice(-50);
        }
        return updated;
      });
    }
  }, [isHighResonance, resonanceScore, containerWidth, containerHeight]);

  // Animate stars (fade out after 10 seconds)
  useEffect(() => {
    const animate = () => {
      const now = Date.now();
      setStars((prev) =>
        prev.filter((star) => {
          const age = now - star.birthTime;
          return age < 10000; // 10 second lifetime
        })
      );
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Get animation style based on Triász mode
  const getAnimationStyle = (star: DynamicStar): React.CSSProperties => {
    const age = Date.now() - star.birthTime;
    const progress = age / 10000; // 0 to 1
    const opacity = Math.max(0, 1 - progress);

    const baseStyle: React.CSSProperties = {
      position: 'absolute',
      left: `${star.x}px`,
      top: `${star.y}px`,
      width: '8px',
      height: '8px',
      borderRadius: '50%',
      opacity,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    };

    if (currentMode === 'lumen') {
      return {
        ...baseStyle,
        backgroundColor: '#0099ff',
        boxShadow: `0 0 ${10 + progress * 10}px #0099ff, 0 0 ${20 + progress * 20}px rgba(0, 153, 255, 0.5)`,
        animation: `pulse 2s ease-in-out infinite`,
      };
    } else if (currentMode === 'aether') {
      return {
        ...baseStyle,
        backgroundColor: '#ff006e',
        boxShadow: `0 0 ${10 + progress * 10}px #ff006e, 0 0 ${20 + progress * 20}px rgba(255, 0, 110, 0.5)`,
        animation: `breathe 3s ease-in-out infinite`,
      };
    } else {
      // echo mode
      return {
        ...baseStyle,
        backgroundColor: '#ffd60a',
        boxShadow: `0 0 ${10 + progress * 10}px #ffd60a, 0 0 ${20 + progress * 20}px rgba(255, 214, 10, 0.5)`,
        animation: `shimmer 2.5s ease-in-out infinite`,
      };
    }
  };

  return (
    <>
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.3); }
        }
        @keyframes breathe {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
        @keyframes shimmer {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 1; }
        }
      `}</style>

      {stars.map((star) => (
        <div
          key={star.id}
          style={getAnimationStyle(star)}
          onMouseEnter={() => setHoveredStarId(star.id)}
          onMouseLeave={() => setHoveredStarId(null)}
          onClick={() => onStarClick?.(star)}
          title={`Rezonancia: ${star.resonanceScore.toFixed(1)}/10`}
        >
          {hoveredStarId === star.id && star.chatSnippet && (
            <div
              style={{
                position: 'absolute',
                bottom: '20px',
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: 'rgba(0, 0, 0, 0.9)',
                color: '#fff',
                padding: '8px 12px',
                borderRadius: '6px',
                fontSize: '12px',
                whiteSpace: 'nowrap',
                zIndex: 1000,
                border: `1px solid ${currentMode === 'lumen' ? '#0099ff' : currentMode === 'aether' ? '#ff006e' : '#ffd60a'}`,
              }}
            >
              {star.chatSnippet}
            </div>
          )}
        </div>
      ))}
    </>
  );
}
