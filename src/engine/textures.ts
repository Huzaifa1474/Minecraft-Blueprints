import * as THREE from 'three';
import { BlockDef } from './types';

function hashNoise(x: number, y: number, seed: number): number {
  let n = Math.imul(x * 374761393 + y * 668265263 + seed * 1442695041, 1274126177);
  n = (n ^ (n >>> 13)) >>> 0;
  return (n & 0xff) / 255;
}

function adjustHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getBlockTexture(def: BlockDef, face: 'side' | 'top' = 'side'): THREE.CanvasTexture {
  const key = `${def.id}:${face}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const size = 16;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const base = face === 'top' && def.topColor ? def.topColor : face === 'side' && def.sideColor ? def.sideColor : def.color;
  const accent = def.accentColor || adjustHex(base, 0.72);
  let seed = 0;
  for (let i = 0; i < def.id.length; i++) seed += def.id.charCodeAt(i) * (i + 7);

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  switch (def.textureKind) {
    case 'planks': {
      for (let y = 0; y < size; y++) {
        const plankIdx = Math.floor(y / 4);
        const shade = 0.9 + (plankIdx % 2) * 0.08 + (hashNoise(plankIdx, y, seed) - 0.5) * 0.08;
        ctx.fillStyle = y % 4 === 0 ? adjustHex(base, 0.72) : adjustHex(base, shade);
        ctx.fillRect(0, y, size, 1);
        for (let x = 0; x < size; x++) {
          const n = hashNoise(x, y, seed);
          if (n > 0.78) {
            ctx.fillStyle = adjustHex(base, 0.84);
            ctx.fillRect(x, y, 1, 1);
          } else if (n < 0.14) {
            ctx.fillStyle = adjustHex(base, 1.09);
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
      break;
    }
    case 'log':
    case 'birch_log': {
      if (face === 'top') {
        ctx.fillStyle = def.topColor || '#B59460';
        ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = adjustHex(def.color, 0.85);
        ctx.lineWidth = 1;
        ctx.strokeRect(0.5, 0.5, 15, 15);
        ctx.strokeStyle = adjustHex(def.topColor || base, 0.82);
        ctx.strokeRect(3.5, 3.5, 9, 9);
        ctx.strokeRect(6.5, 6.5, 3, 3);
      } else {
        for (let x = 0; x < size; x++) {
          for (let y = 0; y < size; y++) {
            const n = hashNoise(x, y, seed);
            if (def.textureKind === 'birch_log') {
              ctx.fillStyle = n > 0.86 && y % 3 === 0 ? '#3A3A38' : adjustHex(base, 0.94 + n * 0.08);
            } else {
              const stripe = x % 3 === 0 ? 0.82 : 0.96;
              ctx.fillStyle = adjustHex(base, stripe + (n - 0.5) * 0.14);
            }
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
      break;
    }
    case 'stripped_log':
    case 'pillar': {
      for (let x = 0; x < size; x++) {
        const line = x % 4 === 0 ? 0.88 : 1.0;
        for (let y = 0; y < size; y++) {
          const n = hashNoise(x, y, seed);
          ctx.fillStyle = adjustHex(base, line + (n - 0.5) * 0.06);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      break;
    }
    case 'bricks':
    case 'clay_bricks': {
      ctx.fillStyle = adjustHex(base, 0.65);
      ctx.fillRect(0, 0, size, size);
      const mortar = def.textureKind === 'clay_bricks' ? '#B9B0A2' : adjustHex(base, 0.62);
      ctx.fillStyle = mortar;
      ctx.fillRect(0, 0, size, size);
      for (let row = 0; row < 4; row++) {
        const offset = (row % 2) * 4;
        for (let col = -1; col < 3; col++) {
          const bx = col * 8 + offset;
          const by = row * 4;
          ctx.fillStyle = adjustHex(base, 0.92 + hashNoise(col + 5, row, seed) * 0.16);
          ctx.fillRect(bx + 1, by + 1, 7, 3);
        }
      }
      break;
    }
    case 'tiles': {
      ctx.fillStyle = adjustHex(base, 0.6);
      ctx.fillRect(0, 0, size, size);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = adjustHex(base, 0.88 + hashNoise(c, r, seed) * 0.22);
          ctx.fillRect(c * 4 + 1, r * 4 + 1, 3, 3);
        }
      }
      break;
    }
    case 'cobble':
    case 'mossy_cobble': {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const cell = hashNoise(Math.floor(x / 3), Math.floor(y / 3), seed);
          const edge = x % 4 === 0 || y % 3 === 0 ? 0.72 : 1.0;
          if (def.textureKind === 'mossy_cobble' && cell > 0.65) {
            ctx.fillStyle = adjustHex('#5A7B35', 0.88 + hashNoise(x, y, seed) * 0.22);
          } else {
            ctx.fillStyle = adjustHex(base, edge * (0.86 + cell * 0.24));
          }
          ctx.fillRect(x, y, 1, 1);
        }
      }
      break;
    }
    case 'grass': {
      if (face === 'top') {
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const n = hashNoise(x, y, seed);
            ctx.fillStyle = adjustHex('#649E3E', 0.86 + n * 0.24);
            ctx.fillRect(x, y, 1, 1);
          }
        }
      } else {
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const n = hashNoise(x, y, seed);
            const turfEdge = 3 + Math.floor(hashNoise(x, 1, seed) * 2);
            if (y < turfEdge) {
              ctx.fillStyle = adjustHex('#649E3E', 0.88 + n * 0.2);
            } else {
              ctx.fillStyle = adjustHex('#7D583B', 0.86 + n * 0.22);
            }
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
      break;
    }
    case 'glass': {
      ctx.fillStyle = adjustHex(base, 0.9);
      ctx.globalAlpha = 0.25;
      ctx.fillRect(0, 0, size, size);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = adjustHex(base, 1.3);
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, 15, 15);
      // Diagonal glare pixel ticks
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(3, 3, 2, 1);
      ctx.fillRect(4, 4, 1, 2);
      ctx.fillRect(10, 11, 2, 1);
      break;
    }
    case 'bookshelf': {
      if (face === 'top') {
        ctx.fillStyle = '#B08955';
        ctx.fillRect(0, 0, size, size);
      } else {
        ctx.fillStyle = '#A8824E';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#3B2816';
        ctx.fillRect(1, 2, 14, 5);
        ctx.fillRect(1, 9, 14, 5);
        const bookCols = ['#DC2626', '#2563EB', '#10B981', '#D97706', '#7C3AED', '#E2E8F0'];
        for (let bx = 1; bx < 15; bx += 2) {
          ctx.fillStyle = bookCols[Math.floor(hashNoise(bx, 2, seed) * bookCols.length)];
          ctx.fillRect(bx, 2, 2, 5);
          ctx.fillStyle = bookCols[Math.floor(hashNoise(bx, 9, seed) * bookCols.length)];
          ctx.fillRect(bx, 9, 2, 5);
        }
      }
      break;
    }
    case 'crafting': {
      ctx.fillStyle = '#A87946';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = '#52341A';
      ctx.strokeRect(0.5, 0.5, 15, 15);
      if (face === 'top') {
        ctx.fillStyle = '#6A4420';
        ctx.fillRect(5, 1, 1, 14);
        ctx.fillRect(10, 1, 1, 14);
        ctx.fillRect(1, 5, 14, 1);
        ctx.fillRect(1, 10, 14, 1);
      } else {
        ctx.fillStyle = '#4E545C';
        ctx.fillRect(3, 5, 3, 5);
        ctx.fillStyle = '#D97706';
        ctx.fillRect(10, 6, 3, 4);
      }
      break;
    }
    case 'furnace': {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = '#484848';
      ctx.strokeRect(0.5, 0.5, 15, 15);
      if (face === 'side') {
        ctx.fillStyle = '#262626';
        ctx.fillRect(4, 3, 8, 4);
        ctx.fillRect(3, 9, 10, 5);
        ctx.fillStyle = '#F97316';
        ctx.fillRect(5, 11, 6, 2);
      }
      break;
    }
    case 'chest': {
      ctx.fillStyle = '#A16C2E';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = '#3B2512';
      ctx.strokeRect(0.5, 0.5, 15, 15);
      ctx.fillStyle = '#3B2512';
      ctx.fillRect(0, 6, 16, 1);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(7, 5, 2, 3);
      break;
    }
    case 'mushroom_red':
    case 'mushroom_brown': {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          ctx.fillStyle = adjustHex(base, 0.9 + hashNoise(x, y, seed) * 0.16);
          ctx.fillRect(x, y, 1, 1);
        }
      }
      ctx.fillStyle = accent;
      ctx.fillRect(2, 2, 4, 4);
      ctx.fillRect(10, 4, 3, 3);
      ctx.fillRect(4, 10, 3, 4);
      ctx.fillRect(11, 11, 3, 3);
      break;
    }
    case 'leaves':
    case 'azalea_leaves': {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const n = hashNoise(x, y, seed);
          if (def.textureKind === 'azalea_leaves' && n > 0.85) {
            ctx.fillStyle = '#E879F9';
          } else {
            ctx.fillStyle = adjustHex(base, 0.78 + n * 0.34);
          }
          ctx.fillRect(x, y, 1, 1);
        }
      }
      break;
    }
    case 'sea_lantern': {
      ctx.fillStyle = '#C7F0E8';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = '#6FB4AC';
      ctx.strokeRect(0.5, 0.5, 15, 15);
      ctx.strokeRect(2.5, 2.5, 11, 11);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(5, 5, 6, 6);
      break;
    }
    case 'painting': {
      ctx.fillStyle = '#6B4226';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(2, 2, 12, 7);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(2, 9, 12, 5);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(10, 3, 2, 2);
      break;
    }
    case 'hay': {
      for (let x = 0; x < size; x++) {
        ctx.fillStyle = adjustHex(base, 0.88 + (x % 2) * 0.14);
        ctx.fillRect(x, 0, 1, size);
      }
      ctx.fillStyle = '#9E3228';
      ctx.fillRect(0, 4, size, 1);
      ctx.fillRect(0, 11, size, 1);
      break;
    }
    default: {
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const n = hashNoise(x, y, seed);
          const border = x === 0 || y === 0 || x === 15 || y === 15 ? 0.94 : 1.0;
          ctx.fillStyle = adjustHex(base, border * (0.9 + n * 0.16));
          ctx.fillRect(x, y, 1, 1);
        }
      }
      break;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}
