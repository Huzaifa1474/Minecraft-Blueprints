import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Box,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Globe2,
  LayoutGrid,
  Move3d,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ALL_BLUEPRINTS,
  BlueprintMeta,
  BuildSize,
  CATEGORIES,
  CategoryId,
  Difficulty,
  ENVIRONMENT_PRESETS,
  FILTER_BIOMES,
  FILTER_DIFFICULTIES,
  FILTER_SIZES,
  FILTER_STYLES,
  generateBlueprint,
  getBlockDef,
} from '../engine';
import { IsometricThumbnail } from './IsometricThumbnail';
import { HeroStage3D } from './HeroStage3D';

interface GalleryViewProps {
  onSelectBuild: (meta: BlueprintMeta, initialEnvId?: string) => void;
  bookmarks: Record<string, boolean>;
  onToggleBookmark: (id: string) => void;
}

const HERO_DIORAMAS = [
  { id: 'exp-waterfall_grotto_mansion-01', label: '01  Waterfall Cliff', env: 'waterfall_gorge' },
  { id: 'modern-01', label: '02  Grand Estate', env: 'royal_gardens' },
  { id: 'exp-treehouse_canopy-01', label: '03  Canopy Treehouse', env: 'oak_woodland' },
  { id: 'exp-japanese_ryokan_onsen-01', label: '04  Onsen Ryokan', env: 'sakura_grove' },
  { id: 'exp-floating_sky_island-01', label: '05  Sky Island', env: 'sky_islands' },
];

const FEATURED_WORLD_IDS = [
  'alpine_peaks',
  'waterfall_gorge',
  'sakura_grove',
  'royal_gardens',
  'coral_lagoon',
  'sky_islands',
  'lush_cavern',
  'frozen_glacier',
];

function handleSpotlightMove(e: React.MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  onSelectBuild,
  bookmarks,
  onToggleBookmark,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [search, setSearch] = useState('');
  const [styleFilter, setStyleFilter] = useState('All');
  const [biomeFilter, setBiomeFilter] = useState('All');
  const [sizeFilter, setSizeFilter] = useState<BuildSize | 'All'>('All');
  const [diffFilter, setDiffFilter] = useState<Difficulty | 'All'>('All');
  const [activeLens, setActiveLens] = useState<'style' | 'biome' | 'size'>('style');
  const [showFilters, setShowFilters] = useState(false);
  const [onlySaved, setOnlySaved] = useState(false);
  const [sortMode, setSortMode] = useState<'featured' | 'index'>('featured');
  const [density, setDensity] = useState<3 | 4>(3);
  const [heroIdx, setHeroIdx] = useState(0);
  const [visibleLimit, setVisibleLimit] = useState(36);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const archiveSectionRef = useRef<HTMLElement | null>(null);
  const collectionsSectionRef = useRef<HTMLElement | null>(null);
  const worldsSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const metricsMap = useMemo(() => {
    const map = new Map<
      string,
      { w: number; h: number; d: number; total: number; swatches: string[] }
    >();
    for (const bp of ALL_BLUEPRINTS) {
      const built = generateBlueprint(bp);
      const swatches = built.materials
        .filter((m) => m.blockId !== 'grass_block' && m.blockId !== 'dirt' && m.blockId !== 'water')
        .slice(0, 3)
        .map((m) => getBlockDef(m.blockId).color);
      map.set(bp.id, {
        w: built.width,
        h: built.height,
        d: built.depth,
        total: built.totalBlocks,
        swatches: swatches.length > 0 ? swatches : ['#FAFAFA', '#52525B'],
      });
    }
    return map;
  }, []);

  const byId = useMemo(() => {
    const map = new Map<string, BlueprintMeta>();
    for (const bp of ALL_BLUEPRINTS) map.set(bp.id, bp);
    return map;
  }, []);

  const heroDioramas = useMemo(
    () =>
      HERO_DIORAMAS.map((item) => ({
        ...item,
        meta: byId.get(item.id) || ALL_BLUEPRINTS[0],
      })),
    [byId],
  );

  const activeHero = heroDioramas[heroIdx] || heroDioramas[0];
  const activeHeroMetrics = metricsMap.get(activeHero.meta.id)!;

  const bentoSamples = useMemo(
    () => ({
      mansion: byId.get('modern-01') || ALL_BLUEPRINTS[0],
      cave: byId.get('underground-01') || ALL_BLUEPRINTS[0],
      sky: byId.get('exp-floating_sky_island-01') || ALL_BLUEPRINTS[0],
      ryokan: byId.get('exp-japanese_ryokan_onsen-01') || ALL_BLUEPRINTS[0],
      windmill: byId.get('exp-windmill_farmhouse-01') || ALL_BLUEPRINTS[0],
    }),
    [byId],
  );

  const featuredWorlds = useMemo(
    () =>
      FEATURED_WORLD_IDS.map((id) => ENVIRONMENT_PRESETS.find((e) => e.id === id)).filter(
        (e): e is NonNullable<typeof e> => Boolean(e),
      ),
    [],
  );

  const orderedBlueprints = useMemo(() => {
    if (sortMode === 'index') return ALL_BLUEPRINTS;
    const priorityOrder: CategoryId[] = [
      'modern',
      'underground',
      'cottages',
      'medieval',
      'farms',
      'starter',
      'decor',
    ];
    const buckets = new Map<CategoryId, BlueprintMeta[]>();
    for (const c of priorityOrder) buckets.set(c, []);
    const expList = ALL_BLUEPRINTS.filter((b) => b.index > 150);
    const origList = ALL_BLUEPRINTS.filter((b) => b.index <= 150);
    const combined: BlueprintMeta[] = [];
    const maxPair = Math.max(expList.length, origList.length);
    for (let i = 0; i < maxPair; i++) {
      if (expList[i]) combined.push(expList[i]);
      if (origList[i]) combined.push(origList[i]);
    }
    for (const bp of combined) buckets.get(bp.category)?.push(bp);
    const result: BlueprintMeta[] = [];
    const maxLen = Math.max(...Array.from(buckets.values()).map((arr) => arr.length));
    for (let i = 0; i < maxLen; i++) {
      for (const c of priorityOrder) {
        const item = buckets.get(c)?.[i];
        if (item) result.push(item);
      }
    }
    return result;
  }, [sortMode]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orderedBlueprints.filter((bp) => {
      if (selectedCategory !== 'all' && bp.category !== selectedCategory) return false;
      if (onlySaved && !bookmarks[bp.id]) return false;
      if (styleFilter !== 'All' && bp.style !== styleFilter) return false;
      if (biomeFilter !== 'All' && bp.biome !== biomeFilter) return false;
      if (sizeFilter !== 'All' && bp.size !== sizeFilter) return false;
      if (diffFilter !== 'All' && bp.difficulty !== diffFilter) return false;
      if (q) {
        const hay =
          `${bp.name} ${bp.style} ${bp.biome} ${bp.primaryMaterial} ${bp.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    orderedBlueprints,
    selectedCategory,
    search,
    styleFilter,
    biomeFilter,
    sizeFilter,
    diffFilter,
    onlySaved,
    bookmarks,
  ]);

  const activeFilterCount =
    (styleFilter !== 'All' ? 1 : 0) +
    (biomeFilter !== 'All' ? 1 : 0) +
    (sizeFilter !== 'All' ? 1 : 0) +
    (diffFilter !== 'All' ? 1 : 0);

  const hasFilters =
    selectedCategory !== 'all' ||
    activeFilterCount > 0 ||
    onlySaved ||
    search.trim().length > 0;

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearch('');
    setStyleFilter('All');
    setBiomeFilter('All');
    setSizeFilter('All');
    setDiffFilter('All');
    setOnlySaved(false);
    setVisibleLimit(36);
  };

  const jumpToCollection = (cat: CategoryId | 'all', style = 'All') => {
    setSelectedCategory(cat);
    setStyleFilter(style);
    setBiomeFilter('All');
    setSizeFilter('All');
    setDiffFilter('All');
    setOnlySaved(false);
    setVisibleLimit(36);
    setTimeout(() => {
      archiveSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const scrollCarousel = (dir: number) => {
    carouselRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const savedCount = Object.values(bookmarks).filter(Boolean).length;
  const catCount = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.count ?? 0;

  return (
    <div className="min-h-screen bg-[#050506] text-[#FAFAFA] framer-ambient flex flex-col">
      {/* === FLOATING FRAMER GLASS NAVIGATION === */}
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#050506]/72 backdrop-blur-2xl">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              resetFilters();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAFAFA] text-[#050506] transition-transform duration-200 group-hover:scale-95">
              <Box className="w-4 h-4 stroke-[2.25]" />
            </span>
            <span className="font-display text-[15px] font-semibold tracking-tight text-[#FAFAFA]">
              CraftBlueprint
            </span>
            <span className="font-mono-cad text-[10px] text-[#71717A] border border-white/10 rounded px-1.5 py-0.5 hidden sm:inline">
              3D
            </span>
          </button>

          {/* Centered Floating Pill Nav */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => {
                resetFilters();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                !hasFilters ? 'bg-[#FAFAFA] text-[#050506]' : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              Showcase
            </button>
            <button
              type="button"
              onClick={() =>
                collectionsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
              }
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
            >
              Collections
            </button>
            <button
              type="button"
              onClick={() => worldsSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
            >
              32 Worlds
            </button>
            <button
              type="button"
              onClick={() => archiveSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
            >
              Archive ({ALL_BLUEPRINTS.length})
            </button>
          </nav>

          {/* Right Search + Saved */}
          <div className="flex items-center gap-2.5 flex-1 lg:flex-none justify-end">
            <div className="relative w-full max-w-[240px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#71717A]" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleLimit(48);
                }}
                placeholder={`Search ${ALL_BLUEPRINTS.length} builds...`}
                className="w-full rounded-full bg-white/[0.04] border border-white/[0.09] pl-8 pr-8 py-1.5 text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-none focus:border-white/30 focus:bg-white/[0.07] transition-all"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none hidden sm:inline-flex absolute right-2.5 top-1/2 -translate-y-1/2 font-mono-cad text-[10px] text-[#52525B]">
                  /
                </kbd>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setOnlySaved((v) => !v);
                archiveSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`shrink-0 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                onlySaved
                  ? 'bg-[#FAFAFA] text-[#050506] border-[#FAFAFA]'
                  : 'border-white/[0.09] bg-white/[0.03] text-[#A1A1AA] hover:text-white hover:border-white/20'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={onlySaved ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">Saved</span>
              {savedCount > 0 && (
                <span className="font-mono-cad text-[10px] opacity-80">{savedCount}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ================================================================
            SECTION 1: CINEMATIC FULL-BLEED INTERACTIVE 3D FRAMER HERO
           ================================================================ */}
        {!hasFilters && (
          <>
            <section className="mx-auto max-w-[1380px] px-5 sm:px-8 pt-12 sm:pt-16 pb-12">
              {/* Centered Editorial Headline */}
              <div className="mx-auto max-w-3xl text-center space-y-5">
                <div className="framer-reveal inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.035] px-3.5 py-1 text-xs text-[#D4D4D8]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E5A95E]" />
                  <span>{ALL_BLUEPRINTS.length} unique 3D architectures · 32 living worlds</span>
                </div>

                <h1 className="framer-reveal framer-delay-1 font-display text-4xl sm:text-6xl lg:text-[66px] font-semibold tracking-[-0.045em] leading-[0.98] text-[#FAFAFA]">
                  Build extraordinary worlds, one layer at a time.
                </h1>

                <p className="framer-reveal framer-delay-2 mx-auto max-w-xl text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
                  An interactive 3D Minecraft architecture studio uniting two-tone mansions, waterfall mountain caves, canopy treehouses, and Japanese ryokans inside 32 living voxel worlds.
                </p>

                <div className="framer-reveal framer-delay-3 flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectBuild(activeHero.meta, activeHero.env)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FAFAFA] px-6 py-3 text-xs sm:text-sm font-semibold text-[#050506] hover:bg-[#E4E4E7] transition-all cursor-pointer shadow-[0_0_40px_-8px_rgba(255,255,255,0.45)]"
                  >
                    Open 3D Blueprint Studio
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      archiveSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-6 py-3 text-xs sm:text-sm font-medium text-[#FAFAFA] hover:bg-white/[0.08] transition-colors cursor-pointer"
                  >
                    Browse all {ALL_BLUEPRINTS.length} builds
                  </button>
                </div>
              </div>

              {/* FULL-WIDTH LIVE REAL-TIME INTERACTIVE 3D DIORAMA STAGE */}
              <div className="framer-reveal framer-delay-3 mt-10 sm:mt-12 relative rounded-[26px] border border-white/[0.11] bg-[#08080B] overflow-hidden shadow-[0_40px_100px_-30px_rgba(0,0,0,0.95)]">
                {/* Live Three.js Canvas */}
                <div className="relative h-[400px] sm:h-[500px] w-full">
                  <HeroStage3D meta={activeHero.meta} envOverrideId={activeHero.env} />

                  {/* Subtle bottom gradient scrim so floating switcher dock pops cleanly */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050506]/90 via-[#050506]/35 to-transparent" />

                  {/* Floating Top-Left Live Diorama Telemetry */}
                  <div className="pointer-events-none absolute top-4 left-4 sm:top-5 sm:left-5 framer-hud rounded-2xl px-4 py-2.5 flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.08] text-[#E5A95E]">
                      <Move3d className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-cad text-[10px] text-[#E5A95E]">
                          LIVE 3D · #{String(activeHero.meta.index).padStart(3, '0')}
                        </span>
                        <span className="text-[10px] text-[#71717A] hidden sm:inline">
                          Drag to spin diorama
                        </span>
                      </div>
                      <div className="font-display text-sm font-semibold text-[#FAFAFA]">
                        {activeHero.meta.name}
                      </div>
                    </div>
                  </div>

                  {/* Floating Top-Right Open Studio CTA */}
                  <button
                    type="button"
                    onClick={() => onSelectBuild(activeHero.meta, activeHero.env)}
                    className="absolute top-4 right-4 sm:top-5 sm:right-5 framer-hud rounded-full px-4 py-2 text-xs font-medium text-[#FAFAFA] hover:bg-[#FAFAFA] hover:text-[#050506] transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="hidden sm:inline font-mono-cad text-[10px] opacity-75">
                      {activeHeroMetrics.w}×{activeHeroMetrics.h}×{activeHeroMetrics.d} ·{' '}
                      {activeHeroMetrics.total.toLocaleString()} blk
                    </span>
                    <span className="font-semibold">Inspect</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>

                  {/* Floating Bottom 5-Diorama Live Switcher Dock */}
                  <div className="absolute bottom-4 inset-x-4 sm:bottom-5 sm:inset-x-5 flex items-center justify-center">
                    <div className="framer-hud rounded-full p-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
                      {heroDioramas.map((item, idx) => {
                        const active = idx === heroIdx;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setHeroIdx(idx)}
                            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                              active
                                ? 'bg-[#FAFAFA] text-[#050506] font-semibold shadow'
                                : 'text-[#A1A1AA] hover:text-white hover:bg-white/[0.06]'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="framer-divider mx-auto max-w-[1380px]" />

            {/* ================================================================
                SECTION 2: ASYMMETRIC FRAMER BENTO COLLECTIONS SHOWCASE
               ================================================================ */}
            <section
              ref={collectionsSectionRef}
              className="mx-auto max-w-[1380px] px-5 sm:px-8 py-16 sm:py-20 space-y-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2 max-w-xl">
                  <div className="font-mono-cad text-[11px] text-[#E5A95E]">
                    CURATED ARCHITECTURE
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAFAFA] leading-tight">
                    Signature collections engineered for every biome.
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-[#71717A] max-w-sm">
                  Every collection is generated from dedicated structural rules—never copied templates or simple recolors.
                </p>
              </div>

              {/* True Asymmetric Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Large Bento 1: Two-Tone Luxury Mansions (7 cols) */}
                <button
                  type="button"
                  onClick={() => jumpToCollection('modern', '2-Color Mansion')}
                  onMouseMove={handleSpotlightMove}
                  className="framer-bento framer-card md:col-span-7 group rounded-[22px] overflow-hidden text-left flex flex-col cursor-pointer"
                >
                  <div className="relative h-[260px] sm:h-[300px] w-full bg-[#08080A] border-b border-white/[0.06]">
                    <IsometricThumbnail
                      meta={bentoSamples.mansion}
                      width={720}
                      height={300}
                      interactiveControls={false}
                    />
                    <span className="absolute top-4 left-4 rounded-full bg-black/65 border border-white/15 px-3 py-1 font-mono-cad text-[10px] text-[#FAFAFA] backdrop-blur-md">
                      {catCount('modern')} DESIGNS
                    </span>
                  </div>
                  <div className="p-6 flex items-end justify-between gap-4">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                        Two-Tone Grand Mansions & Villas
                      </h3>
                      <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1.5 max-w-md">
                        Symmetrical 2-floor estates, alpine ski chalets, gothic twin-spire manors, and courtyard haciendas crafted in disciplined 2-color palettes.
                      </p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#FAFAFA] group-hover:bg-[#FAFAFA] group-hover:text-[#050506] transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>

                {/* Tall Bento 2: Sculpted Mountain & Waterfall Caves (5 cols) */}
                <button
                  type="button"
                  onClick={() => jumpToCollection('underground')}
                  onMouseMove={handleSpotlightMove}
                  className="framer-bento framer-card md:col-span-5 group rounded-[22px] overflow-hidden text-left flex flex-col cursor-pointer"
                >
                  <div className="relative h-[260px] sm:h-[300px] w-full bg-[#08080A] border-b border-white/[0.06]">
                    <IsometricThumbnail
                      meta={bentoSamples.cave}
                      width={520}
                      height={300}
                      interactiveControls={false}
                    />
                    <span className="absolute top-4 left-4 rounded-full bg-black/65 border border-white/15 px-3 py-1 font-mono-cad text-[10px] text-[#FAFAFA] backdrop-blur-md">
                      {catCount('underground')} DESIGNS
                    </span>
                  </div>
                  <div className="p-6 flex items-end justify-between gap-4 flex-1">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#FAFAFA]">
                        Cave Houses & Cliff Strongholds
                      </h3>
                      <p className="text-xs sm:text-sm text-[#A1A1AA] mt-1.5">
                        Arched mountain cave homes, curtain-waterfall cliff mansions, ice-spire caverns, and skull-mouth bases.
                      </p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#FAFAFA] group-hover:bg-[#FAFAFA] group-hover:text-[#050506] transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </button>

                {/* Bento Row 2: 3 Equal Showcase Pillars (4 + 4 + 4 cols) */}
                {(
                  [
                    {
                      meta: bentoSamples.sky,
                      cat: 'cottages' as CategoryId,
                      title: 'Treehouses & Sky Islands',
                      desc: 'Organic canopy treehouses, floating rock sanctuaries, wizard observatories, and storybook cottages.',
                      count: catCount('cottages'),
                    },
                    {
                      meta: bentoSamples.ryokan,
                      cat: 'medieval' as CategoryId,
                      title: 'Ryokans, Shrines & Keeps',
                      desc: 'Hot-spring Japanese ryokans, bamboo cliff shrines, Venetian canal houses, and four-turret keeps.',
                      count: catCount('medieval'),
                    },
                    {
                      meta: bentoSamples.windmill,
                      cat: 'farms' as CategoryId,
                      title: 'Windmills, Mills & Farms',
                      desc: 'Giant sail windmills, riverside waterwheel mills, crop towers, barns, and functional villager halls.',
                      count: catCount('farms'),
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => jumpToCollection(item.cat)}
                    onMouseMove={handleSpotlightMove}
                    className="framer-bento framer-card md:col-span-4 group rounded-[22px] overflow-hidden text-left flex flex-col cursor-pointer"
                  >
                    <div className="relative h-[195px] w-full bg-[#08080A] border-b border-white/[0.06]">
                      <IsometricThumbnail
                        meta={item.meta}
                        width={420}
                        height={195}
                        interactiveControls={false}
                      />
                      <span className="absolute top-3.5 left-3.5 rounded-full bg-black/65 border border-white/15 px-2.5 py-0.5 font-mono-cad text-[10px] text-[#D4D4D8] backdrop-blur-md">
                        {item.count} DESIGNS
                      </span>
                    </div>
                    <div className="p-5 flex items-end justify-between gap-3 flex-1">
                      <div>
                        <h3 className="font-display text-base sm:text-lg font-semibold text-[#FAFAFA]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#71717A] mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 shrink-0 text-[#71717A] group-hover:text-white transition-colors" />
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <div className="framer-divider mx-auto max-w-[1380px]" />

            {/* ================================================================
                SECTION 3: 32 LIVING 3D WORLD ENVIRONMENTS STUDIO BAND
               ================================================================ */}
            <section
              ref={worldsSectionRef}
              className="mx-auto max-w-[1380px] px-5 sm:px-8 py-16 sm:py-20 space-y-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 font-mono-cad text-[11px] text-[#E5A95E]">
                    <Globe2 className="w-3.5 h-3.5" />
                    32 SURROUNDING 3D ENVIRONMENTS
                  </div>
                  <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAFAFA] leading-tight">
                    Preview any house inside a living landscape.
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-[#71717A] max-w-sm">
                  Click any terrain below to launch the 3D Studio wrapped directly in that mountain, meadow, forest, lagoon, or cavern world.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {featuredWorlds.map((world) => (
                  <button
                    key={world.id}
                    type="button"
                    onClick={() => onSelectBuild(activeHero.meta, world.id)}
                    onMouseMove={handleSpotlightMove}
                    className="framer-card group rounded-2xl p-5 text-left flex flex-col justify-between gap-5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-cad text-[10px] text-[#71717A] border border-white/[0.08] rounded-full px-2.5 py-0.5">
                        {world.group}
                      </span>
                      <div className="flex items-center gap-1">
                        {world.swatches.map((hex, i) => (
                          <span
                            key={i}
                            className="h-3 w-3 rounded-full border border-white/20"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-display text-sm font-semibold text-[#FAFAFA] group-hover:text-white">
                        {world.name}
                      </h3>
                      <p className="text-xs text-[#71717A] mt-1 leading-relaxed">
                        {world.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-[11px] text-[#A1A1AA] group-hover:text-[#FAFAFA]">
                      <span>Launch in this world</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <div className="framer-divider mx-auto max-w-[1380px]" />
          </>
        )}

        {/* ================================================================
            SECTION 4: FULL 360-BLUEPRINT INTERACTIVE ARCHIVE
           ================================================================ */}
        <section
          ref={archiveSectionRef}
          className="mx-auto max-w-[1380px] px-5 sm:px-8 py-12 sm:py-16 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="font-mono-cad text-[11px] text-[#E5A95E]">
                COMPLETE ARCHIVE
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#FAFAFA] mt-1">
                Explore all {ALL_BLUEPRINTS.length} blueprints
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              {/* View Density Toggle (3-Col Editorial / 4-Col Compact) */}
              <div className="hidden lg:flex items-center rounded-full border border-white/[0.08] bg-[#0C0C0F] p-0.5">
                <button
                  type="button"
                  onClick={() => setDensity(3)}
                  title="Editorial 3-column grid"
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    density === 3 ? 'bg-white/[0.12] text-white' : 'text-[#71717A] hover:text-white'
                  }`}
                >
                  <Columns3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDensity(4)}
                  title="Compact 4-column grid"
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    density === 4 ? 'bg-white/[0.12] text-white' : 'text-[#71717A] hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex rounded-full border border-white/[0.08] bg-[#0C0C0F] p-0.5">
                <button
                  type="button"
                  onClick={() => setSortMode('featured')}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    sortMode === 'featured'
                      ? 'bg-white/[0.12] text-[#FAFAFA]'
                      : 'text-[#71717A] hover:text-[#D4D4D8]'
                  }`}
                >
                  Curated
                </button>
                <button
                  type="button"
                  onClick={() => setSortMode('index')}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    sortMode === 'index'
                      ? 'bg-white/[0.12] text-[#FAFAFA]'
                      : 'text-[#71717A] hover:text-[#D4D4D8]'
                  }`}
                >
                  #001–{ALL_BLUEPRINTS.length}
                </button>
              </div>

              <span className="font-mono-cad text-xs text-[#71717A]">
                {filtered.length}/{ALL_BLUEPRINTS.length}
              </span>
            </div>
          </div>

          {/* Monochrome Category Rail */}
          <div className="flex items-center gap-3">
            <div
              ref={carouselRef}
              className="flex flex-1 items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
            >
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setVisibleLimit(36);
                    }}
                    className={`shrink-0 flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FAFAFA] text-[#050506] border-[#FAFAFA]'
                        : 'bg-[#0C0C0F] text-[#A1A1AA] border-white/[0.08] hover:text-[#FAFAFA] hover:border-white/20'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="font-mono-cad text-[10px] opacity-60">{cat.count}</span>
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Scroll categories left"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.09] bg-[#0C0C0F] text-[#A1A1AA] hover:text-white hover:border-white/25 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Scroll categories right"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.09] bg-[#0C0C0F] text-[#A1A1AA] hover:text-white hover:border-white/25 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Minimal Filter Toolbar */}
          <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-white/[0.07]">
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                showFilters || activeFilterCount > 0
                  ? 'border-white/25 bg-white/[0.09] text-[#FAFAFA]'
                  : 'border-white/[0.08] bg-[#0C0C0F] text-[#A1A1AA] hover:text-[#FAFAFA]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E5A95E] px-1 font-mono-cad text-[10px] font-semibold text-[#050506]">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {(
              [
                '2-Color Mansion',
                'Waterfall Cave',
                'Treehouse',
                'Sky Island',
                'Ryokan Onsen',
                'Alpine Chalet',
                'Windmill',
              ] as const
            ).map((st) => {
              const active = styleFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStyleFilter(active ? 'All' : st)}
                  className={`hidden md:inline-flex rounded-full border px-3 py-1.5 text-xs transition-colors cursor-pointer ${
                    active
                      ? 'border-[#E5A95E]/60 bg-[#E5A95E]/15 text-[#F3CA92]'
                      : 'border-white/[0.07] bg-transparent text-[#71717A] hover:text-[#D4D4D8] hover:border-white/15'
                  }`}
                >
                  {st}
                </button>
              );
            })}

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Clear all
              </button>
            )}
          </div>

          {/* Expandable Monochrome Filter Drawer (Zero Dropdowns) */}
          {showFilters && (
            <div className="framer-surface rounded-2xl p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#050506] p-0.5">
                  {(
                    [
                      ['style', 'Style'],
                      ['biome', 'Biome'],
                      ['size', 'Scale'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveLens(id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        activeLens === id
                          ? 'bg-[#FAFAFA] text-[#050506]'
                          : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] text-[#71717A] mr-1">Difficulty</span>
                  {FILTER_DIFFICULTIES.map((df) => (
                    <button
                      key={df}
                      type="button"
                      onClick={() => setDiffFilter(df)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        diffFilter === df
                          ? 'bg-[#FAFAFA] text-[#050506] border-[#FAFAFA]'
                          : 'border-white/[0.08] bg-[#050506] text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      {df}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeLens === 'style' &&
                  FILTER_STYLES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStyleFilter(st)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        styleFilter === st
                          ? 'bg-[#FAFAFA] text-[#050506] border-[#FAFAFA]'
                          : 'border-white/[0.08] bg-[#050506] text-[#A1A1AA] hover:text-white hover:border-white/20'
                      }`}
                    >
                      {st}
                    </button>
                  ))}

                {activeLens === 'biome' &&
                  FILTER_BIOMES.map((bm) => (
                    <button
                      key={bm}
                      type="button"
                      onClick={() => setBiomeFilter(bm)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        biomeFilter === bm
                          ? 'bg-[#FAFAFA] text-[#050506] border-[#FAFAFA]'
                          : 'border-white/[0.08] bg-[#050506] text-[#A1A1AA] hover:text-white hover:border-white/20'
                      }`}
                    >
                      {bm}
                    </button>
                  ))}

                {activeLens === 'size' &&
                  FILTER_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSizeFilter(sz)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        sizeFilter === sz
                          ? 'bg-[#FAFAFA] text-[#050506] border-[#FAFAFA]'
                          : 'border-white/[0.08] bg-[#050506] text-[#A1A1AA] hover:text-white hover:border-white/20'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* Blueprint Card Grid */}
          {filtered.length === 0 ? (
            <div className="framer-surface rounded-2xl py-20 text-center space-y-3">
              <p className="font-display text-lg font-medium text-[#FAFAFA]">
                No blueprints match those filters
              </p>
              <p className="text-xs text-[#71717A]">
                Clear your search or active filters to return to the full {ALL_BLUEPRINTS.length}
                -build archive.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 rounded-full bg-[#FAFAFA] px-5 py-2 text-xs font-semibold text-[#050506] hover:bg-[#E4E4E7] transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 ${
                  density === 4 ? 'lg:grid-cols-3 xl:grid-cols-4 gap-4' : 'lg:grid-cols-3 gap-5'
                }`}
              >
                {filtered.slice(0, visibleLimit).map((bp) => {
                  const m = metricsMap.get(bp.id)!;
                  const saved = Boolean(bookmarks[bp.id]);
                  return (
                    <article
                      key={bp.id}
                      onMouseMove={handleSpotlightMove}
                      className="framer-card group relative flex flex-col rounded-2xl overflow-hidden"
                    >
                      {/* Matte Obsidian 3D Stage */}
                      <div
                        onClick={() => onSelectBuild(bp)}
                        className="relative aspect-[16/10] w-full bg-[#08080A] overflow-hidden cursor-pointer border-b border-white/[0.06]"
                      >
                        <IsometricThumbnail
                          meta={bp}
                          paletteId="original"
                          width={420}
                          height={262}
                        />

                        <span className="pointer-events-none absolute top-3 left-3 font-mono-cad text-[10px] text-[#71717A] tracking-wider">
                          {String(bp.index).padStart(3, '0')}
                        </span>

                        {/* Smooth slide-up Framer hover bar */}
                        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                          <span className="rounded-full bg-[#FAFAFA] px-3 py-1 text-[10px] font-semibold text-[#050506] shadow">
                            Open 3D Blueprint
                          </span>
                        </div>
                      </div>

                      {/* Bookmark Trigger */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmark(bp.id);
                        }}
                        aria-label={saved ? 'Remove bookmark' : 'Save blueprint'}
                        className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all cursor-pointer ${
                          saved
                            ? 'bg-[#FAFAFA] border-[#FAFAFA] text-[#050506]'
                            : 'bg-black/50 border-white/10 text-[#A1A1AA] opacity-0 group-hover:opacity-100 hover:text-white hover:border-white/25'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
                      </button>

                      {/* Card Details */}
                      <button
                        type="button"
                        onClick={() => onSelectBuild(bp)}
                        className="flex flex-1 flex-col p-4 sm:p-5 text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[11px] font-medium text-[#71717A] truncate">
                            {bp.style} / {bp.biome}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {m.swatches.map((hex, i) => (
                              <span
                                key={i}
                                className="h-2.5 w-2.5 rounded-full border border-white/15"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>

                        <h3 className="font-display text-[15px] font-semibold text-[#FAFAFA] truncate">
                          {bp.name}
                        </h3>

                        <p className="text-xs text-[#71717A] line-clamp-2 mt-1.5 leading-relaxed">
                          {bp.description}
                        </p>

                        <div className="mt-auto pt-4 flex items-center justify-between text-[11px] text-[#71717A] border-t border-white/[0.06]">
                          <div className="flex items-center gap-3 font-mono-cad">
                            <span className="text-[#D4D4D8]">
                              {m.w}×{m.h}×{m.d}
                            </span>
                            <span>{m.total.toLocaleString()} blk</span>
                          </div>
                          <span className="inline-flex items-center gap-1 font-medium text-[#A1A1AA] group-hover:text-[#FAFAFA] transition-colors">
                            {bp.difficulty}
                            <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                          </span>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>

              {filtered.length > visibleLimit && (
                <div className="flex justify-center pt-6">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((n) => n + 36)}
                    className="rounded-full border border-white/15 bg-white/[0.04] px-7 py-2.5 text-xs font-medium text-[#FAFAFA] hover:bg-[#FAFAFA] hover:text-[#050506] transition-all cursor-pointer"
                  >
                    Load more blueprints ({filtered.length - visibleLimit} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      {/* ================================================================
          SECTION 5: STUDIO EDITORIAL FOOTER
         ================================================================ */}
      <footer className="border-t border-white/[0.07] bg-[#040405]">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#FAFAFA] text-[#050506]">
                <Box className="w-3.5 h-3.5 stroke-[2.25]" />
              </span>
              <span className="font-display text-sm font-semibold text-[#FAFAFA]">
                CraftBlueprint 3D
              </span>
            </div>
            <p className="text-xs text-[#71717A] max-w-sm">
              {ALL_BLUEPRINTS.length} procedurally engineered Minecraft architectures, 32 live 3D surrounding environments, and step-by-step survival plans.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#71717A]">
            <button
              type="button"
              onClick={() => jumpToCollection('modern', '2-Color Mansion')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Mansions
            </button>
            <button
              type="button"
              onClick={() => jumpToCollection('underground')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Cave Houses
            </button>
            <button
              type="button"
              onClick={() => jumpToCollection('cottages')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Treehouses & Isles
            </button>
            <button
              type="button"
              onClick={() => jumpToCollection('medieval')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Ryokans & Castles
            </button>
            <a
              href="https://github.com/Huzaifa1474/Minecraft-Blueprints"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#D4D4D8] hover:text-white transition-colors"
            >
              GitHub
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
