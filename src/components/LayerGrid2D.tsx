import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BuildPhase,
  GeneratedBuild,
  VoxelBlock,
  getBlockDef,
  getOrientationTip,
  resolveBlockWithPalette,
} from '../engine';
import { BlockIsoIcon } from './BlockIsoIcon';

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
  const [hoveredCell, setHoveredCell] = useState<VoxelBlock | null>(null);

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
  const inspected =
    hoveredCell || (selectedBlock && selectedBlock.y === clampedY ? selectedBlock : null);
  const inspectedDef = inspected ? getBlockDef(resolveBlockWithPalette(inspected, paletteId)) : null;

  return (
    <div className="flex h-full flex-col bg-[#F8F3E7] text-[#4B2D36]">
      {/* Architectural Drafting Sheet Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#D9CEB8] bg-[#FFF8EA]">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display text-xs font-semibold text-[#4B2D36]">
              2D Drafting Plan
            </h3>
            <span className="rounded-md bg-[#F1E8D5] border border-[#D9CEB8] px-2 py-0.5 font-mono font-mono-cad text-[9px] font-semibold text-[#B54827]">
              ↑ N (-Z)
            </span>
          </div>
          <p className="text-[11px] text-[#806B6D] mt-0.5">
            Layer{' '}
            <span className="font-mono font-mono-cad tabular-nums font-semibold text-[#4B2D36]">
              Y = {clampedY + 1}
            </span>{' '}
            / {build.height} ({gridMap.size} blocks)
          </p>
        </div>
        <div className="text-[10px] font-mono font-mono-cad tabular-nums font-semibold text-[#806B6D]">
          {width}×{depth}
        </div>
      </div>

      {/* Warm Alabaster Drafting Paper Grid */}
      <div
        className="flex-1 overflow-auto p-3 flex items-start bg-[#F8F3E7]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(75, 45, 54, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(75, 45, 54, 0.045) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <div className="mx-auto shrink-0 inline-block rounded-lg border border-[#D9CEB8] bg-[#FFF8EA] p-2.5 shadow-[0_8px_22px_-16px_rgba(75,45,54,0.22)]">
          <div className="flex ml-6 mb-1">
            {Array.from({ length: width }).map((_, x) => (
              <div
                key={x}
                style={{ width: cellSize }}
                className="text-center font-mono font-mono-cad tabular-nums text-[9px] font-medium text-[#806B6D]"
              >
                {x}
              </div>
            ))}
          </div>

          {Array.from({ length: depth }).map((_, z) => (
            <div key={z} className="flex items-center">
              <div className="w-6 pr-1.5 text-right font-mono font-mono-cad tabular-nums text-[9px] font-medium text-[#806B6D]">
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
                      className={`border border-[#D9CEB8]/70 ${
                        hasBelow ? 'bg-[#E8DEC8]/75' : 'bg-[#FFFDF8]'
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
                    onMouseEnter={() => setHoveredCell(blk)}
                    onMouseLeave={() => setHoveredCell(null)}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: def.color,
                    }}
                    title={`${def.name} (${x}, ${clampedY}, ${z}) — ${getOrientationTip(blk)}`}
                    className={`relative flex flex-col items-center justify-center border text-[8.5px] font-mono font-mono-cad font-bold leading-none transition-transform hover:scale-110 hover:z-10 cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-[#4B2D36] border-[#FFF8EA] z-20'
                        : isCurrent
                        ? 'border-[#B54827] ring-1 ring-[#B54827]'
                        : 'border-[#4B2D36]/40 opacity-92'
                    }`}
                  >
                    <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] text-white">
                      {def.shortCode}
                    </span>
                    {dirArrow && (
                      <span className="text-[8px] leading-none text-[#FEF08A] drop-shadow-[0_1px_1px_rgba(0,0,0,0.95)]">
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

      {/* High-Contrast Hover / Selected Block Inspector Strip with AnimatePresence */}
      <AnimatePresence initial={false}>
        {inspected && inspectedDef && (
          <motion.div
            key="layer2d-inspector-strip"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#D9CEB8] bg-[#F1E8D5]"
          >
            <div className="px-3.5 py-2 flex items-center gap-2.5 text-[11px]">
              <BlockIsoIcon def={inspectedDef} size={20} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#4B2D36] truncate">{inspectedDef.name}</span>
                  <span className="font-mono font-mono-cad tabular-nums text-[10px] text-[#B54827] shrink-0">
                    ({inspected.x}, {inspected.y}, {inspected.z})
                  </span>
                </div>
                <div className="text-[10px] text-[#806B6D] truncate">
                  {getOrientationTip(inspected)}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drafting Sheet Legend Footer */}
      <div className="px-4 py-2.5 border-t border-[#D9CEB8] flex items-center justify-between text-[10px] font-medium text-[#806B6D] bg-[#FFF8EA]">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-xs border-2 border-[#B54827] bg-[#B54827]/20" />
          Step {currentPhase}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#E8DEC8] border border-[#D9CEB8]" />
          Below (Y-1)
        </span>
        <span className="font-mono font-mono-cad font-semibold text-[#B54827]">↑↓←→ Facing</span>
      </div>
    </div>
  );
};
