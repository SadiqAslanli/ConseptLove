'use client';

import React, { useEffect, useState } from 'react';

interface Petal {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  rotation: number;
  drift: number;
}

export default function FallingPetals() {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    const generatedPetals = Array.from({ length: 20 }).map((_, index) => {
      const size = Math.random() * 18 + 10; // 10px to 28px
      return {
        id: index,
        left: `${Math.random() * 100}%`,
        size,
        duration: Math.random() * 10 + 10, // 10s to 20s
        delay: Math.random() * -20, // Negative delay for instant spawn
        rotation: Math.random() * 360,
        drift: Math.random() * 80 - 40, // Horizontal swing
      };
    });

    setPetals(generatedPetals);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1, // overlay slightly above backgrounds
        overflow: 'hidden',
      }}
    >
      {/* Decorative corner flower SVGs */}
      <div className="floral-corner top-left">
        <svg viewBox="0 0 100 100" width="120" height="120" fill="#ff758f" opacity="0.85">
          <path d="M0,0 C30,10 60,30 70,60 C50,70 30,50 10,30 Z" />
          <path d="M0,0 C10,30 30,60 60,70 C70,50 50,30 30,10 Z" fill="#ff4d6d" />
          <circle cx="20" cy="20" r="8" fill="#ffe3b3" />
          <circle cx="35" cy="15" r="5" fill="#ffb3c1" />
          <circle cx="15" cy="35" r="5" fill="#ffb3c1" />
        </svg>
      </div>

      <div className="floral-corner bottom-right">
        <svg viewBox="0 0 100 100" width="120" height="120" fill="#ff758f" opacity="0.85" style={{ transform: 'rotate(180deg)' }}>
          <path d="M0,0 C30,10 60,30 70,60 C50,70 30,50 10,30 Z" />
          <path d="M0,0 C10,30 30,60 60,70 C70,50 50,30 30,10 Z" fill="#ff4d6d" />
          <circle cx="20" cy="20" r="8" fill="#ffe3b3" />
          <circle cx="35" cy="15" r="5" fill="#ffb3c1" />
          <circle cx="15" cy="35" r="5" fill="#ffb3c1" />
        </svg>
      </div>

      {petals.map((petal) => (
        <svg
          key={petal.id}
          viewBox="0 0 20 20"
          style={{
            position: 'absolute',
            top: '-30px',
            left: petal.left,
            width: `${petal.size}px`,
            height: `${petal.size}px`,
            fill: '#ff85a1', // Rose petal soft pink
            opacity: 0.8,
            transform: `rotate(${petal.rotation}deg)`,
            animation: `fall ${petal.duration}s linear infinite`,
            animationDelay: `${petal.delay}s`,
            filter: 'drop-shadow(0 1px 3px rgba(255, 117, 143, 0.4))',
          }}
        >
          {/* A cute rose petal shape path */}
          <path d="M10,0 C15,5 20,10 17,16 C14,20 6,20 3,16 C0,10 5,5 10,0 Z" />
        </svg>
      ))}

      <style jsx global>{`
        .floral-corner {
          position: fixed;
          pointer-events: none;
          z-index: 2;
          filter: drop-shadow(0 5px 15px rgba(255, 77, 109, 0.2));
          animation: float-gentle 6s ease-in-out infinite;
        }
        .top-left {
          top: -10px;
          left: -10px;
        }
        .bottom-right {
          bottom: -10px;
          right: -10px;
        }
        
        @keyframes fall {
          0% {
            transform: translateY(0vh) rotate(0deg) translateX(0px);
            opacity: 0;
          }
          10% {
            opacity: 0.8;
          }
          90% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(105vh) rotate(360deg) translateX(${100}px);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
