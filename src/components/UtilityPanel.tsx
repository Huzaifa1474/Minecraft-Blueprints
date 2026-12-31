import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
import { SPRING_PANEL, SPRING_PILL } from './motionPrimitives';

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
    <aside className="flex h-full w-full flex-col bg-[#FFF8EA] border-l border-[#D9CEB8] text-[#4B2D36] overflow-hidden">
      {/* Warm Alabaster Segmented Tab Rail with Shared-Layout Pill */}
      <div className="grid grid-cols-3 border-b border-[#D9CEB8] bg-[#F8F3E7] p-1.5 gap-1 shrink-0">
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
              className={`relative flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'text-[#FFF8EA]'
                  : 'text-[#806B6D] hover:text-[#4B2D36] hover:bg-[#F1E8D5]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="utilityTabPill"
                  transition={SPRING_PILL}
                  className="absolute inset-0 rounded-md bg-[#513817] shadow-sm"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {icon}
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* === TAB PANELS WITH SMOOTH ANIMATEPRESENCE === */}
      <AnimatePresence mode="wait" initial={false}>
        {tab === 'materials' && (
          <motion.div
            key="tab-materials"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-1 flex-col min-h-0"
          >
            <div className="p-3.5 border-b border-[#D9CEB8] space-y-3 bg-[#FFF8EA]">
              <div className="flex items-center justify-between gap-2">
                {/* Scope Switcher with Shared-Layout Pill */}
                <div className="flex rounded-md bg-[#F8F3E7] p-0.5 border border-[#D9CEB8]">
                  {(
                    [
                      { id: 'all' as const, label: 'Full Build' },
                      { id: 'step' as const, label: `Step ${currentPhase}` },
                    ] as const
                  ).map((item) => {
                    const active = scope === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setScope(item.id)}
                        className={`relative px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'text-[#FFF8EA]'
                            : 'text-[#806B6D] hover:text-[#4B2D36]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="utilityScopePill"
                            transition={SPRING_PILL}
                            className={`absolute inset-0 rounded ${
                              item.id === 'step' ? 'bg-[#B54827]' : 'bg-[#513817]'
                            }`}
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={handleCopyList}
                    title="Copy survival checklist"
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#D9CEB8] bg-[#F8F3E7] hover:border-[#B54827] text-[11px] font-semibold text-[#4B2D36] hover:text-[#B54827] transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <ClipboardCheck className="w-3 h-3 text-[#2D6A4F]" />
                        <span className="text-[#2D6A4F]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => onCheckAll(dynamicMaterials.map((m) => m.blockId))}
                    title="Check all gathered"
                    className="p-1.5 rounded-md hover:bg-[#F1E8D5] text-[#806B6D] hover:text-[#4B2D36] transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={onResetChecklist}
                    title="Reset checklist"
                    className="p-1.5 rounded-md hover:bg-[#F1E8D5] text-[#806B6D] hover:text-[#4B2D36] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </motion.button>
                </div>
              </div>

              {/* Spring-animated Gathering progress bar */}
              <div>
                <div className="flex justify-between text-[11px] mb-1.5">
                  <span className="text-[#806B6D] font-medium">Gathered checklist</span>
                  <span className="font-mono font-mono-cad tabular-nums font-semibold text-[#4B2D36]">
                    {checkedCount}/{dynamicMaterials.length} · {progressPct}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#F1E8D5] border border-[#D9CEB8]/70 overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${progressPct}%` }}
                    transition={SPRING_PANEL}
                    className="h-full bg-[#B54827]"
                  />
                </div>
              </div>

              {/* Category filter chips with Shared-Layout Pill */}
              <div className="flex gap-1">
                {(
                  [
                    ['all', 'All'],
                    ['structure', 'Structure'],
                    ['roof', 'Roof'],
                    ['decor', 'Decor'],
                  ] as const
                ).map(([id, label]) => {
                  const active = groupFilter === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setGroupFilter(id)}
                      className={`relative flex-1 rounded-md py-1 text-[10px] font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#B54827] text-white'
                          : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#806B6D] hover:text-[#4B2D36] hover:bg-[#F1E8D5]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="utilityGroupPill"
                          transition={SPRING_PILL}
                          className="absolute inset-0 rounded-[5px] bg-[#B54827]"
                        />
                      )}
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Search input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#806B6D]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter blocks..."
                  className="w-full rounded-md bg-[#F8F3E7] border border-[#D9CEB8] pl-8 pr-3 py-1.5 text-xs text-[#4B2D36] placeholder-[#806B6D] focus:outline-none focus:border-[#B54827]"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 bg-[#F8F3E7]/50">
              {filteredMaterials.map(({ blockId, count, def }) => {
                const checked = Boolean(checkedMaterials[blockId]);
                return (
                  <motion.button
                    key={blockId}
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    onClick={() => onToggleMaterial(blockId)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                      checked
                        ? 'bg-[#F1E8D5]/70 border-[#D9CEB8]/70 text-[#806B6D]'
                        : 'bg-[#FFF8EA] border-[#D9CEB8] hover:border-[#B54827]/70 hover:bg-[#FFFDF6] text-[#4B2D36]'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                        checked
                          ? 'bg-[#B54827] border-[#B54827] text-white'
                          : 'border-[#B8AA92] bg-[#F8F3E7]'
                      }`}
                    >
                      <AnimatePresence initial={false}>
                        {checked && (
                          <motion.span
                            key="chk"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            transition={SPRING_PILL}
                            className="flex items-center justify-center"
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>

                    <BlockIsoIcon def={def} size={24} className={checked ? 'opacity-45' : ''} />

                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-xs font-semibold truncate ${
                          checked ? 'line-through text-[#806B6D]' : 'text-[#4B2D36]'
                        }`}
                      >
                        {def.name}
                      </div>
                      <div className="text-[10px] text-[#806B6D] font-mono font-mono-cad tabular-nums">
                        {formatStacks(count, def.stackSize)}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono font-mono-cad tabular-nums text-xs font-semibold text-[#4B2D36]">
                        {count}×
                      </div>
                      <div className="font-mono font-mono-cad tabular-nums text-[10px] font-semibold text-[#B54827]">
                        {formatStacksCompact(count, def.stackSize)}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* === BLOCK PALETTE SWAPPER === */}
        {tab === 'palette' && (
          <motion.div
            key="tab-palette"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[#F8F3E7]/50"
          >
            <p className="text-xs text-[#806B6D] leading-relaxed">
              Preview this structure in different biome block palettes. All stair directions and material counts recalculate automatically.
            </p>
            {PALETTES.map((pal) => {
              const active = pal.id === paletteId;
              return (
                <motion.button
                  key={pal.id}
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() => onChangePalette(pal.id)}
                  className={`w-full rounded-xl border p-3 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#B54827] bg-[#FFF8EA] shadow-[0_6px_18px_-12px_rgba(181,72,39,0.45)]'
                      : 'border-[#D9CEB8] bg-[#FFF8EA] hover:border-[#B54827]/60 hover:bg-[#FFFDF6]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-display text-xs font-semibold text-[#4B2D36]">
                      {pal.name}
                    </span>
                    {active && (
                      <span className="rounded-md bg-[#B54827] px-2 py-0.5 text-[9.5px] font-semibold text-white">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#806B6D] mb-2.5">{pal.subtitle}</p>
                  <div className="flex gap-1.5">
                    {pal.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="h-4 flex-1 rounded border border-[#4B2D36]/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </motion.button>
              );
            })}
          </motion.div>
        )}

        {/* === TIME & TOOL ESTIMATOR === */}
        {tab === 'estimator' && (
          <motion.div
            key="tab-estimator"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-[#F8F3E7]/50"
          >
            <div className="rounded-xl border border-[#D9CEB8] bg-[#FFF8EA] p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4B2D36] mb-3">
                <Clock className="w-3.5 h-3.5 text-[#B54827]" />
                Estimated Survival Time
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-[#F8F3E7] p-2.5 border border-[#D9CEB8]">
                  <div className="font-mono font-mono-cad tabular-nums text-base font-semibold text-[#4B2D36]">
                    {estimate.gatherMins}m
                  </div>
                  <div className="text-[10px] text-[#806B6D]">Gather</div>
                </div>
                <div className="rounded-lg bg-[#F8F3E7] p-2.5 border border-[#D9CEB8]">
                  <div className="font-mono font-mono-cad tabular-nums text-base font-semibold text-[#B54827]">
                    {estimate.buildMins}m
                  </div>
                  <div className="text-[10px] text-[#806B6D]">Build</div>
                </div>
                <div className="rounded-lg bg-[#F8F3E7] p-2.5 border border-[#D9CEB8]">
                  <div className="font-mono font-mono-cad tabular-nums text-base font-semibold text-[#513817]">
                    {estimate.totalMins}m
                  </div>
                  <div className="text-[10px] text-[#806B6D]">Total</div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[#D9CEB8] bg-[#FFF8EA] p-3.5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4B2D36]">
                <Wrench className="w-3.5 h-3.5 text-[#513817]" />
                Recommended Tools & Enchants
              </div>
              <p className="text-xs text-[#806B6D] leading-relaxed">{build.meta.toolTip}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {estimate.tools.map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-[#F1E8D5] border border-[#D9CEB8] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B2D36]"
                  >
                    {t}
                  </span>
                ))}
                <span className="rounded-md bg-[#513817] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFF8EA]">
                  Scaffolding
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-[#D9CEB8] bg-[#FFF8EA] p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4B2D36]">
                <Hammer className="w-3.5 h-3.5 text-[#513817]" />
                Site Preparation
              </div>
              <p className="text-xs text-[#806B6D] leading-relaxed">{build.meta.placementTip}</p>
            </div>

            <div className="rounded-xl border border-[#D9CEB8] bg-[#F1E8D5] p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 text-[#4B2D36] font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#B54827]" />
                Blueprint Telemetry
              </div>
              <div className="flex justify-between">
                <span className="text-[#806B6D]">Dimensions</span>
                <span className="font-mono font-mono-cad tabular-nums font-semibold text-[#4B2D36]">
                  {build.width}×{build.height}×{build.depth}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#806B6D]">Total Blocks</span>
                <span className="font-mono font-mono-cad tabular-nums font-semibold text-[#4B2D36]">
                  {build.totalBlocks.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#806B6D]">Distinct Blocks</span>
                <span className="font-mono font-mono-cad tabular-nums font-semibold text-[#4B2D36]">
                  {dynamicMaterials.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#806B6D]">Matrix Hash</span>
                <span className="font-mono font-mono-cad tabular-nums font-semibold text-[#B54827]">
                  #{build.signature}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
};
