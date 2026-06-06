'use client';

import React, { useEffect, useState } from 'react';

interface Heart {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  color: string;
}

export default function FloatingHearts({ multicolor = false }: { multicolor?: boolean }) {
  const [hearts, setHearts] = useState<Heart[]>([]);

  useEffect(() => {
    const heartColors = [
      '#ff4d6d', // pink
      '#ff758f', // light pink
      '#ffb3c1', // baby pink
      '#c9184a', // crimson red
      '#ff85a1', // peach pink
      '#ff0a54', // hot pink
    ];

    const count = multicolor ? 45 : 25;

    const generatedHearts = Array.from({ length: count }).map((_, index) => {
      const size = Math.random() * 24 + 12; // 12px to 36px
      let color = heartColors[Math.floor(Math.random() * heartColors.length)];
      
      if (multicolor) {
        // Generate random vibrant HSL color
        color = `hsl(${Math.random() * 360}, 90%, 65%)`;
      }

      return {
        id: index,
        left: `${Math.random() * 100}%`,
        size,
        duration: Math.random() * 8 + 8, // 8s to 16s
        delay: Math.random() * -15, // Negative delay to start immediately at different stages
        color,
      };
    });

    setHearts(generatedHearts);
  }, [multicolor]);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
    >
      {hearts.map((heart) => (
        <svg
          key={heart.id}
          viewBox="0 0 32 29.6"
          style={{
            position: 'absolute',
            bottom: '-50px',
            left: heart.left,
            width: `${heart.size}px`,
            height: `${heart.size}px`,
            fill: heart.color,
            opacity: 0,
            transformOrigin: 'center',
            animation: `float ${heart.duration}s linear infinite`,
            animationDelay: `${heart.delay}s`,
            filter: 'drop-shadow(0 2px 5px rgba(255, 77, 109, 0.3))',
          }}
        >
          <path d="M23.6,0c-3.4,0-6.3,2.7-7.6,5.6C14.7,2.7,11.8,0,8.4,0C3.8,0,0,3.8,0,8.4c0,9.4,9.5,11.9,16,21.2c6.1-9.3,16-12.1,16-21.2C32,3.8,28.2,0,23.6,0z" />
        </svg>
      ))}
    </div>
  );
}
