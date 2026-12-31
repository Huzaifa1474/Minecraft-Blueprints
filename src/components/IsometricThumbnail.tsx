import React, { useEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { BlueprintMeta, generateBlueprint, getBlockDef, resolveBlockWithPalette } from '../engine';

interface Props {
  meta: BlueprintMeta;
  paletteId?: string;
  width?: number;
  height?: number;
  interactiveControls?: boolean;
  className?: string;
}

function shadeHex(hex: string, factor: number): string {
  const c = hex.replace('#', '');
  if (c.length !== 6) return hex;
  const r = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(c.slice(4, 6), 16) * factor)));
  return `rgb(${r},${g},${b})`;
}

/**
 * Museum-grade matte obsidian isometric voxel renderer on Canvas2D.
 * Zero generic blue slate or noisy background grids — the physical voxel
 * model sits centered under a soft overhead studio key light.
 */
export const IsometricThumbnail: React.FC<Props> = ({
  meta,
  paletteId = 'original',
  width = 360,
  height = 230,
  interactiveControls = true,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [angleIdx, setAngleIdx] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Pure neutral matte obsidian studio backdrop with subtle overhead key light
    const grad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.38,
      10,
      width * 0.5,
      height * 0.52,
      width * 0.72,
    );
    grad.addColorStop(0, '#18181D');
    grad.addColorStop(0.55, '#0D0D10');
    grad.addColorStop(1, '#08080A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const build = generateBlueprint(meta);
    const { blocks, width: bw, height: bh, depth: bd } = build;

    const maxSpan = Math.max(bw, bd);
    const tileW = Math.min(19.5, Math.max(5.6, (width * 0.76) / (maxSpan + bh * 0.42)));
    const tileH = tileW * 0.5;
    const halfW = tileW * 0.5;
    const halfH = tileH * 0.5;
    const unitY = tileW * 0.62;

    const cx = (bw - 1) / 2;
    const cz = (bd - 1) / 2;
    const originX = width * 0.5;
    const originY = height * 0.54 + bh * unitY * 0.33;

    // Grounded soft ambient studio contact shadow beneath the architecture
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath();
    ctx.ellipse(
      originX,
      originY + tileH * 0.45,
      maxSpan * halfW * 0.78,
      maxSpan * halfH * 0.72,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();

    const rot = (bx: number, bz: number): [number, number] => {
      const rx = bx - cx;
      const rz = bz - cz;
      switch (angleIdx % 4) {
        case 1:
          return [-rz, rx];
        case 2:
          return [-rx, -rz];
        case 3:
          return [rz, -rx];
        default:
          return [rx, rz];
      }
    };

    const projected = blocks.map((blk) => {
      const [rx, rz] = rot(blk.x, blk.z);
      return {
        blk,
        rx,
        rz,
        depth: rx + rz + blk.y * 0.01,
      };
    });
    projected.sort((a, b) => a.depth - b.depth || a.blk.y - b.blk.y);

    const drawOutline = tileW >= 8;

    for (let i = 0; i < projected.length; i++) {
      const { blk, rx, rz } = projected[i];
      const resolvedId = resolveBlockWithPalette(blk, paletteId);
      const def = getBlockDef(resolvedId);

      const sx = originX + (rx - rz) * halfW;
      const sy = originY + (rx + rz) * halfH - blk.y * unitY;

      let hMul = 1;
      let yLift = 0;
      if (def.shape === 'slab') {
        hMul = 0.5;
        if (blk.half === 'top') yLift = unitY * 0.5;
      } else if (
        def.shape === 'carpet' ||
        def.shape === 'lilypad' ||
        def.shape === 'redstone' ||
        def.shape === 'repeater'
      ) {
        hMul = 0.14;
      } else if (def.shape === 'water' || def.shape === 'lava') {
        hMul = 0.82;
      } else if (def.shape === 'fence' || def.shape === 'chain') {
        const pw = Math.max(2, tileW * 0.28);
        ctx.fillStyle = shadeHex(def.color, 0.85);
        ctx.fillRect(sx - pw * 0.5, sy - unitY * 0.9, pw, unitY * 0.9);
        continue;
      } else if (def.shape === 'lantern' || def.shape === 'torch' || def.shape === 'campfire') {
        const lw = Math.max(2.5, tileW * 0.36);
        ctx.save();
        ctx.globalAlpha = 0.32;
        ctx.fillStyle = def.emissive || '#E5A95E';
        ctx.beginPath();
        ctx.arc(sx, sy - unitY * 0.45, lw * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = def.color;
        ctx.fillRect(sx - lw * 0.5, sy - unitY * 0.72, lw, unitY * 0.55);
        continue;
      } else if (def.shape === 'flower' || def.shape === 'crop' || def.shape === 'grass_tuft') {
        ctx.fillStyle = def.color;
        const fw = Math.max(2.5, tileW * 0.45);
        ctx.fillRect(sx - fw * 0.5, sy - unitY * 0.45, fw, unitY * 0.45);
        continue;
      }

      const bhPx = unitY * hMul;
      const topY = sy - bhPx - yLift;
      const baseColor = def.color;
      const topColor = def.topColor || baseColor;
      const sideColor = def.sideColor || baseColor;

      if (def.transparent) {
        ctx.save();
        ctx.globalAlpha = def.opacity ?? 0.55;
      }

      // Top face
      ctx.beginPath();
      ctx.moveTo(sx, topY - halfH);
      ctx.lineTo(sx + halfW, topY);
      ctx.lineTo(sx, topY + halfH);
      ctx.lineTo(sx - halfW, topY);
      ctx.closePath();
      ctx.fillStyle = shadeHex(topColor, 1.09);
      ctx.fill();
      if (drawOutline) {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
        ctx.lineWidth = 0.45;
        ctx.stroke();
      }

      // Left face
      ctx.beginPath();
      ctx.moveTo(sx - halfW, topY);
      ctx.lineTo(sx, topY + halfH);
      ctx.lineTo(sx, topY + halfH + bhPx);
      ctx.lineTo(sx - halfW, topY + bhPx);
      ctx.closePath();
      ctx.fillStyle = shadeHex(sideColor, 0.84);
      ctx.fill();

      // Right face
      ctx.beginPath();
      ctx.moveTo(sx + halfW, topY);
      ctx.lineTo(sx, topY + halfH);
      ctx.lineTo(sx, topY + halfH + bhPx);
      ctx.lineTo(sx + halfW, topY + bhPx);
      ctx.closePath();
      ctx.fillStyle = shadeHex(sideColor, 0.62);
      ctx.fill();

      if (def.transparent) {
        ctx.restore();
      }
    }
  }, [meta, paletteId, width, height, angleIdx]);

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="block w-full h-full object-cover"
        aria-label={`Isometric 3D preview of ${meta.name}`}
      />
      {interactiveControls && (
        <span
          role="button"
          tabIndex={0}
          title="Rotate preview 90°"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            setAngleIdx((a) => (a + 1) % 4);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              e.preventDefault();
              setAngleIdx((a) => (a + 1) % 4);
            }
          }}
          className="absolute bottom-3 right-3 z-10 flex items-center gap-1 rounded-full bg-black/70 border border-white/15 px-2.5 py-1 text-[10px] font-mono-cad text-[#E4E4E7] opacity-0 group-hover:opacity-100 hover:bg-white hover:text-black transition-all cursor-pointer backdrop-blur-md"
        >
          <RotateCw className="w-2.5 h-2.5" />
          {angleIdx * 90}°
        </span>
      )}
    </div>
  );
};
