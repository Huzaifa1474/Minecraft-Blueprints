import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Grid,
  Layers,
  Minus,
  Mountain,
  Pause,
  Play,
  Plus,
  RotateCw,
  Scan,
  Sparkles,
  SquareSplitHorizontal,
  X,
} from 'lucide-react';
import {
  BlueprintMeta,
  BuildPhase,
  ENVIRONMENT_PRESETS,
  ENV_GROUPS,
  EnvGroup,
  PHASE_META,
  VoxelBlock,
  generateBlueprint,
  getBlockDef,
  getEnvironmentPreset,
  getOrientationTip,
  pickAutoEnvironment,
  resolveBlockWithPalette,
} from '../engine';
import { CameraPreset, Viewport3D } from './Viewport3D';
import { LayerGrid2D } from './LayerGrid2D';
import { UtilityPanel } from './UtilityPanel';
import { BlockIsoIcon } from './BlockIsoIcon';
import { SPRING_PANEL, SPRING_PILL } from './motionPrimitives';

interface Props {
  meta: BlueprintMeta;
  initialEnvId?: string;
  onBack: () => void;
  onNavigateBuild: (dir: -1 | 1) => void;
  bookmarked: boolean;
  onToggleBookmark: () => void;
}

export const BuilderWorkspace: React.FC<Props> = ({
  meta,
  initialEnvId = 'auto',
  onBack,
  onNavigateBuild,
  bookmarked,
  onToggleBookmark,
}) => {
  const build = useMemo(() => generateBlueprint(meta), [meta]);
  const storageKey = `cb3d:checked:${meta.id}`;

  const [paletteId, setPaletteId] = useState(meta.defaultPaletteId || 'original');
  const [currentPhase, setCurrentPhase] = useState<BuildPhase>(6);
  const [stepOnly, setStepOnly] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const [layerEnabled, setLayerEnabled] = useState(false);
  const [maxLayer, setMaxLayer] = useState(build.height - 1);
  const [isolateLayer, setIsolateLayer] = useState(false);

  const [split2D, setSplit2D] = useState(false);
  const [xray, setXray] = useState(false);
  const [ghostPreview, setGhostPreview] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [envChoice, setEnvChoice] = useState<string>(initialEnvId);
  const [showEnvPicker, setShowEnvPicker] = useState(false);
  const [activeEnvGroup, setActiveEnvGroup] = useState<EnvGroup>('Mountains');
  const [cameraPreset, setCameraPreset] = useState<{ mode: CameraPreset; seq: number }>({
    mode: 'iso',
    seq: 0,
  });

  const resolvedEnvId = useMemo(() => {
    if (envChoice === 'none') return 'none';
    if (envChoice === 'auto') {
      return pickAutoEnvironment(meta.biome, meta.category, meta.style);
    }
    return envChoice;
  }, [envChoice, meta.biome, meta.category, meta.style]);

  const activeEnvPreset = useMemo(
    () => (resolvedEnvId === 'none' ? undefined : getEnvironmentPreset(resolvedEnvId)),
    [resolvedEnvId],
  );
  const [resetSignal, setResetSignal] = useState(0);

  const [selectedBlock, setSelectedBlock] = useState<VoxelBlock | null>(null);
  const [hoveredBlock, setHoveredBlock] = useState<VoxelBlock | null>(null);

  const [checkedMaterials, setCheckedMaterials] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    setPaletteId(meta.defaultPaletteId || 'original');
    setEnvChoice(initialEnvId);
    setCurrentPhase(6);
    setStepOnly(false);
    setIsPlaying(false);
    setLayerEnabled(false);
    setIsolateLayer(false);
    setMaxLayer(build.height - 1);
    setCameraPreset({ mode: 'iso', seq: 0 });
    setSelectedBlock(null);
    setHoveredBlock(null);
    try {
      const raw = localStorage.getItem(`cb3d:checked:${meta.id}`);
      setCheckedMaterials(raw ? JSON.parse(raw) : {});
    } catch {
      setCheckedMaterials({});
    }
  }, [meta.id, meta.defaultPaletteId, build.height, initialEnvId]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checkedMaterials));
    } catch {
      // ignore quota errors
    }
  }, [checkedMaterials, storageKey]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentPhase((prev) => {
        if (prev >= 6) {
          setIsPlaying(false);
          return 6;
        }
        return (prev + 1) as BuildPhase;
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const handleTogglePlay = () => {
    if (!isPlaying && currentPhase === 6) {
      setCurrentPhase(1);
    }
    setIsPlaying((p) => !p);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT') return;
      if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => {
          if (!p && currentPhase === 6) setCurrentPhase(1);
          return !p;
        });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentPhase((p) => Math.min(6, p + 1) as BuildPhase);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setCurrentPhase((p) => Math.max(1, p - 1) as BuildPhase);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setLayerEnabled(true);
        setMaxLayer((y) => Math.min(build.height - 1, y + 1));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setLayerEnabled(true);
        setMaxLayer((y) => Math.max(0, y - 1));
      } else if (e.key.toLowerCase() === 'x') {
        setXray((v) => !v);
      } else if (e.key === '2') {
        setSplit2D((v) => !v);
      } else if (e.key.toLowerCase() === 'g') {
        setGhostPreview((v) => !v);
      } else if (e.key.toLowerCase() === 'r') {
        setAutoRotate((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [build.height, currentPhase]);

  const currentStepMats = useMemo(() => {
    const counts = new Map<string, number>();
    let total = 0;
    for (const blk of build.blocks) {
      if (blk.phase !== currentPhase) continue;
      const rid = resolveBlockWithPalette(blk, paletteId);
      counts.set(rid, (counts.get(rid) || 0) + 1);
      total++;
    }
    return {
      total,
      top: Array.from(counts.entries())
        .map(([blockId, count]) => ({ blockId, count, def: getBlockDef(blockId) }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 4),
    };
  }, [build, currentPhase, paletteId]);

  const inspectedBlock = hoveredBlock || selectedBlock;
  const inspectedResolvedId = inspectedBlock
    ? resolveBlockWithPalette(inspectedBlock, paletteId)
    : null;
  const inspectedDef = inspectedResolvedId ? getBlockDef(inspectedResolvedId) : null;

  const toggleMaterial = (blockId: string) => {
    setCheckedMaterials((prev) => ({ ...prev, [blockId]: !prev[blockId] }));
  };

  const handleCheckAll = (ids: string[]) => {
    setCheckedMaterials((prev) => {
      const next = { ...prev };
      for (const id of ids) next[id] = true;
      return next;
    });
  };

  const handleResetChecklist = () => setCheckedMaterials({});

  const stepLayer = (delta: number) => {
    setLayerEnabled(true);
    setMaxLayer((y) => Math.max(0, Math.min(build.height - 1, y + delta)));
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F8F3E7] text-[#4B2D36]">
      {/* === TERRACOTTA JOINERY ATELIER STUDIO HEADER === */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#D9CEB8] bg-[#FFF8EA] px-3 sm:px-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={onBack}
            className="flex shrink-0 items-center gap-1.5 rounded-md border border-[#D9CEB8] bg-[#F8F3E7] px-3 py-1.5 text-xs font-semibold text-[#4B2D36] hover:border-[#B54827] hover:text-[#B54827] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Index</span>
          </motion.button>

          {/* Prev / Next Switcher */}
          <div className="hidden md:flex items-center rounded-md border border-[#D9CEB8] bg-[#F8F3E7] p-0.5 shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => onNavigateBuild(-1)}
              title="Previous blueprint"
              className="p-1 text-[#806B6D] hover:text-[#4B2D36] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </motion.button>
            <span className="px-2 font-mono font-mono-cad tabular-nums text-[11px] font-semibold text-[#B54827]">
              #{String(meta.index).padStart(3, '0')}
            </span>
            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => onNavigateBuild(1)}
              title="Next blueprint"
              className="p-1 text-[#806B6D] hover:text-[#4B2D36] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </motion.button>
          </div>

          <div className="min-w-0 pl-1">
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-sm sm:text-[16px] font-semibold truncate text-[#4B2D36]">
                {meta.name}
              </h1>
              <span className="hidden lg:inline-block font-mono font-mono-cad tabular-nums text-[11px] text-[#806B6D]">
                {build.width}×{build.height}×{build.depth} · {build.totalBlocks.toLocaleString()} blk
              </span>
            </div>
            <p className="text-[11px] text-[#806B6D] truncate hidden sm:block">
              {meta.style} · {meta.biome} · {meta.difficulty}
            </p>
          </div>
        </div>

        {/* Atelier Studio Mode Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowEnvPicker((v) => !v)}
            title="Choose from 32 surrounding 3D world environments (grass, mountains, forests, water, caves)"
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              showEnvPicker
                ? 'border-[#B54827] bg-[#B54827] text-white'
                : resolvedEnvId !== 'none'
                ? 'border-[#513817] bg-[#513817] text-[#FFF8EA] hover:bg-[#3F2B11]'
                : 'border-[#D9CEB8] bg-[#F1E8D5] text-[#4B2D36] hover:border-[#B54827]'
            }`}
          >
            <Mountain className="w-3.5 h-3.5" />
            <span className="hidden lg:inline max-w-[130px] truncate">
              {activeEnvPreset ? activeEnvPreset.name : 'CAD Only'}
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => setSplit2D((v) => !v)}
            title="Toggle side-by-side 2D Layer Plan (Shortcut: 2)"
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              split2D
                ? 'bg-[#B54827] text-white border-[#B54827] shadow-[0_2px_0_#7E2F17]'
                : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] hover:border-[#B54827] hover:bg-[#F1E8D5]'
            }`}
          >
            <SquareSplitHorizontal className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">2D Plan</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => setXray((v) => !v)}
            title="Toggle X-Ray Cutaway (Shortcut: X)"
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              xray
                ? 'bg-[#513817] text-[#FFF8EA] border-[#513817]'
                : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] hover:border-[#513817] hover:bg-[#F1E8D5]'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">X-Ray</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => setGhostPreview((v) => !v)}
            title="Toggle Ghost Block Preview (Shortcut: G)"
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              ghostPreview
                ? 'border-[#B54827]/60 bg-[#B54827]/12 text-[#B54827]'
                : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#806B6D] hover:text-[#4B2D36]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Ghost</span>
          </motion.button>

          <div className="h-4 w-[1px] bg-[#D9CEB8] mx-0.5 hidden sm:block" />

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setAutoRotate((v) => !v)}
            title="Auto-rotate turntable (Shortcut: R)"
            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
              autoRotate
                ? 'bg-[#513817] text-[#FFF8EA] border-[#513817]'
                : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] hover:border-[#513817]'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setShowGrid((v) => !v)}
            title="Toggle CAD grid & compass"
            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
              showGrid
                ? 'border-[#513817]/40 bg-[#F1E8D5] text-[#4B2D36]'
                : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#806B6D] hover:text-[#4B2D36]'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              setCameraPreset({ mode: 'iso', seq: Date.now() });
              setResetSignal((n) => n + 1);
            }}
            title="Reset camera angle"
            className="p-1.5 rounded-md border border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] hover:border-[#B54827] hover:text-[#B54827] transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={onToggleBookmark}
            title={bookmarked ? 'Remove bookmark' : 'Save blueprint'}
            className={`p-1.5 rounded-md border transition-colors cursor-pointer ${
              bookmarked
                ? 'bg-[#B54827] border-[#B54827] text-white'
                : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] hover:border-[#B54827]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={bookmarked ? 'currentColor' : 'none'} />
          </motion.button>
        </div>
      </header>

      {/* === STUDIO WORKSPACE === */}
      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        <div className="flex flex-1 flex-col min-w-0 min-h-0">
          <div className="relative flex flex-1 min-h-[280px] p-2 sm:p-2.5 gap-2.5 bg-[#F8F3E7]">
            {/* Dark CAD Blueprint 3D Viewport Bay framed inside Warm Alabaster */}
            <div className="relative flex-1 min-w-0 bg-[#111923] rounded-xl border border-[#D9CEB8] overflow-hidden shadow-[0_14px_34px_-18px_rgba(75,45,54,0.28)]">
              <Viewport3D
                build={build}
                paletteId={paletteId}
                currentPhase={currentPhase}
                stepOnly={stepOnly}
                layerEnabled={layerEnabled}
                maxLayer={maxLayer}
                isolateLayer={isolateLayer}
                xray={xray}
                ghostPreview={ghostPreview}
                autoRotate={autoRotate}
                showGrid={showGrid}
                environmentId={resolvedEnvId}
                cameraPreset={cameraPreset}
                resetSignal={resetSignal}
                selectedBlock={selectedBlock}
                onSelectBlock={setSelectedBlock}
                onHoverBlock={setHoveredBlock}
              />

              {/* Floating Dark Blueprint-Slate Step Telemetry Card with AnimatePresence */}
              <div className="pointer-events-none absolute top-3.5 left-3.5 max-w-[330px] rounded-xl bg-[#101822]/88 backdrop-blur-md border border-white/15 px-3.5 py-3 text-[#F8F3E7] shadow-xl overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentPhase}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-mono-cad tabular-nums text-[10px] font-semibold tracking-wider text-[#E76B42]">
                        Step 0{currentPhase}/06
                      </span>
                      <span className="font-display font-semibold text-[#FFF8EA]">
                        {PHASE_META[currentPhase].title}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#C8D1DC] mt-1 leading-snug">
                      {PHASE_META[currentPhase].description}{' '}
                      <span className="font-mono font-mono-cad tabular-nums text-[#F2B355]">
                        ({currentStepMats.total} blocks)
                      </span>
                    </p>
                    {currentStepMats.top.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {currentStepMats.top.map(({ blockId, count, def }) => (
                          <span
                            key={blockId}
                            className="inline-flex items-center gap-1 rounded-md bg-white/[0.07] border border-white/12 px-2 py-0.5 text-[10px] text-[#F8F3E7]"
                          >
                            <BlockIsoIcon def={def} size={13} />
                            <span className="font-mono font-mono-cad tabular-nums text-[#F2B355]">
                              {count}×
                            </span>
                            <span className="truncate max-w-[82px]">{def.name}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Floating Dark Blueprint-Slate Camera Preset Pill with Shared-Layout Vermilion Pill */}
              <div className="hidden sm:flex items-center gap-0.5 absolute top-3.5 right-3.5 rounded-lg bg-[#101822]/88 backdrop-blur-md border border-white/15 p-1 shadow-lg">
                {(
                  [
                    ['iso', 'Iso'],
                    ['front', 'Front'],
                    ['side', 'Side'],
                    ['top', 'Top'],
                  ] as const
                ).map(([mode, label]) => {
                  const active = cameraPreset.mode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setCameraPreset({ mode, seq: Date.now() })}
                      className={`relative px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'text-white font-semibold'
                          : 'text-[#C8D1DC] hover:text-white hover:bg-white/[0.08]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="studioCamPill"
                          transition={SPRING_PILL}
                          className="absolute inset-0 rounded-md bg-[#E76B42] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Floating 32-Environment Studio Selector Drawer with Spring Popover */}
              <AnimatePresence>
                {showEnvPicker && (
                  <motion.div
                    key="env-picker-drawer"
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.96 }}
                    transition={SPRING_PANEL}
                    className="absolute top-14 right-3.5 z-20 w-[336px] max-h-[76%] flex flex-col rounded-xl bg-[#101822]/94 backdrop-blur-md border border-white/18 text-[#F8F3E7] shadow-2xl overflow-hidden origin-top-right"
                  >
                    <div className="flex items-center justify-between px-4 py-3 border-b border-white/12">
                      <div>
                        <h3 className="font-display text-xs font-semibold text-[#FFF8EA]">
                          3D World Environment (32)
                        </h3>
                        <p className="text-[10px] text-[#9FB0C4] mt-0.5">
                          Wrap surrounding terrain around the build
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowEnvPicker(false)}
                        className="p-1 text-[#9FB0C4] hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Quick Auto / Off toggle */}
                    <div className="grid grid-cols-2 gap-1.5 p-2.5 border-b border-white/10">
                      <button
                        type="button"
                        onClick={() => setEnvChoice('auto')}
                        className={`rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                          envChoice === 'auto'
                            ? 'bg-[#E76B42] text-white border-[#E76B42]'
                            : 'border-white/12 bg-white/[0.05] text-[#C8D1DC] hover:text-white'
                        }`}
                      >
                        Auto Biome
                      </button>
                      <button
                        type="button"
                        onClick={() => setEnvChoice('none')}
                        className={`rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                          envChoice === 'none'
                            ? 'bg-[#E76B42] text-white border-[#E76B42]'
                            : 'border-white/12 bg-white/[0.05] text-[#C8D1DC] hover:text-white'
                        }`}
                      >
                        CAD Grid Only
                      </button>
                    </div>

                    {/* Group tabs */}
                    <div className="flex gap-1 overflow-x-auto no-scrollbar px-2.5 py-2 border-b border-white/10">
                      {ENV_GROUPS.map((grp) => (
                        <button
                          key={grp}
                          type="button"
                          onClick={() => setActiveEnvGroup(grp)}
                          className={`shrink-0 rounded-md px-2.5 py-1 text-[10px] font-medium transition-colors cursor-pointer ${
                            activeEnvGroup === grp
                              ? 'bg-white/18 text-[#FFF8EA]'
                              : 'text-[#9FB0C4] hover:text-[#F8F3E7]'
                          }`}
                        >
                          {grp}
                        </button>
                      ))}
                    </div>

                    {/* Preset list */}
                    <div className="flex-1 overflow-y-auto p-2 space-y-1">
                      {ENVIRONMENT_PRESETS.filter((e) => e.group === activeEnvGroup).map((env) => {
                        const isSelected = resolvedEnvId === env.id;
                        return (
                          <button
                            key={env.id}
                            type="button"
                            onClick={() => setEnvChoice(env.id)}
                            className={`w-full flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#E76B42] bg-[#E76B42]/18 text-[#FFF8EA]'
                                : 'border-white/[0.08] bg-white/[0.03] text-[#D7E0EA] hover:bg-white/[0.08]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-medium truncate">{env.name}</div>
                              <div className="text-[10px] text-[#9FB0C4] truncate">
                                {env.subtitle}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {env.swatches.map((hex, idx) => (
                                <span
                                  key={idx}
                                  className="h-2.5 w-2.5 rounded-full border border-white/20"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Exact Block & Orientation Inspector with Spring Popover */}
              <AnimatePresence>
                {inspectedBlock && inspectedDef && (
                  <motion.div
                    key="block-inspector-popover"
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={SPRING_PANEL}
                    className="absolute bottom-3.5 left-3.5 right-3.5 sm:right-auto sm:w-[360px] rounded-xl bg-[#101822]/92 backdrop-blur-md border border-white/18 p-3.5 text-[#F8F3E7] shadow-2xl origin-bottom-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.08] border border-white/15">
                          <BlockIsoIcon def={inspectedDef} size={28} />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-display text-xs font-semibold text-[#FFF8EA] truncate">
                            {inspectedDef.name}
                          </h4>
                          <div className="font-mono font-mono-cad tabular-nums text-[10px] text-[#9FB0C4] mt-0.5">
                            XYZ ({inspectedBlock.x}, {inspectedBlock.y}, {inspectedBlock.z}) · Step{' '}
                            {inspectedBlock.phase}
                          </div>
                        </div>
                      </div>
                      {selectedBlock && (
                        <button
                          type="button"
                          onClick={() => setSelectedBlock(null)}
                          className="text-[#9FB0C4] hover:text-white p-0.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="mt-2.5 rounded-lg bg-[#E76B42]/16 border border-[#E76B42]/40 px-3 py-2 text-[11px] text-[#F2B355] font-medium">
                      {getOrientationTip(inspectedBlock)}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!inspectedBlock && (
                <div className="pointer-events-none hidden sm:flex items-center gap-2.5 absolute bottom-3.5 left-3.5 rounded-lg bg-[#101822]/86 backdrop-blur-md border border-white/14 px-3.5 py-1.5 text-[10px] text-[#B8C5D4]">
                  <span>Drag orbit · Scroll zoom · Click block to inspect</span>
                  <span className="text-white/20">|</span>
                  <span className="font-mono font-mono-cad text-[#F2B355]">Space</span>
                  <span>Play</span>
                  <span className="font-mono font-mono-cad text-[#F2B355]">←/→</span>
                  <span>Step</span>
                  <span className="font-mono font-mono-cad text-[#F2B355]">↑/↓</span>
                  <span>Layer</span>
                </div>
              )}
            </div>

            {/* Smooth AnimatePresence Width + Opacity 2D Plan Split Pane */}
            <AnimatePresence initial={false}>
              {split2D && (
                <motion.div
                  key="split-2d-pane"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 376, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={SPRING_PANEL}
                  className="shrink-0 hidden md:block rounded-xl border border-[#D9CEB8] overflow-hidden shadow-[0_12px_28px_-18px_rgba(75,45,54,0.2)]"
                >
                  <div className="w-[376px] h-full">
                    <LayerGrid2D
                      build={build}
                      paletteId={paletteId}
                      layerY={maxLayer}
                      currentPhase={currentPhase}
                      selectedBlock={selectedBlock}
                      onSelectBlock={setSelectedBlock}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* === BOTTOM ATELIER 6-PHASE TIMELINE & Y-LAYER SCRUBBER === */}
          <div className="shrink-0 border-t border-[#D9CEB8] bg-[#FFF8EA] px-3 sm:px-4 py-2.5 space-y-2">
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={handleTogglePlay}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#B54827] text-white hover:bg-[#9C3B1E] shadow-[0_2px_0_#7E2F17] transition-colors cursor-pointer"
                title={isPlaying ? 'Pause step guide (Space)' : 'Play step-by-step build (Space)'}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5 fill-current" />
                )}
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentPhase((p) => Math.max(1, p - 1) as BuildPhase);
                }}
                disabled={currentPhase === 1}
                className="flex h-9 w-7 shrink-0 items-center justify-center rounded-md border border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] disabled:opacity-35 hover:border-[#B54827] hover:text-[#B54827] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </motion.button>

              <div className="flex flex-1 gap-1.5 overflow-x-auto no-scrollbar">
                {build.steps.map((step) => {
                  const active = step.phase === currentPhase;
                  const done = step.phase < currentPhase;
                  return (
                    <button
                      key={step.phase}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setCurrentPhase(step.phase);
                      }}
                      className={`relative shrink-0 flex-1 min-w-[92px] rounded-lg border px-2.5 py-1.5 text-left overflow-hidden transition-colors cursor-pointer ${
                        active
                          ? 'border-[#B54827] text-white'
                          : done
                          ? 'border-[#513817]/30 bg-[#F1E8D5] text-[#4B2D36] hover:border-[#513817]'
                          : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#806B6D] hover:text-[#4B2D36] hover:border-[#B54827]/50'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="studioPhasePill"
                          transition={SPRING_PILL}
                          className="absolute inset-0 rounded-[7px] bg-[#B54827] shadow-[0_2px_0_#7E2F17]"
                        />
                      )}
                      <div className="relative z-10 flex items-center justify-between gap-1 text-[9.5px] leading-tight">
                        <span className="flex items-center gap-1 font-mono font-mono-cad tabular-nums">
                          {done ? (
                            <Check className="w-2.5 h-2.5 text-[#513817] shrink-0 stroke-[2.75]" />
                          ) : (
                            <span
                              className={
                                active ? 'text-[#F8F3E7] font-semibold' : 'text-[#806B6D]'
                              }
                            >
                              0{step.phase}
                            </span>
                          )}
                        </span>
                        <span
                          className={`font-mono font-mono-cad tabular-nums ${
                            active ? 'text-white/90' : 'text-[#806B6D]'
                          }`}
                        >
                          {step.blockCount}
                        </span>
                      </div>
                      <div
                        className={`relative z-10 text-[10.5px] font-semibold leading-tight truncate mt-0.5 ${
                          active ? 'text-white' : 'text-[#4B2D36]'
                        }`}
                      >
                        {PHASE_META[step.phase].short}
                      </div>
                    </button>
                  );
                })}
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentPhase((p) => Math.min(6, p + 1) as BuildPhase);
                }}
                disabled={currentPhase === 6}
                className="flex h-9 w-7 shrink-0 items-center justify-center rounded-md border border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] disabled:opacity-35 hover:border-[#B54827] hover:text-[#B54827] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setStepOnly((v) => !v)}
                className={`hidden sm:flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                  stepOnly
                    ? 'bg-[#513817] text-[#FFF8EA] border-[#513817]'
                    : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] hover:border-[#513817]'
                }`}
                title="Isolate only blocks placed in the current step"
              >
                <Eye className="w-3.5 h-3.5" />
                Step Only
              </motion.button>
            </div>

            {/* Precision Y-Layer Scrubber */}
            <div className="flex flex-wrap items-center gap-2.5 rounded-lg bg-[#F8F3E7] border border-[#D9CEB8] px-3 py-1.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  const next = !layerEnabled;
                  setLayerEnabled(next);
                  if (next && !split2D) setSplit2D(true);
                }}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  layerEnabled
                    ? 'bg-[#B54827] text-white'
                    : 'bg-[#F1E8D5] text-[#4B2D36] hover:bg-[#E7DAC2]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Y-Layer Cut
              </motion.button>

              <div className="flex items-center gap-1">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => stepLayer(-1)}
                  disabled={maxLayer <= 0}
                  title="Down one block layer (↓)"
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-[#D9CEB8] bg-[#FFF8EA] text-[#4B2D36] disabled:opacity-35 hover:border-[#B54827] hover:text-[#B54827] cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => stepLayer(1)}
                  disabled={maxLayer >= build.height - 1}
                  title="Up one block layer (↑)"
                  className="flex h-6 w-6 items-center justify-center rounded-md border border-[#D9CEB8] bg-[#FFF8EA] text-[#4B2D36] disabled:opacity-35 hover:border-[#B54827] hover:text-[#B54827] cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </motion.button>
              </div>

              <div className="flex flex-1 min-w-[150px] items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, build.height - 1)}
                  value={maxLayer}
                  onChange={(e) => {
                    setLayerEnabled(true);
                    setMaxLayer(Number(e.target.value));
                  }}
                  style={{ accentColor: '#B54827' }}
                  className="studio-slider flex-1 accent-[#B54827]"
                  aria-label="Layer height slider"
                />
                <span className="font-mono font-mono-cad tabular-nums text-[11px] font-semibold tracking-wider text-[#B54827] shrink-0 min-w-[92px] text-right">
                  Layer {maxLayer + 1} / {build.height}
                </span>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                disabled={!layerEnabled}
                onClick={() => setIsolateLayer((v) => !v)}
                className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold transition-colors disabled:opacity-35 cursor-pointer ${
                  isolateLayer && layerEnabled
                    ? 'bg-[#513817] text-[#FFF8EA] border-[#513817]'
                    : 'border-[#D9CEB8] bg-[#FFF8EA] text-[#4B2D36] hover:border-[#513817]'
                }`}
              >
                Single Layer
              </motion.button>
            </div>
          </div>
        </div>

        {/* Right-Hand Terracotta Joinery Atelier Spec Sheet */}
        <div className="w-full lg:w-[324px] xl:w-[356px] shrink-0 h-[340px] lg:h-auto">
          <UtilityPanel
            build={build}
            paletteId={paletteId}
            onChangePalette={setPaletteId}
            currentPhase={currentPhase}
            checkedMaterials={checkedMaterials}
            onToggleMaterial={toggleMaterial}
            onResetChecklist={handleResetChecklist}
            onCheckAll={handleCheckAll}
          />
        </div>
      </div>
    </div>
  );
};
