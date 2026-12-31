import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Box,
  ChevronLeft,
  ChevronRight,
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
  FILTER_BIOMES,
  FILTER_DIFFICULTIES,
  FILTER_SIZES,
  FILTER_STYLES,
  generateBlueprint,
  getBlockDef,
} from '../engine';
import { IsometricThumbnail } from './IsometricThumbnail';

interface GalleryViewProps {
  onSelectBuild: (meta: BlueprintMeta) => void;
  bookmarks: Record<string, boolean>;
  onToggleBookmark: (id: string) => void;
}

const SPOTLIGHT_ITEMS = [
  { id: 'exp-waterfall_grotto_mansion-01', short: '01  Waterfall Cliff' },
  { id: 'modern-01', short: '02  Grand Estate' },
  { id: 'exp-treehouse_canopy-01', short: '03  Treehouse' },
  { id: 'exp-japanese_ryokan_onsen-01', short: '04  Onsen Ryokan' },
];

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
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [visibleLimit, setVisibleLimit] = useState(36);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const catalogSectionRef = useRef<HTMLElement | null>(null);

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

  const spotlightBuilds = useMemo(
    () =>
      SPOTLIGHT_ITEMS.map((item) => ({
        ...item,
        meta: ALL_BLUEPRINTS.find((b) => b.id === item.id)!,
      })).filter((x) => Boolean(x.meta)),
    [],
  );

  const currentSpotlight = spotlightBuilds[spotlightIdx]?.meta || ALL_BLUEPRINTS[0];
  const spotlightMetrics = metricsMap.get(currentSpotlight.id)!;

  const orderedBlueprints = useMemo(() => {
    if (sortMode === 'index') return ALL_BLUEPRINTS;
    // Lead curated archive with our brand-new 200 YouTube-inspired builds interleaved with original 150!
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
    // Put expansion builds (#151-#350) interleaved cleanly alongside #001-#150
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
    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollCarousel = (dir: number) => {
    carouselRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const savedCount = Object.values(bookmarks).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#050505] text-[#FAFAFA] framer-ambient flex flex-col">
      {/* === MINIMAL FRAMER GLASS NAVIGATION === */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#050505]/75 backdrop-blur-2xl">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Monochrome Brand Wordmark */}
          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAFAFA] text-[#050505] transition-transform group-hover:scale-95">
              <Box className="w-4 h-4 stroke-[2.25]" />
            </span>
            <span className="font-display text-[15px] font-semibold tracking-tight text-[#FAFAFA]">
              CraftBlueprint
            </span>
            <span className="font-mono-cad text-[10px] text-[#71717A] border border-white/10 rounded px-1.5 py-0.5 hidden sm:inline">
              3D
            </span>
          </button>

          {/* Centered Minimal Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.025] p-1">
            {(
              [
                ['Archive', 'all', 'All'],
                ['2-Color Mansions', 'modern', '2-Color Mansion'],
                ['Cave Houses', 'underground', 'Cave House'],
                ['Cottages', 'cottages', 'All'],
                ['Medieval', 'medieval', 'All'],
              ] as [string, CategoryId | 'all', string][]
            ).map(([label, cat, st]) => {
              const isActive =
                selectedCategory === cat && (st === 'All' ? styleFilter === 'All' : styleFilter === st);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => jumpToCollection(cat, st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#FAFAFA] text-[#050505]'
                      : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Right: Quiet Search Pill + Saved */}
          <div className="flex items-center gap-2.5 flex-1 lg:flex-none justify-end">
            <div className="relative w-full max-w-[260px]">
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
                className="w-full rounded-full bg-white/[0.04] border border-white/[0.09] pl-8 pr-8 py-1.5 text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all"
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
              onClick={() => setOnlySaved((v) => !v)}
              className={`shrink-0 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                onlySaved
                  ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                  : 'border-white/[0.09] bg-white/[0.03] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-white/20'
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

      <main className="mx-auto w-full max-w-[1380px] px-5 sm:px-8 flex-1">
        {/* === FRAMER EDITORIAL HERO & MUSEUM SPOTLIGHT STAGE === */}
        {!hasFilters && (
          <section className="py-10 sm:py-14 border-b border-white/[0.07]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Typographic Composition */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 text-xs text-[#A1A1AA]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E5A95E]" />
                  <span>{ALL_BLUEPRINTS.length} unique 3D blueprints · 32 live 3D world environments</span>
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-[-0.04em] leading-[1.03] text-[#FAFAFA]">
                  Minecraft architecture, designed to the block.
                </h1>

                <p className="text-sm sm:text-[15px] text-[#A1A1AA] leading-relaxed max-w-lg">
                  Explore two-tone grand mansions, waterfall cliff caves, canopy treehouses, sky islands, and Japanese ryokans—complete with 32 surrounding 3D world environments, X-ray cutaways, and layer-by-layer build plans.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectBuild(currentSpotlight)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FAFAFA] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#050505] hover:bg-[#E4E4E7] transition-colors cursor-pointer"
                  >
                    Open featured in 3D
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-5 py-2.5 text-xs sm:text-sm font-medium text-[#FAFAFA] hover:bg-white/[0.08] transition-colors cursor-pointer"
                  >
                    Browse full archive
                  </button>
                </div>

                {/* Minimal Spec Strip */}
                <div className="grid grid-cols-3 gap-6 pt-5 border-t border-white/[0.07] max-w-md">
                  <div>
                    <div className="font-display text-xl font-semibold text-[#FAFAFA]">
                      {ALL_BLUEPRINTS.length}
                    </div>
                    <div className="text-[11px] text-[#71717A] mt-0.5">Unique 3D structures</div>
                  </div>
                  <div>
                    <div className="font-display text-xl font-semibold text-[#FAFAFA]">32 worlds</div>
                    <div className="text-[11px] text-[#71717A] mt-0.5">Surrounding 3D terrain</div>
                  </div>
                  <div>
                    <div className="font-display text-xl font-semibold text-[#FAFAFA]">8 themes</div>
                    <div className="text-[11px] text-[#71717A] mt-0.5">Live biome palettes</div>
                  </div>
                </div>
              </div>

              {/* Right Museum Obsidian 3D Spotlight Frame */}
              <div className="lg:col-span-6">
                <div className="framer-surface rounded-2xl overflow-hidden">
                  {/* Spotlight Top Meta */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono-cad text-[11px] text-[#E5A95E]">
                        #{String(currentSpotlight.index).padStart(3, '0')}
                      </span>
                      <span className="text-sm font-medium text-[#FAFAFA] truncate">
                        {currentSpotlight.name}
                      </span>
                    </div>
                    <span className="font-mono-cad text-[11px] text-[#71717A] shrink-0">
                      {spotlightMetrics.w}×{spotlightMetrics.h}×{spotlightMetrics.d} ·{' '}
                      {spotlightMetrics.total.toLocaleString()} blk
                    </span>
                  </div>

                  {/* Large Uncluttered Isometric Stage */}
                  <div
                    onClick={() => onSelectBuild(currentSpotlight)}
                    className="group relative h-[280px] sm:h-[320px] w-full bg-[#08080A] cursor-pointer"
                  >
                    <IsometricThumbnail
                      meta={currentSpotlight}
                      paletteId="original"
                      width={620}
                      height={320}
                    />
                    {/* Minimal corner CAD registration marks */}
                    <span className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t border-l border-white/20" />
                    <span className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t border-r border-white/20" />
                    <span className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-white/20" />
                  </div>

                  {/* Clean Monochrome Spotlight Selector Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-white/[0.07] bg-[#09090B]">
                    {spotlightBuilds.map((item, idx) => {
                      const active = idx === spotlightIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSpotlightIdx(idx)}
                          className={`px-3 py-2.5 text-left text-[11px] font-medium transition-colors border-r last:border-r-0 border-white/[0.06] cursor-pointer ${
                            active
                              ? 'bg-white/[0.07] text-[#FAFAFA]'
                              : 'text-[#71717A] hover:text-[#D4D4D8] hover:bg-white/[0.025]'
                          }`}
                        >
                          <span className="block truncate">{item.short}</span>
                          <span
                            className={`mt-1.5 block h-[1.5px] transition-all ${
                              active ? 'w-6 bg-[#E5A95E]' : 'w-0 bg-transparent'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* === ARCHITECTURAL ARCHIVE & FILTER BAR === */}
        <section ref={catalogSectionRef} className="py-8 space-y-6">
          {/* Category Carousel Strip (Pure Monochrome Framer Pills) */}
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
                        ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                        : 'bg-[#0C0C0F] text-[#A1A1AA] border-white/[0.08] hover:text-[#FAFAFA] hover:border-white/20'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span
                      className={`font-mono-cad text-[10px] ${
                        active ? 'text-[#52525B]' : 'text-[#52525B]'
                      }`}
                    >
                      {cat.count}
                    </span>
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

          {/* Quiet Utility Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-white/[0.07]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  showFilters || activeFilterCount > 0
                    ? 'border-white/25 bg-white/[0.08] text-[#FAFAFA]'
                    : 'border-white/[0.08] bg-[#0C0C0F] text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E5A95E] px-1 font-mono-cad text-[10px] font-semibold text-[#050505]">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Quick Style Shortcuts right inline */}
              {(['2-Color Mansion', 'Waterfall Cave', 'Treehouse', 'Sky Island', 'Ryokan Onsen', 'Alpine Chalet'] as const).map(
                (st) => {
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
                },
              )}

              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Clear all
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex rounded-full border border-white/[0.08] bg-[#0C0C0F] p-0.5">
                <button
                  type="button"
                  onClick={() => setSortMode('featured')}
                  className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    sortMode === 'featured'
                      ? 'bg-white/[0.1] text-[#FAFAFA]'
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
                      ? 'bg-white/[0.1] text-[#FAFAFA]'
                      : 'text-[#71717A] hover:text-[#D4D4D8]'
                  }`}
                >
                  Index
                </button>
              </div>
              <span className="font-mono-cad text-xs text-[#71717A]">
                {filtered.length} <span className="text-[#3F3F46]">/</span> {ALL_BLUEPRINTS.length}
              </span>
            </div>
          </div>

          {/* Expandable Monochrome Filter Drawer (Zero Dropdowns!) */}
          {showFilters && (
            <div className="framer-surface rounded-2xl p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#050505] p-0.5">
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
                          ? 'bg-[#FAFAFA] text-[#050505]'
                          : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Monochrome Difficulty Chips */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] text-[#71717A] mr-1">Difficulty</span>
                  {FILTER_DIFFICULTIES.map((df) => (
                    <button
                      key={df}
                      type="button"
                      onClick={() => setDiffFilter(df)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        diffFilter === df
                          ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                          : 'border-white/[0.08] bg-[#050505] text-[#A1A1AA] hover:text-white'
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
                          ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                          : 'border-white/[0.08] bg-[#050505] text-[#A1A1AA] hover:text-white hover:border-white/20'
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
                          ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                          : 'border-white/[0.08] bg-[#050505] text-[#A1A1AA] hover:text-white hover:border-white/20'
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
                          ? 'bg-[#FAFAFA] text-[#050505] border-[#FAFAFA]'
                          : 'border-white/[0.08] bg-[#050505] text-[#A1A1AA] hover:text-white hover:border-white/20'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* === MUSEUM BLUEPRINT CARD GRID === */}
          {filtered.length === 0 ? (
            <div className="framer-surface rounded-2xl py-20 text-center space-y-3">
              <p className="font-display text-lg font-medium text-[#FAFAFA]">
                No blueprints match those filters
              </p>
              <p className="text-xs text-[#71717A]">
                Clear your search or active filters to return to the full 150-build collection.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 rounded-full bg-[#FAFAFA] px-5 py-2 text-xs font-semibold text-[#050505] hover:bg-[#E4E4E7] transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.slice(0, visibleLimit).map((bp) => {
                  const m = metricsMap.get(bp.id)!;
                  const saved = Boolean(bookmarks[bp.id]);
                  return (
                    <article
                      key={bp.id}
                      className="framer-card group relative flex flex-col rounded-2xl overflow-hidden"
                    >
                      {/* Clean Uncluttered Matte Obsidian 3D Model Stage */}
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

                        {/* Quiet Top-Left Index Only */}
                        <span className="pointer-events-none absolute top-3 left-3 font-mono-cad text-[10px] text-[#71717A] tracking-wider">
                          {String(bp.index).padStart(3, '0')}
                        </span>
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
                            ? 'bg-[#FAFAFA] border-[#FAFAFA] text-[#050505]'
                            : 'bg-black/50 border-white/10 text-[#A1A1AA] opacity-0 group-hover:opacity-100 hover:text-white hover:border-white/25'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
                      </button>

                      {/* Editorial Card Typography */}
                      <button
                        type="button"
                        onClick={() => onSelectBuild(bp)}
                        className="flex flex-1 flex-col p-4 sm:p-5 text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[11px] font-medium text-[#71717A]">
                            {bp.style} / {bp.biome}
                          </span>
                          <div className="flex items-center gap-1">
                            {m.swatches.map((hex, i) => (
                              <span
                                key={i}
                                className="h-2.5 w-2.5 rounded-full border border-white/15"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>

                        <h3 className="font-display text-[15px] font-semibold text-[#FAFAFA] group-hover:text-white transition-colors truncate">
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
                            <span>{m.total.toLocaleString()} blocks</span>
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
                <div className="flex justify-center pt-6 pb-10">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((n) => n + 36)}
                    className="rounded-full border border-white/15 bg-white/[0.03] px-6 py-2.5 text-xs font-medium text-[#FAFAFA] hover:bg-white/[0.08] transition-colors cursor-pointer"
                  >
                    Load more blueprints ({filtered.length - visibleLimit} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>
    </div>
  );
};
