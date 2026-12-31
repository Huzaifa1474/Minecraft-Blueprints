import React, { useMemo, useState } from 'react';
import {
  Check,
  ClipboardCheck,
  Clock,
  Copy,
  Hammer,
  Layers,
  Palette,
  RotateCcw,
  Search,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  BuildPhase,
  GeneratedBuild,
  PALETTES,
  formatStacks,
  formatStacksCompact,
  getBlockDef,
  resolveBlockWithPalette,
} from '../engine';
import { BlockIsoIcon } from './BlockIsoIcon';

interface UtilityPanelProps {
  build: GeneratedBuild;
  paletteId: string;
  onChangePalette: (id: string) => void;
  currentPhase: BuildPhase;
  checkedMaterials: Record<string, boolean>;
  onToggleMaterial: (blockId: string) => void;
  onResetChecklist: () => void;
  onCheckAll: (blockIds: string[]) => void;
}

type MatFilterGroup = 'all' | 'structure' | 'roof' | 'decor';

export const UtilityPanel: React.FC<UtilityPanelProps> = ({
  build,
  paletteId,
  onChangePalette,
  currentPhase,
  checkedMaterials,
  onToggleMaterial,
  onResetChecklist,
  onCheckAll,
}) => {
  const [tab, setTab] = useState<'materials' | 'palette' | 'estimator'>('materials');
  const [scope, setScope] = useState<'all' | 'step'>('all');
  const [groupFilter, setGroupFilter] = useState<MatFilterGroup>('all');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const dynamicMaterials = useMemo(() => {
    const counts = new Map<string, number>();
    for (const blk of build.blocks) {
      if (scope === 'step' && blk.phase !== currentPhase) continue;
      const rid = resolveBlockWithPalette(blk, paletteId);
      counts.set(rid, (counts.get(rid) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([blockId, count]) => ({
        blockId,
        count,
        def: getBlockDef(blockId),
      }))
      .sort((a, b) => b.count - a.count);
  }, [build, paletteId, scope, currentPhase]);

  const filteredMaterials = useMemo(() => {
    const q = query.trim().toLowerCase();
    return dynamicMaterials.filter((m) => {
      if (groupFilter === 'structure' && !['Wood', 'Stone'].includes(m.def.category)) return false;
      if (groupFilter === 'roof' && !['Roofing', 'Glass'].includes(m.def.category)) return false;
      if (
        groupFilter === 'decor' &&
        !['Decor', 'Functional', 'Nature', 'Redstone', 'Fluid'].includes(m.def.category)
      ) {
        return false;
      }
      if (q && !m.def.name.toLowerCase().includes(q) && !m.def.category.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [dynamicMaterials, groupFilter, query]);

  const checkedCount = dynamicMaterials.filter((m) => checkedMaterials[m.blockId]).length;
  const progressPct = dynamicMaterials.length
    ? Math.round((checkedCount / dynamicMaterials.length) * 100)
    : 0;

  const handleCopyList = () => {
    const header = `${build.meta.name} (${build.width}x${build.height}x${build.depth} - ${build.totalBlocks} blocks)`;
    const lines = dynamicMaterials.map(
      (m) =>
        `- [${checkedMaterials[m.blockId] ? 'x' : ' '}] ${m.def.name}: ${m.count} (${formatStacks(
          m.count,
          m.def.stackSize,
        )})`,
    );
    navigator.clipboard?.writeText([header, ...lines].join('\n'));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const estimate = useMemo(() => {
    const total = build.totalBlocks;
    const gatherMins = Math.max(4, Math.round(total / 26));
    const buildMins = Math.max(5, Math.round(total / 22));
    const toolSet = new Set<string>();
    for (const m of dynamicMaterials) {
      if (m.def.tool !== 'Hand') toolSet.add(m.def.tool);
    }
    return {
      gatherMins,
      buildMins,
      totalMins: gatherMins + buildMins,
      tools: Array.from(toolSet),
    };
  }, [build.totalBlocks, dynamicMaterials]);

  return (
    <aside className="flex h-full w-full flex-col bg-[#09090B] border-l border-white/[0.08]">
      {/* Pure Monochrome Segmented Tab Rail */}
      <div className="grid grid-cols-3 border-b border-white/[0.08] bg-[#050505] p-1.5 gap-1">
        {(
          [
            ['materials', 'Materials', <Layers key="l" className="w-3.5 h-3.5" />],
            ['palette', 'Palettes', <Palette key="p" className="w-3.5 h-3.5" />],
            ['estimator', 'Survival', <Clock key="c" className="w-3.5 h-3.5" />],
          ] as const
        ).map(([id, label, icon]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-[#FAFAFA] text-[#050505] font-semibold'
                  : 'text-[#71717A] hover:text-[#FAFAFA]'
              }`}
            >
              {icon}
              {label}
            </button>
          );
        })}
      </div>

      {/* === MATERIALS CALCULATOR & CHECKLIST === */}
      {tab === 'materials' && (
        <div className="flex flex-1 flex-col min-h-0">
          <div className="p-3.5 border-b border-white/[0.07] space-y-3 bg-[#09090B]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex rounded-full bg-[#050505] p-0.5 border border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                    scope === 'all'
                      ? 'bg-white/[0.12] text-[#FAFAFA]'
                      : 'text-[#71717A] hover:text-[#D4D4D8]'
                  }`}
                >
                  Full Build
                </button>
                <button
                  type="button"
                  onClick={() => setScope('step')}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                    scope === 'step'
                      ? 'bg-[#E5A95E]/20 text-[#E5A95E]'
                      : 'text-[#71717A] hover:text-[#D4D4D8]'
                  }`}
                >
                  Step {currentPhase}
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleCopyList}
                  title="Copy survival checklist"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full border border-white/[0.09] bg-white/[0.03] hover:border-white/25 text-[11px] text-[#D4D4D8] hover:text-white transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <ClipboardCheck className="w-3 h-3 text-[#E5A95E]" />
                      <span className="text-[#E5A95E]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onCheckAll(dynamicMaterials.map((m) => m.blockId))}
                  title="Check all gathered"
                  className="p-1.5 rounded-full hover:bg-white/[0.07] text-[#71717A] hover:text-white transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onResetChecklist}
                  title="Reset checklist"
                  className="p-1.5 rounded-full hover:bg-white/[0.07] text-[#71717A] hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Gathering progress bar */}
            <div>
              <div className="flex justify-between text-[11px] mb-1.5">
                <span className="text-[#71717A]">Gathered checklist</span>
                <span className="font-mono-cad text-[#FAFAFA]">
                  {checkedCount}/{dynamicMaterials.length} · {progressPct}%
                </span>
              </div>
              <div className="h-1 rounded-full bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full bg-[#FAFAFA] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Minimal category filters */}
            <div className="flex gap-1">
              {(
                [
                  ['all', 'All'],
                  ['structure', 'Structure'],
                  ['roof', 'Roof'],
                  ['decor', 'Decor'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setGroupFilter(id)}
                  className={`flex-1 rounded-md py-1 text-[10px] font-medium border transition-colors cursor-pointer ${
                    groupFilter === id
                      ? 'border-white/25 bg-white/[0.1] text-[#FAFAFA]'
                      : 'border-white/[0.06] bg-transparent text-[#71717A] hover:text-[#D4D4D8]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#52525B]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter blocks..."
                className="w-full rounded-lg bg-[#050505] border border-white/[0.09] pl-8 pr-3 py-1.5 text-xs text-[#FAFAFA] placeholder-[#52525B] focus:outline-none focus:border-white/30"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
            {filteredMaterials.map(({ blockId, count, def }) => {
              const checked = Boolean(checkedMaterials[blockId]);
              return (
                <button
                  key={blockId}
                  type="button"
                  onClick={() => onToggleMaterial(blockId)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                    checked
                      ? 'bg-white/[0.02] border-white/[0.04] text-[#52525B]'
                      : 'bg-[#0F0F12] border-white/[0.07] hover:bg-[#16161B] hover:border-white/15 text-[#FAFAFA]'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      checked
                        ? 'bg-[#FAFAFA] border-[#FAFAFA] text-[#050505]'
                        : 'border-white/20 bg-transparent'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>

                  <BlockIsoIcon def={def} size={24} className={checked ? 'opacity-40' : ''} />

                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-xs font-medium truncate ${
                        checked ? 'line-through opacity-60' : ''
                      }`}
                    >
                      {def.name}
                    </div>
                    <div className="text-[10px] text-[#71717A] font-mono-cad">
                      {formatStacks(count, def.stackSize)}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono-cad text-xs font-medium text-[#FAFAFA]">
                      {count}×
                    </div>
                    <div className="font-mono-cad text-[10px] text-[#E5A95E]">
                      {formatStacksCompact(count, def.stackSize)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* === BLOCK PALETTE SWAPPER === */}
      {tab === 'palette' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
          <p className="text-xs text-[#71717A] leading-relaxed">
            Preview this structure in different biome block palettes. All stair directions and material counts recalculate automatically.
          </p>
          {PALETTES.map((pal) => {
            const active = pal.id === paletteId;
            return (
              <button
                key={pal.id}
                type="button"
                onClick={() => onChangePalette(pal.id)}
                className={`w-full rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#FAFAFA] bg-white/[0.06]'
                    : 'border-white/[0.07] bg-[#0F0F12] hover:bg-[#16161B] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-display text-xs font-semibold text-[#FAFAFA]">
                    {pal.name}
                  </span>
                  {active && (
                    <span className="rounded-full bg-[#FAFAFA] px-2 py-0.5 text-[9.5px] font-semibold text-[#050505]">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#71717A] mb-2.5">{pal.subtitle}</p>
                <div className="flex gap-1.5">
                  {pal.swatches.map((hex, i) => (
                    <span
                      key={i}
                      className="h-4 flex-1 rounded border border-white/10"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* === TIME & TOOL ESTIMATOR === */}
      {tab === 'estimator' && (
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
          <div className="framer-surface rounded-xl p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FAFAFA] mb-3">
              <Clock className="w-3.5 h-3.5 text-[#E5A95E]" />
              Estimated Survival Time
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-[#050505] p-2.5 border border-white/[0.07]">
                <div className="font-mono-cad text-base font-semibold text-[#FAFAFA]">
                  {estimate.gatherMins}m
                </div>
                <div className="text-[10px] text-[#71717A]">Gather</div>
              </div>
              <div className="rounded-lg bg-[#050505] p-2.5 border border-white/[0.07]">
                <div className="font-mono-cad text-base font-semibold text-[#E5A95E]">
                  {estimate.buildMins}m
                </div>
                <div className="text-[10px] text-[#71717A]">Build</div>
              </div>
              <div className="rounded-lg bg-[#050505] p-2.5 border border-white/[0.07]">
                <div className="font-mono-cad text-base font-semibold text-[#FAFAFA]">
                  {estimate.totalMins}m
                </div>
                <div className="text-[10px] text-[#71717A]">Total</div>
              </div>
            </div>
          </div>

          <div className="framer-surface rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FAFAFA]">
              <Wrench className="w-3.5 h-3.5 text-[#A1A1AA]" />
              Recommended Tools & Enchants
            </div>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">{build.meta.toolTip}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {estimate.tools.map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-white/[0.05] border border-white/[0.09] px-2.5 py-0.5 text-[11px] font-medium text-[#E4E4E7]"
                >
                  {t}
                </span>
              ))}
              <span className="rounded-full bg-white/[0.08] border border-white/15 px-2.5 py-0.5 text-[11px] font-medium text-[#FAFAFA]">
                Scaffolding
              </span>
            </div>
          </div>

          <div className="framer-surface rounded-xl p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#FAFAFA]">
              <Hammer className="w-3.5 h-3.5 text-[#A1A1AA]" />
              Site Preparation
            </div>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">{build.meta.placementTip}</p>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#050505] p-3.5 space-y-1.5 text-xs">
            <div className="flex items-center gap-1.5 text-[#FAFAFA] font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-[#E5A95E]" />
              Blueprint Telemetry
            </div>
            <div className="flex justify-between">
              <span className="text-[#71717A]">Dimensions</span>
              <span className="font-mono-cad text-[#FAFAFA]">
                {build.width}×{build.height}×{build.depth}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#71717A]">Total Blocks</span>
              <span className="font-mono-cad text-[#FAFAFA]">
                {build.totalBlocks.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#71717A]">Distinct Blocks</span>
              <span className="font-mono-cad text-[#FAFAFA]">{dynamicMaterials.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#71717A]">Matrix Hash</span>
              <span className="font-mono-cad text-[#E5A95E]">#{build.signature}</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
