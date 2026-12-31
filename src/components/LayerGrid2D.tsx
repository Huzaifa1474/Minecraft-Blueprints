import React, { useMemo } from 'react';
import {
  BuildPhase,
  GeneratedBuild,
  VoxelBlock,
  getBlockDef,
  getOrientationTip,
  resolveBlockWithPalette,
} from '../engine';

interface Props {
  build: GeneratedBuild;
  paletteId: string;
  layerY: number;
  currentPhase: BuildPhase;
  selectedBlock: VoxelBlock | null;
  onSelectBlock: (blk: VoxelBlock | null) => void;
}

const ARROW: Record<string, string> = {
  north: '↑',
  south: '↓',
  east: '→',
  west: '←',
};

export const LayerGrid2D: React.FC<Props> = ({
  build,
  paletteId,
  layerY,
  currentPhase,
  selectedBlock,
  onSelectBlock,
}) => {
  const { width, depth, blocks } = build;
  const clampedY = Math.max(0, Math.min(build.height - 1, layerY));

  const gridMap = useMemo(() => {
    const map = new Map<string, VoxelBlock>();
    for (const blk of blocks) {
      if (blk.y === clampedY && blk.phase <= currentPhase) {
        map.set(`${blk.x},${blk.z}`, blk);
      }
    }
    return map;
  }, [blocks, clampedY, currentPhase]);

  const belowMap = useMemo(() => {
    const map = new Set<string>();
    if (clampedY <= 0) return map;
    for (const blk of blocks) {
      if (blk.y === clampedY - 1 && blk.phase <= currentPhase) {
        map.add(`${blk.x},${blk.z}`);
      }
    }
    return map;
  }, [blocks, clampedY, currentPhase]);

  const cellSize = Math.max(19, Math.min(32, Math.floor(350 / Math.max(width, depth))));

  return (
    <div className="flex h-full flex-col bg-[#070709] border-l border-white/[0.08]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-[#0B0B0E]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display text-xs font-semibold text-[#FAFAFA]">
              2D Layer Plan
            </h3>
            <span className="rounded-full bg-white/[0.06] border border-white/10 px-2 py-0.5 font-mono-cad text-[9px] text-[#E5A95E]">
              ↑ N (-Z)
            </span>
          </div>
          <p className="text-[11px] text-[#71717A] mt-0.5">
            Layer <span className="font-mono-cad text-[#FAFAFA]">Y = {clampedY + 1}</span> / {build.height}
            {' '}({gridMap.size} blocks)
          </p>
        </div>
        <div className="text-[10px] font-mono-cad text-[#52525B]">
          {width}×{depth}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-3 flex items-start justify-center blueprint-grid-bg">
        <div className="inline-block">
          <div className="flex ml-6 mb-1">
            {Array.from({ length: width }).map((_, x) => (
              <div
                key={x}
                style={{ width: cellSize }}
                className="text-center font-mono-cad text-[9px] text-[#52525B]"
              >
                {x}
              </div>
            ))}
          </div>

          {Array.from({ length: depth }).map((_, z) => (
            <div key={z} className="flex items-center">
              <div className="w-6 pr-1.5 text-right font-mono-cad text-[9px] text-[#52525B]">
                {z}
              </div>
              {Array.from({ length: width }).map((_, x) => {
                const key = `${x},${z}`;
                const blk = gridMap.get(key);
                const hasBelow = belowMap.has(key);
                const isSelected =
                  selectedBlock &&
                  selectedBlock.x === x &&
                  selectedBlock.y === clampedY &&
                  selectedBlock.z === z;

                if (!blk) {
                  return (
                    <div
                      key={x}
                      style={{ width: cellSize, height: cellSize }}
                      className={`border border-white/[0.04] ${
                        hasBelow ? 'bg-white/[0.05]' : 'bg-transparent'
                      }`}
                      title={`Empty (${x}, ${clampedY}, ${z})`}
                    />
                  );
                }

                const resolvedId = resolveBlockWithPalette(blk, paletteId);
                const def = getBlockDef(resolvedId);
                const isCurrent = blk.phase === currentPhase;
                const dirArrow =
                  def.shape === 'stair' || def.shape === 'door'
                    ? ARROW[blk.facing || 'south']
                    : '';

                return (
                  <button
                    key={x}
                    type="button"
                    onClick={() => onSelectBlock(blk)}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: def.color,
                    }}
                    title={`${def.name} (${x}, ${clampedY}, ${z}) — ${getOrientationTip(blk)}`}
                    className={`relative flex flex-col items-center justify-center border text-[8.5px] font-mono-cad font-bold leading-none transition-transform hover:scale-110 hover:z-10 cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-[#FAFAFA] border-[#FAFAFA] z-20'
                        : isCurrent
                        ? 'border-[#E5A95E] ring-1 ring-[#E5A95E]/70'
                        : 'border-black/50 opacity-90'
                    }`}
                  >
                    <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] text-white">
                      {def.shortCode}
                    </span>
                    {dirArrow && (
                      <span className="text-[8px] leading-none text-[#FDE68A] drop-shadow-[0_1px_1px_rgba(0,0,0,0.95)]">
                        {dirArrow}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 py-2.5 border-t border-white/[0.08] flex items-center justify-between text-[10px] text-[#71717A] bg-[#0B0B0E]">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-xs border border-[#E5A95E] bg-[#E5A95E]/30" />
          Step {currentPhase}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-xs bg-white/10 border border-white/15" />
          Below (Y-1)
        </span>
        <span className="text-[#E5A95E]">↑↓←→ Facing</span>
      </div>
    </div>
  );
};
