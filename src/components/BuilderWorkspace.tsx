import React, { useEffect, useMemo, useState } from 'react';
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
    <div className="flex h-screen flex-col overflow-hidden bg-[#050505] text-[#FAFAFA]">
      {/* === MONOCHROME STUDIO HEADER === */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#09090B] px-3 sm:px-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#D4D4D8] hover:border-white/25 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Archive</span>
          </button>

          {/* Prev / Next Switcher */}
          <div className="hidden md:flex items-center rounded-full border border-white/[0.08] bg-[#050505] p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateBuild(-1)}
              title="Previous blueprint"
              className="p-1 text-[#71717A] hover:text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 font-mono-cad text-[11px] text-[#E5A95E]">
              #{String(meta.index).padStart(3, '0')}
            </span>
            <button
              type="button"
              onClick={() => onNavigateBuild(1)}
              title="Next blueprint"
              className="p-1 text-[#71717A] hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="min-w-0 pl-1">
            <div className="flex items-center gap-2.5">
              <h1 className="font-display text-sm sm:text-[15px] font-semibold truncate text-[#FAFAFA]">
                {meta.name}
              </h1>
              <span className="hidden lg:inline-block font-mono-cad text-[11px] text-[#71717A]">
                {build.width}×{build.height}×{build.depth} · {build.totalBlocks.toLocaleString()} blk
              </span>
            </div>
            <p className="text-[11px] text-[#71717A] truncate hidden sm:block">
              {meta.style} / {meta.biome} / {meta.difficulty}
            </p>
          </div>
        </div>

        {/* Minimal Monochrome Mode Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowEnvPicker((v) => !v)}
            title="Choose from 32 surrounding 3D world environments (grass, mountains, forests, water, caves)"
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              showEnvPicker || resolvedEnvId !== 'none'
                ? 'border-[#E5A95E]/60 bg-[#E5A95E]/15 text-[#F3CA92]'
                : 'border-white/[0.09] bg-white/[0.03] text-[#A1A1AA] hover:text-white hover:border-white/20'
            }`}
          >
            <Mountain className="w-3.5 h-3.5" />
            <span className="hidden lg:inline max-w-[125px] truncate">
              {activeEnvPreset ? activeEnvPreset.name : 'CAD Only'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSplit2D((v) => !v)}
            title="Toggle side-by-side 2D Layer Plan (Shortcut: 2)"
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              split2D
                ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                : 'border-white/[0.09] bg-white/[0.03] text-[#A1A1AA] hover:text-white hover:border-white/20'
            }`}
          >
            <SquareSplitHorizontal className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">2D Plan</span>
          </button>

          <button
            type="button"
            onClick={() => setXray((v) => !v)}
            title="Toggle X-Ray Cutaway (Shortcut: X)"
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              xray
                ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                : 'border-white/[0.09] bg-white/[0.03] text-[#A1A1AA] hover:text-white hover:border-white/20'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">X-Ray</span>
          </button>

          <button
            type="button"
            onClick={() => setGhostPreview((v) => !v)}
            title="Toggle Ghost Block Preview (Shortcut: G)"
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              ghostPreview
                ? 'border-[#E5A95E]/60 bg-[#E5A95E]/15 text-[#F3CA92]'
                : 'border-white/[0.09] bg-white/[0.03] text-[#A1A1AA] hover:text-white hover:border-white/20'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Ghost</span>
          </button>

          <div className="h-4 w-[1px] bg-white/10 mx-0.5 hidden sm:block" />

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            title="Auto-rotate turntable (Shortcut: R)"
            className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
              autoRotate
                ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                : 'border-white/[0.09] bg-white/[0.03] text-[#A1A1AA] hover:text-white'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            title="Toggle CAD grid & compass"
            className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
              showGrid
                ? 'border-white/20 bg-white/[0.08] text-[#FAFAFA]'
                : 'border-white/[0.07] bg-transparent text-[#52525B]'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setCameraPreset({ mode: 'iso', seq: Date.now() });
              setResetSignal((n) => n + 1);
            }}
            title="Reset camera angle"
            className="p-1.5 rounded-full border border-white/[0.09] bg-white/[0.03] text-[#A1A1AA] hover:text-white hover:border-white/20 transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleBookmark}
            title={bookmarked ? 'Remove bookmark' : 'Save blueprint'}
            className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
              bookmarked
                ? 'bg-[#FAFAFA] border-[#FAFAFA] text-[#050505]'
                : 'border-white/[0.09] bg-white/[0.03] text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
        </div>
      </header>

      {/* === STUDIO WORKSPACE === */}
      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        <div className="flex flex-1 flex-col min-w-0 min-h-0">
          <div className="relative flex flex-1 min-h-[280px]">
            {/* Matte Obsidian Three.js 3D Stage */}
            <div className="relative flex-1 min-w-0 bg-[#070709]">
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

              {/* Floating Frosted Step Telemetry Card */}
              <div className="pointer-events-none absolute top-4 left-4 max-w-[320px] framer-hud rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono-cad text-[10px] font-medium text-[#E5A95E]">
                    0{currentPhase}/06
                  </span>
                  <span className="font-display font-semibold text-[#FAFAFA]">
                    {PHASE_META[currentPhase].title}
                  </span>
                </div>
                <p className="text-[11px] text-[#A1A1AA] mt-1 leading-snug">
                  {PHASE_META[currentPhase].description}{' '}
                  <span className="font-mono-cad text-[#FAFAFA]">
                    ({currentStepMats.total} blocks)
                  </span>
                </p>
                {currentStepMats.top.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {currentStepMats.top.map(({ blockId, count, def }) => (
                      <span
                        key={blockId}
                        className="inline-flex items-center gap-1 rounded-full bg-white/[0.05] border border-white/[0.08] px-2 py-0.5 text-[10px] text-[#E4E4E7]"
                      >
                        <BlockIsoIcon def={def} size={13} />
                        <span className="font-mono-cad text-[#E5A95E]">{count}×</span>
                        <span className="truncate max-w-[82px]">{def.name}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Floating Camera Preset Pill */}
              <div className="hidden sm:flex items-center gap-0.5 absolute top-4 right-4 framer-hud rounded-full p-1">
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
                      className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FAFAFA] text-[#050505] font-semibold'
                          : 'text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Floating 32-Environment Studio Selector Drawer */}
              {showEnvPicker && (
                <div className="absolute top-16 right-4 z-20 w-[336px] max-h-[76%] flex flex-col framer-hud rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08]">
                    <div>
                      <h3 className="font-display text-xs font-semibold text-[#FAFAFA]">
                        3D World Environment (32)
                      </h3>
                      <p className="text-[10px] text-[#71717A] mt-0.5">
                        Wrap surrounding terrain around the build
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowEnvPicker(false)}
                      className="p-1 text-[#71717A] hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Quick Auto / Off toggle */}
                  <div className="grid grid-cols-2 gap-1.5 p-2.5 border-b border-white/[0.07]">
                    <button
                      type="button"
                      onClick={() => setEnvChoice('auto')}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                        envChoice === 'auto'
                          ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                          : 'border-white/[0.08] bg-white/[0.03] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      Auto Biome
                    </button>
                    <button
                      type="button"
                      onClick={() => setEnvChoice('none')}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                        envChoice === 'none'
                          ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                          : 'border-white/[0.08] bg-white/[0.03] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      CAD Grid Only
                    </button>
                  </div>

                  {/* Group tabs */}
                  <div className="flex gap-1 overflow-x-auto no-scrollbar px-2.5 py-2 border-b border-white/[0.07]">
                    {ENV_GROUPS.map((grp) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setActiveEnvGroup(grp)}
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors cursor-pointer ${
                          activeEnvGroup === grp
                            ? 'bg-white/[0.15] text-[#FAFAFA]'
                            : 'text-[#71717A] hover:text-[#D4D4D8]'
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
                          className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'border-[#E5A95E]/70 bg-[#E5A95E]/12 text-[#FAFAFA]'
                              : 'border-white/[0.06] bg-white/[0.02] text-[#D4D4D8] hover:bg-white/[0.06]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-medium truncate">{env.name}</div>
                            <div className="text-[10px] text-[#71717A] truncate">{env.subtitle}</div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {env.swatches.map((hex, idx) => (
                              <span
                                key={idx}
                                className="h-2.5 w-2.5 rounded-full border border-white/15"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Exact Block & Orientation Inspector */}
              {inspectedBlock && inspectedDef && (
                <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-[360px] framer-hud rounded-2xl border-white/20 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] border border-white/[0.09]">
                        <BlockIsoIcon def={inspectedDef} size={28} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-display text-xs font-semibold text-[#FAFAFA] truncate">
                          {inspectedDef.name}
                        </h4>
                        <div className="font-mono-cad text-[10px] text-[#71717A] mt-0.5">
                          XYZ ({inspectedBlock.x}, {inspectedBlock.y}, {inspectedBlock.z}) · Step{' '}
                          {inspectedBlock.phase}
                        </div>
                      </div>
                    </div>
                    {selectedBlock && (
                      <button
                        type="button"
                        onClick={() => setSelectedBlock(null)}
                        className="text-[#71717A] hover:text-white p-0.5 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="mt-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] px-3 py-2 text-[11px] text-[#E5A95E] font-medium">
                    {getOrientationTip(inspectedBlock)}
                  </div>
                </div>
              )}

              {!inspectedBlock && (
                <div className="pointer-events-none hidden sm:flex items-center gap-2.5 absolute bottom-4 left-4 framer-hud rounded-full px-3.5 py-1.5 text-[10px] text-[#71717A]">
                  <span>Drag orbit · Scroll zoom · Click block to inspect</span>
                  <span className="text-white/15">|</span>
                  <span className="font-mono-cad text-[#D4D4D8]">Space</span>
                  <span>Play</span>
                  <span className="font-mono-cad text-[#D4D4D8]">←/→</span>
                  <span>Step</span>
                  <span className="font-mono-cad text-[#D4D4D8]">↑/↓</span>
                  <span>Layer</span>
                </div>
              )}
            </div>

            {split2D && (
              <div className="w-[340px] xl:w-[400px] shrink-0 hidden md:block">
                <LayerGrid2D
                  build={build}
                  paletteId={paletteId}
                  layerY={maxLayer}
                  currentPhase={currentPhase}
                  selectedBlock={selectedBlock}
                  onSelectBlock={setSelectedBlock}
                />
              </div>
            )}
          </div>

          {/* === BOTTOM MONOCHROME TIMELINE & Y-LAYER SCRUBBER === */}
          <div className="shrink-0 border-t border-white/[0.08] bg-[#09090B] px-3 sm:px-4 py-2.5 space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAFAFA] text-[#050505] hover:bg-[#E4E4E7] transition-colors cursor-pointer"
                title={isPlaying ? 'Pause step guide (Space)' : 'Play step-by-step build (Space)'}
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5 fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentPhase((p) => Math.max(1, p - 1) as BuildPhase);
                }}
                disabled={currentPhase === 1}
                className="flex h-9 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0F0F12] text-[#A1A1AA] disabled:opacity-30 hover:text-white hover:border-white/20 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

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
                      className={`relative shrink-0 flex-1 min-w-[92px] rounded-xl border px-2.5 py-1.5 text-left overflow-hidden transition-all cursor-pointer ${
                        active
                          ? 'border-[#FAFAFA]/40 bg-white/[0.09] text-[#FAFAFA]'
                          : done
                          ? 'border-white/[0.07] bg-[#0F0F12] text-[#A1A1AA] hover:border-white/20'
                          : 'border-white/[0.05] bg-[#050505] text-[#52525B] hover:text-[#A1A1AA]'
                      }`}
                    >
                      {active && (
                        <span className="absolute inset-x-0 top-0 h-[2px] bg-[#E5A95E]" />
                      )}
                      <div className="flex items-center justify-between gap-1 text-[9.5px] leading-tight">
                        <span className="flex items-center gap-1 font-mono-cad">
                          {done ? (
                            <Check className="w-2.5 h-2.5 text-[#E5A95E] shrink-0" />
                          ) : (
                            <span className={active ? 'text-[#E5A95E]' : 'text-[#52525B]'}>
                              0{step.phase}
                            </span>
                          )}
                        </span>
                        <span className="font-mono-cad opacity-75">{step.blockCount}</span>
                      </div>
                      <div
                        className={`text-[10.5px] font-semibold leading-tight truncate mt-0.5 ${
                          active ? 'text-[#FAFAFA]' : ''
                        }`}
                      >
                        {PHASE_META[step.phase].short}
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentPhase((p) => Math.min(6, p + 1) as BuildPhase);
                }}
                disabled={currentPhase === 6}
                className="flex h-9 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0F0F12] text-[#A1A1AA] disabled:opacity-30 hover:text-white hover:border-white/20 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setStepOnly((v) => !v)}
                className={`hidden sm:flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-medium transition-colors cursor-pointer ${
                  stepOnly
                    ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                    : 'border-white/[0.09] bg-white/[0.03] text-[#A1A1AA] hover:text-white'
                }`}
                title="Isolate only blocks placed in the current step"
              >
                <Eye className="w-3.5 h-3.5" />
                Step Only
              </button>
            </div>

            {/* Precision Y-Layer Scrubber */}
            <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-[#050505] border border-white/[0.07] px-3 py-1.5">
              <button
                type="button"
                onClick={() => {
                  const next = !layerEnabled;
                  setLayerEnabled(next);
                  if (next && !split2D) setSplit2D(true);
                }}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  layerEnabled
                    ? 'bg-[#FAFAFA] text-[#050505] font-semibold'
                    : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                Y-Layer Cut
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => stepLayer(-1)}
                  disabled={maxLayer <= 0}
                  title="Down one block layer (↓)"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.03] text-[#D4D4D8] disabled:opacity-30 hover:border-white/25 cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => stepLayer(1)}
                  disabled={maxLayer >= build.height - 1}
                  title="Up one block layer (↑)"
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.03] text-[#D4D4D8] disabled:opacity-30 hover:border-white/25 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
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
                  className="studio-slider flex-1"
                  aria-label="Layer height slider"
                />
                <span className="font-mono-cad text-xs text-[#E5A95E] shrink-0 min-w-[74px] text-right">
                  Layer {maxLayer + 1}/{build.height}
                </span>
              </div>

              <button
                type="button"
                disabled={!layerEnabled}
                onClick={() => setIsolateLayer((v) => !v)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors disabled:opacity-30 cursor-pointer ${
                  isolateLayer && layerEnabled
                    ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                    : 'border-white/[0.09] text-[#A1A1AA] hover:text-white'
                }`}
              >
                Single Layer
              </button>
            </div>
          </div>
        </div>

        {/* Right-Hand Survival Utility Panel */}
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
