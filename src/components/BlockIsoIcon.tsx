import React from 'react';
import { BlockDef } from '../engine';

interface Props {
  def: BlockDef;
  size?: number;
  className?: string;
}

function shade(hex: string, factor: number): string {
  const c = hex.replace('#', '');
  if (c.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

/**
 * Renders an authentic 3-face shaded isometric 3D Minecraft block icon
 * tailored to the block's actual silhouette (full cube, slab, stair, lantern, carpet, fence).
 */
export const BlockIsoIcon: React.FC<Props> = ({ def, size = 24, className = '' }) => {
  const topCol = shade(def.topColor || def.color, 1.12);
  const leftCol = shade(def.sideColor || def.color, 0.86);
  const rightCol = shade(def.sideColor || def.color, 0.64);
  const strokeCol = 'rgba(255,255,255,0.16)';

  if (def.shape === 'slab' || def.shape === 'carpet') {
    const h = def.shape === 'carpet' ? 2.5 : 5.5;
    const yTop = 10;
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className={`shrink-0 ${className}`}>
        <polygon points={`12,${yTop - 5} 21,${yTop} 12,${yTop + 5} 3,${yTop}`} fill={topCol} stroke={strokeCol} strokeWidth="0.6" />
        <polygon points={`3,${yTop} 12,${yTop + 5} 12,${yTop + 5 + h} 3,${yTop + h}`} fill={leftCol} />
        <polygon points={`21,${yTop} 12,${yTop + 5} 12,${yTop + 5 + h} 21,${yTop + h}`} fill={rightCol} />
      </svg>
    );
  }

  if (def.shape === 'lantern' || def.shape === 'torch') {
    const glow = def.emissive || '#F59E0B';
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className={`shrink-0 ${className}`}>
        <circle cx="12" cy="12" r="8" fill={glow} opacity="0.22" />
        <polygon points="12,5 17,7.5 12,10 7,7.5" fill="#475569" />
        <polygon points="7,7.5 12,10 12,18 7,15.5" fill={topCol} />
        <polygon points="17,7.5 12,10 12,18 17,15.5" fill={leftCol} />
      </svg>
    );
  }

  if (def.shape === 'stair') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className={`shrink-0 ${className}`}>
        {/* Upper back step */}
        <polygon points="12,2.5 16.5,5 12,7.5 7.5,5" fill={topCol} />
        <polygon points="7.5,5 12,7.5 12,12 7.5,9.5" fill={leftCol} />
        <polygon points="16.5,5 12,7.5 12,12 16.5,9.5" fill={rightCol} />
        {/* Lower front tread */}
        <polygon points="12,7.5 21,12 12,16.5 3,12" fill={topCol} opacity="0.95" />
        <polygon points="3,12 12,16.5 12,21.5 3,17" fill={leftCol} />
        <polygon points="21,12 12,16.5 12,21.5 21,17" fill={rightCol} />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={`shrink-0 ${className}`}>
      {/* Top diamond */}
      <polygon
        points="12,2.5 21,7.3 12,12.1 3,7.3"
        fill={topCol}
        stroke={strokeCol}
        strokeWidth="0.55"
        opacity={def.transparent ? 0.72 : 1}
      />
      {/* Grass turf strip accent if grass block */}
      {def.textureKind === 'grass' ? (
        <>
          <polygon points="3,7.3 12,12.1 12,21.5 3,16.7" fill={leftCol} />
          <polygon points="3,7.3 12,12.1 12,14.6 3,9.8" fill={shade(def.topColor || '#5D9B3F', 0.92)} />
          <polygon points="21,7.3 12,12.1 12,21.5 21,16.7" fill={rightCol} />
          <polygon points="21,7.3 12,12.1 12,14.6 21,9.8" fill={shade(def.topColor || '#5D9B3F', 0.74)} />
        </>
      ) : (
        <>
          <polygon
            points="3,7.3 12,12.1 12,21.5 3,16.7"
            fill={leftCol}
            opacity={def.transparent ? 0.65 : 1}
          />
          <polygon
            points="21,7.3 12,12.1 12,21.5 21,16.7"
            fill={rightCol}
            opacity={def.transparent ? 0.55 : 1}
          />
        </>
      )}
    </svg>
  );
};
