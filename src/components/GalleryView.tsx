import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowUp,
  ArrowUpRight,
  Bookmark,
  Building2,
  Castle,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Compass,
  Flame,
  Home,
  Layers,
  LayoutGrid,
  Mountain,
  Move3d,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trees,
  Wheat,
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
import { BlockIsoIcon } from './BlockIsoIcon';
import {
  EASE_ATELIER,
  EASE_HERO,
  SPRING_CARD,
  SPRING_PILL,
  VIEWPORT_ONCE,
} from './motionPrimitives';

interface GalleryViewProps {
  onSelectBuild: (meta: BlueprintMeta, initialEnvId?: string) => void;
  bookmarks: Record<string, boolean>;
  onToggleBookmark: (id: string) => void;
}

type HeroMode = 'mansion' | 'contiguous' | 'orbit3d';
type HeaderNavId = 'hero' | 'collections' | 'contiguous' | 'archive';

interface HeroDioramaSpec {
  id: string;
  fallbackId: string;
  label: string;
  env: string;
}

interface QuickLaunchSpec {
  id: string;
  fallbackId: string;
  note: string;
}

const HERO_DIORAMAS: HeroDioramaSpec[] = [
  {
    id: 'cur-survival-timber-deepslate-estate-01',
    fallbackId: 'exp-waterfall_grotto_mansion-01',
    label: '01  Deepslate Estate',
    env: 'waterfall_gorge',
  },
  {
    id: 'cur-contiguous-canal-row-01',
    fallbackId: 'modern-01',
    label: '02  Canal Townhouses',
    env: 'royal_gardens',
  },
  {
    id: 'cur-bridge-twin-villas-01',
    fallbackId: 'exp-treehouse_canopy-01',
    label: '03  Bridge Twin Villas',
    env: 'alpine_peaks',
  },
  {
    id: 'cur-japanese-koi-compound-01',
    fallbackId: 'exp-japanese_ryokan_onsen-01',
    label: '04  Koi Compound',
    env: 'sakura_grove',
  },
  {
    id: 'cur-fallingwater-cantilever-01',
    fallbackId: 'exp-floating_sky_island-01',
    label: '05  Fallingwater Villa',
    env: 'waterfall_gorge',
  },
];

const QUICK_LAUNCH_SPECS: QuickLaunchSpec[] = [
  {
    id: 'bric2-the_ghastle-01',
    fallbackId: 'tut2-french_chateau_mansard-01',
    note: 'Nether-citadel bastion & sculptural keep',
  },
  {
    id: 'bric3-greatsword_portal-01',
    fallbackId: 'tut3-gothic_cathedral_nave-01',
    note: 'Monumental blade portal & obsidian hilt',
  },
  {
    id: 'bric2-alien_ufo_xpfarm-01',
    fallbackId: 'cur-fallingwater-cantilever-01',
    note: 'Suspended saucer core & tractor beam',
  },
  {
    id: 'bric2-steamforge_express-01',
    fallbackId: 'cur-contiguous-canal-row-01',
    note: 'Articulated locomotive & boiler tender',
  },
];

const HERO_SCENES = {
  mansion: {
    image: '/hero-mansion.jpg',
    imagePosition: 'object-[66%_center]',
    eyebrow: 'Golden-hour showcase · Timber & deepslate estate',
    headline: 'Handcrafted Minecraft houses, built layer by layer.',
    subcopy:
      'Step inside golden-hour timber mansions, waterfall villas, and connected multi-house villages — with real-time 3D orbit, slice-by-slice blueprints, and exact survival block stacks.',
    buildId: 'cur-survival-timber-deepslate-estate-01',
    fallbackBuildId: 'exp-waterfall_grotto_mansion-01',
    envId: 'waterfall_gorge',
    paletteBlocks: [
      { id: 'deepslate_tiles', label: 'Deepslate Tiles' },
      { id: 'stripped_spruce_log', label: 'Stripped Spruce' },
      { id: 'diorite', label: 'Calcite' },
      { id: 'cherry_leaves', label: 'Cherry Leaves' },
      { id: 'lantern', label: 'Lantern' },
    ],
  },
  contiguous: {
    image: '/hero-contiguous.jpg',
    imagePosition: 'object-[56%_center]',
    eyebrow: 'Connected architecture · Cliffside & canal village',
    headline: 'Contiguous villages & bridged estates, unified in 3D.',
    subcopy:
      'Build interlocking canal townhouse rows, terraced hillside clusters, covered stone-arch bridges, and cloistered guild compounds — engineered block by block.',
    buildId: 'cur-contiguous-canal-row-01',
    fallbackBuildId: 'modern-01',
    envId: 'alpine_peaks',
    paletteBlocks: [
      { id: 'stone_bricks', label: 'Stone Bricks' },
      { id: 'terracotta', label: 'Terracotta' },
      { id: 'copper_block', label: 'Oxidized Copper' },
      { id: 'spruce_log', label: 'Spruce Log' },
      { id: 'lantern', label: 'Lantern' },
    ],
  },
} as const;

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

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  all: Layers,
  contiguous: Building2,
  Building2,
  modern: Home,
  underground: Mountain,
  cottages: Trees,
  medieval: Castle,
  starter: Compass,
  farms: Wheat,
  decor: Flame,
};

const PREFERRED_QUICK_STYLES = [
  'Canal Row',
  'Terraced Row',
  'Bridge Villas',
  'Courtyard Compound',
  '2-Color Mansion',
  'Waterfall Cave',
  'Treehouse',
  'Ryokan Onsen',
  'Alpine Chalet',
];

const PRIORITY_CATEGORIES: CategoryId[] = [
  'contiguous',
  'modern',
  'underground',
  'cottages',
  'medieval',
  'farms',
  'starter',
  'decor',
];

function interleaveByCategory(items: BlueprintMeta[]): BlueprintMeta[] {
  const buckets = new Map<CategoryId, BlueprintMeta[]>();
  for (const cat of PRIORITY_CATEGORIES) buckets.set(cat, []);
  const extras: BlueprintMeta[] = [];

  for (const bp of items) {
    const bucket = buckets.get(bp.category);
    if (bucket) {
      bucket.push(bp);
    } else {
      extras.push(bp);
    }
  }

  const out: BlueprintMeta[] = [];
  const maxLen = Math.max(0, ...Array.from(buckets.values()).map((arr) => arr.length));
  for (let i = 0; i < maxLen; i++) {
    for (const cat of PRIORITY_CATEGORIES) {
      const candidate = buckets.get(cat)?.[i];
      if (candidate) out.push(candidate);
    }
  }
  if (extras.length > 0) out.push(...extras);
  return out;
}

function handleSpotlightMove(e: React.MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

const FolioHeader: React.FC<{ folio: string; metaRight?: string }> = ({ folio, metaRight }) => (
  <div className="flex items-center gap-3.5">
    <span className="atelier-folio-tag inline-flex items-center rounded-[5px] border border-[#D9CEB8] bg-[#FFF8EA] px-2.5 py-1 text-[11px] font-semibold text-[#B54827] shadow-[0_1px_0_rgba(75,45,54,0.06)] shrink-0">
      {folio}
    </span>
    <div className="h-px flex-1 bg-[#D9CEB8]" />
    {metaRight && (
      <span className="hidden sm:inline font-mono text-[11px] text-[#806B6D] shrink-0">
        {metaRight}
      </span>
    )}
  </div>
);

const DifficultyCraftPill: React.FC<{ difficulty: Difficulty }> = ({ difficulty }) => {
  switch (difficulty) {
    case 'Easy':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#2D6A4F]/35 bg-[#2D6A4F]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#2D6A4F]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2D6A4F]" />
          Easy
        </span>
      );
    case 'Medium':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#513817]/35 bg-[#513817]/10 px-2 py-0.5 text-[10.5px] font-semibold text-[#513817]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#513817]" />
          Medium
        </span>
      );
    case 'Hard':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#B54827]/40 bg-[#B54827]/12 px-2 py-0.5 text-[10.5px] font-semibold text-[#B54827]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#B54827]" />
          Hard
        </span>
      );
    case 'Master':
      return (
        <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#4B2D36] bg-[#4B2D36] px-2 py-0.5 text-[10.5px] font-semibold text-[#FFF8EA] shadow-[0_1px_0_rgba(75,45,54,0.22)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E76B42]" />
          Master
        </span>
      );
  }
};

export const GalleryView: React.FC<GalleryViewProps> = ({
  onSelectBuild,
  bookmarks,
  onToggleBookmark,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [headerNav, setHeaderNav] = useState<HeaderNavId>('hero');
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
  const [heroMode, setHeroMode] = useState<HeroMode>('mansion');
  const [heroIdx, setHeroIdx] = useState(0);
  const [visibleLimit, setVisibleLimit] = useState(36);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const carouselRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const archiveSectionRef = useRef<HTMLElement | null>(null);
  const collectionsSectionRef = useRef<HTMLElement | null>(null);
  const worldsSectionRef = useRef<HTMLElement | null>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 34,
    restDelta: 0.001,
  });
  const heroParallaxY = useTransform(scrollY, [0, 720], [0, 46]);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 800;
    setShowScrollTop((prev) => (prev !== next ? next : prev));
  });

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
      { w: number; h: number; d: number; total: number; swatches: string[]; topBlockIds: string[] }
    >();
    for (const bp of ALL_BLUEPRINTS) {
      const built = generateBlueprint(bp);
      const structural = built.materials.filter(
        (m) => m.blockId !== 'grass_block' && m.blockId !== 'dirt' && m.blockId !== 'water',
      );
      const swatches = structural.slice(0, 3).map((m) => getBlockDef(m.blockId).color);
      const topBlockIds = structural.slice(0, 5).map((m) => m.blockId);
      map.set(bp.id, {
        w: built.width,
        h: built.height,
        d: built.depth,
        total: built.totalBlocks,
        swatches: swatches.length > 0 ? swatches : ['#B54827', '#6E4E2E', '#454549'],
        topBlockIds:
          topBlockIds.length >= 3
            ? topBlockIds
            : ['deepslate_tiles', 'stripped_spruce_log', 'diorite', 'oak_planks', 'lantern'],
      });
    }
    return map;
  }, []);

  const byId = useMemo(() => {
    const map = new Map<string, BlueprintMeta>();
    for (const bp of ALL_BLUEPRINTS) map.set(bp.id, bp);
    return map;
  }, []);

  const resolveBuild = (id: string, fallbackId: string): BlueprintMeta =>
    byId.get(id) ?? byId.get(fallbackId) ?? ALL_BLUEPRINTS[0];

  const heroDioramas = useMemo(
    () =>
      HERO_DIORAMAS.map((item) => ({
        ...item,
        meta: resolveBuild(item.id, item.fallbackId),
      })),
    [byId],
  );

  const quickLaunchItems = useMemo(
    () =>
      QUICK_LAUNCH_SPECS.map((spec) => ({
        ...spec,
        meta: resolveBuild(spec.id, spec.fallbackId),
      })),
    [byId],
  );

  const activeHero3D = heroDioramas[heroIdx] || heroDioramas[0];

  const activeHeroBuild = useMemo(() => {
    if (heroMode === 'orbit3d') {
      return { meta: activeHero3D.meta, env: activeHero3D.env };
    }
    const scene = HERO_SCENES[heroMode];
    return {
      meta: resolveBuild(scene.buildId, scene.fallbackBuildId),
      env: scene.envId,
    };
  }, [heroMode, activeHero3D, byId]);

  const activeHeroMetrics = metricsMap.get(activeHeroBuild.meta.id) ?? {
    w: 24,
    h: 16,
    d: 20,
    total: 1840,
    swatches: ['#37373B', '#735334', '#E2E0DA'],
    topBlockIds: ['deepslate_tiles', 'stripped_spruce_log', 'diorite', 'cherry_leaves', 'lantern'],
  };

  const activePaletteChips = useMemo(() => {
    if (heroMode === 'orbit3d') {
      return activeHeroMetrics.topBlockIds.slice(0, 5).map((id) => ({
        id,
        label: getBlockDef(id).name,
      }));
    }
    return HERO_SCENES[heroMode].paletteBlocks;
  }, [heroMode, activeHeroMetrics]);

  const hasContiguousCategory = useMemo(
    () => CATEGORIES.some((c) => c.id === 'contiguous'),
    [],
  );

  const contiguousCount = useMemo(
    () => CATEGORIES.find((c) => c.id === 'contiguous')?.count ?? 0,
    [],
  );

  const bentoSamples = useMemo(
    () => ({
      contiguous: resolveBuild('cur-contiguous-canal-row-01', 'exp-venetian_canal_house-01'),
      mansion: resolveBuild('cur-survival-timber-deepslate-estate-01', 'modern-01'),
      cave: resolveBuild('cur-fallingwater-cantilever-01', 'underground-01'),
      sky: resolveBuild('cur-canopy-treehouse-village-01', 'exp-floating_sky_island-01'),
      ryokan: resolveBuild('cur-japanese-koi-compound-01', 'exp-japanese_ryokan_onsen-01'),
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

  const quickStyleChips = useMemo(() => {
    const valid = new Set(FILTER_STYLES);
    const matched = PREFERRED_QUICK_STYLES.filter((s) => valid.has(s));
    if (matched.length >= 6) return matched.slice(0, 7);
    const extras = FILTER_STYLES.filter((s) => s !== 'All' && !matched.includes(s));
    return [...matched, ...extras].slice(0, 7);
  }, []);

  const orderedBlueprints = useMemo(() => {
    if (sortMode === 'index') return ALL_BLUEPRINTS;

    const isHeadliner = (b: BlueprintMeta) =>
      b.id.startsWith('bric') || b.id.startsWith('cur-') || b.id.startsWith('tut');

    const brictoraTier = ALL_BLUEPRINTS.filter((b) => b.id.startsWith('bric'));
    const masterworkTier = ALL_BLUEPRINTS.filter(
      (b) => !b.id.startsWith('bric') && (b.id.startsWith('cur-') || b.id.startsWith('tut')),
    );
    const archiveTier = ALL_BLUEPRINTS.filter((b) => !isHeadliner(b));

    return [
      ...interleaveByCategory(brictoraTier),
      ...interleaveByCategory(masterworkTier),
      ...interleaveByCategory(archiveTier),
    ];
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

  const effectiveHeaderNav: HeaderNavId =
    selectedCategory === 'contiguous'
      ? 'contiguous'
      : hasFilters
      ? 'archive'
      : headerNav;

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearch('');
    setStyleFilter('All');
    setBiomeFilter('All');
    setSizeFilter('All');
    setDiffFilter('All');
    setOnlySaved(false);
    setVisibleLimit(36);
    setHeaderNav('hero');
  };

  const jumpToCollection = (cat: CategoryId | 'all', style = 'All') => {
    if (cat === 'contiguous' && !hasContiguousCategory) {
      setSelectedCategory('all');
      setSearch('Contiguous');
    } else {
      setSelectedCategory(cat);
      setSearch('');
    }
    setStyleFilter(style);
    setBiomeFilter('All');
    setSizeFilter('All');
    setDiffFilter('All');
    setOnlySaved(false);
    setVisibleLimit(36);
    setHeaderNav(cat === 'contiguous' ? 'contiguous' : 'archive');
    setTimeout(() => {
      archiveSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const scrollCarousel = (dir: number) => {
    carouselRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const savedCount = Object.values(bookmarks).filter(Boolean).length;
  const catCount = (id: CategoryId) => CATEGORIES.find((c) => c.id === id)?.count ?? 0;

  const grassBlockDef = useMemo(() => getBlockDef('grass_block'), []);

  return (
    <div className="min-h-screen bg-[#F8F3E7] text-[#4B2D36] atelier-ambient flex flex-col">
      {/* === TRANSLUCENT WARM ALABASTER ATELIER HEADER === */}
      <header className="sticky top-0 z-40 border-b border-[#D9CEB8] bg-[#F8F3E7]/92 backdrop-blur-xl">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-7 h-16 flex items-center justify-between gap-4">
          {/* Isometric Grass-Block Brand Emblem in Archival Cream Square */}
          <button
            type="button"
            onClick={() => {
              resetFilters();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer group"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#FFF8EA] border border-[#D9CEB8] shadow-[0_2px_6px_rgba(75,45,54,0.08)] transition-transform duration-200 group-hover:scale-95">
              <BlockIsoIcon def={grassBlockDef} size={26} />
            </span>
            <div className="flex items-center gap-2">
              <span className="font-display text-[17px] font-bold tracking-tight text-[#4B2D36]">
                CraftBlueprint
              </span>
              <span className="font-mono text-[10px] font-semibold tracking-[0.06em] text-[#FFF8EA] bg-[#513817] rounded-[5px] px-1.5 py-0.5 hidden sm:inline">
                3D
              </span>
            </div>
          </button>

          {/* Warm Vellum Joinery Navigation Rail with Spring Shared-Layout Pill */}
          <nav className="hidden lg:flex items-center gap-1 rounded-[8px] border border-[#D9CEB8] bg-[#F1E8D5]/85 p-1">
            {(
              [
                {
                  id: 'hero' as const,
                  label: 'Hero',
                  onClick: () => {
                    resetFilters();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  },
                },
                {
                  id: 'collections' as const,
                  label: 'Collections',
                  onClick: () => {
                    setHeaderNav('collections');
                    collectionsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                  },
                },
                {
                  id: 'contiguous' as const,
                  label: 'Contiguous',
                  dot: true,
                  onClick: () => jumpToCollection('contiguous'),
                },
                {
                  id: 'archive' as const,
                  label: `Index (${ALL_BLUEPRINTS.length})`,
                  onClick: () => {
                    setHeaderNav('archive');
                    archiveSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                  },
                },
              ] as const
            ).map((item) => {
              const active = effectiveHeaderNav === item.id;
              const isContigActive = active && item.id === 'contiguous';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`relative rounded-[6px] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isContigActive
                      ? 'text-white'
                      : active
                      ? 'text-[#4B2D36]'
                      : 'text-[#806B6D] hover:text-[#4B2D36]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="headerNavPill"
                      transition={SPRING_PILL}
                      className={`absolute inset-0 rounded-[6px] ${
                        item.id === 'contiguous'
                          ? 'bg-[#2D6A4F] shadow-xs'
                          : 'bg-[#FFF8EA] border border-[#D9CEB8] shadow-xs'
                      }`}
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {'dot' in item && item.dot && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isContigActive ? 'bg-[#FFF8EA]' : 'bg-[#2D6A4F]'
                        }`}
                      />
                    )}
                    {item.label}
                  </span>
                </button>
              );
            })}

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelectBuild(activeHeroBuild.meta, activeHeroBuild.env)}
              className="ml-1 inline-flex items-center gap-1 rounded-[6px] bg-[#B54827] hover:bg-[#9C3B1E] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer shadow-xs"
            >
              Open 3D Studio
              <ArrowUpRight className="w-3.5 h-3.5" />
            </motion.button>
          </nav>

          {/* Right Cream Search + Saved */}
          <div className="flex items-center gap-2 flex-1 lg:flex-none justify-end">
            <div className="relative w-full max-w-[235px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#806B6D]" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleLimit(48);
                }}
                placeholder={`Search ${ALL_BLUEPRINTS.length} 1-of-1 builds...`}
                className="w-full rounded-[6px] bg-[#FFF8EA] border border-[#D9CEB8] pl-8 pr-8 py-1.5 text-xs text-[#4B2D36] placeholder-[#806B6D] focus:outline-none focus:border-[#B54827] transition-colors"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#806B6D] hover:text-[#4B2D36] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none hidden sm:inline-flex absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] text-[#806B6D] bg-[#F8F3E7] border border-[#D9CEB8] rounded px-1">
                  /
                </kbd>
              )}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setOnlySaved((v) => !v);
                archiveSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`shrink-0 flex items-center gap-1.5 rounded-[6px] border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                onlySaved
                  ? 'bg-[#513817] text-[#FFF8EA] border-[#513817]'
                  : 'border-[#D9CEB8] bg-[#FFF8EA] text-[#4B2D36] hover:border-[#B54827] hover:text-[#B54827]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" fill={onlySaved ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">Saved</span>
              {savedCount > 0 && (
                <span className="font-mono text-[10px] opacity-85">{savedCount}</span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Ultra-thin 2px #B54827 scroll-linked progress bar pinned to sticky header bottom */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothScrollProgress }}
          className="pointer-events-none h-[2px] w-full origin-left bg-[#B54827]"
        />
      </header>

      <main className="flex-1">
        {/* ================================================================
            SECTION 1: MUSEUM-FRAMED GOLDEN-HOUR MINECRAFT HERO + BRICTORA STRIP
           ================================================================ */}
        {!hasFilters && (
          <>
            <section className="mx-auto max-w-[1400px] px-4 sm:px-7 pt-5 sm:pt-6 pb-10 space-y-5">
              {/* Tactile Warm Cream Archival Mat with Corner Crosshairs & Sheet Title Block */}
              <div className="atelier-mat px-2.5 sm:px-3.5 py-2 sm:py-2.5">
                {/* Top Drafting Registration Bar */}
                <div className="flex items-center justify-between gap-3 px-1 pb-2 text-[10.5px]">
                  <div className="flex items-center gap-2 text-[#806B6D]">
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs font-medium text-[#B54827]/85 select-none leading-none"
                    >
                      +
                    </span>
                    <span className="atelier-folio-tag font-medium text-[#513817]">
                      Plate 01 · Voxel Joinery Monograph
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="atelier-folio-tag rounded-[4px] border border-[#D9CEB8] bg-[#F8F3E7] px-2 py-0.5 text-[10px] font-semibold text-[#4B2D36]">
                      100% 1-of-1 Unique Architectures · Zero Repeated Templates
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs font-medium text-[#B54827]/85 select-none leading-none"
                    >
                      +
                    </span>
                  </div>
                </div>

                {/* Inner Framed Viewport Stage */}
                <div className="relative min-h-[520px] lg:h-[66vh] max-h-[750px] w-full rounded-[14px] border border-[#D9CEB8]/70 bg-[#1B1615] overflow-hidden flex flex-col justify-between">
                  {/* === BACKGROUND LAYER: 3-MODE CROSSFADE + SUBTLE PARALLAX === */}
                  <AnimatePresence mode="wait" initial={false}>
                    {heroMode === 'orbit3d' ? (
                      <motion.div
                        key="bg-orbit3d"
                        initial={{ opacity: 0, scale: 1.015 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={EASE_HERO}
                        className="absolute inset-0 z-0"
                      >
                        <HeroStage3D meta={activeHero3D.meta} envOverrideId={activeHero3D.env} />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 atelier-hero-bottom-fade" />
                      </motion.div>
                    ) : (
                      <motion.div
                        key={`bg-${heroMode}`}
                        initial={{ opacity: 0, scale: 1.02 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={EASE_HERO}
                        className="absolute inset-0 z-0 overflow-hidden"
                      >
                        <motion.div
                          style={{ y: heroParallaxY }}
                          className="absolute -inset-y-7 inset-x-0"
                        >
                          <img
                            src={HERO_SCENES[heroMode].image}
                            alt={
                              heroMode === 'mansion'
                                ? 'Golden-hour shader-lit Minecraft luxury timber and deepslate mansion with waterfall garden'
                                : 'Sunset shader-lit Minecraft contiguous cliffside and canal village with stone arch bridges'
                            }
                            className={`h-full w-full object-cover ${HERO_SCENES[heroMode].imagePosition} mc-kenburns select-none`}
                          />
                        </motion.div>
                        {/* Warm deep-espresso directional scrim preserving sunlit right 58% */}
                        <div className="pointer-events-none absolute inset-0 atelier-hero-scrim" />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 atelier-hero-bottom-fade" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* === TOP / MAIN HERO FOREGROUND === */}
                  {heroMode === 'orbit3d' ? (
                    /* Clean Live 3D Orbit Stage HUD inside Atelier Mat */
                    <div className="relative z-10 flex flex-col justify-between flex-1 p-4 sm:p-6 pointer-events-none">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="cad-hud-panel pointer-events-auto rounded-[10px] px-4 py-2.5 flex items-center gap-3">
                          <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#E76B42]/18 border border-[#E76B42]/38 text-[#F5D6BA]">
                            <Move3d className="w-4 h-4" />
                          </span>
                          <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                              key={activeHero3D.meta.id}
                              initial={{ opacity: 0, y: 4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[10px] font-semibold text-[#F5D6BA]">
                                  Live 3D stage · #{String(activeHero3D.meta.index).padStart(3, '0')}
                                </span>
                                <span className="text-[11px] text-[#D8CEC2] hidden sm:inline">
                                  Drag anywhere to orbit diorama
                                </span>
                              </div>
                              <div className="font-display text-sm sm:text-base font-semibold text-[#FFF8EA]">
                                {activeHero3D.meta.name}
                              </div>
                            </motion.div>
                          </AnimatePresence>
                        </div>

                        <motion.button
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.97 }}
                          transition={SPRING_PILL}
                          onClick={() => onSelectBuild(activeHero3D.meta, activeHero3D.env)}
                          className="atelier-btn-terracotta pointer-events-auto inline-flex items-center gap-2 rounded-[6px] px-4 py-2 text-xs font-semibold cursor-pointer"
                        >
                          Open 3D Blueprint Studio
                          <ArrowUpRight className="w-4 h-4" />
                        </motion.button>
                      </div>

                      {/* 5-Diorama Live Switcher Rail with Shared-Layout Pill */}
                      <div className="flex justify-center pt-4">
                        <div className="cad-hud-panel pointer-events-auto rounded-[10px] p-1 flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full">
                          {heroDioramas.map((item, idx) => {
                            const active = idx === heroIdx;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setHeroIdx(idx)}
                                className={`relative shrink-0 rounded-[6px] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                  active
                                    ? 'text-white font-semibold'
                                    : 'text-[#E5DCD0] hover:text-white hover:bg-white/10'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="hero3dDioramaPill"
                                    transition={SPRING_PILL}
                                    className="absolute inset-0 rounded-[6px] bg-[#B54827] shadow-xs"
                                  />
                                )}
                                <span className="relative z-10">{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Left-Aligned Editorial Fraunces Copy Over Sunlit Minecraft Vista */
                    <div className="relative z-10 flex-1 flex items-center px-6 sm:px-10 lg:px-14 pt-8 pb-5">
                      <div className="max-w-[550px] space-y-5">
                        {/* Authentic Grass-Block World Badge */}
                        <div className="inline-flex items-center gap-2 rounded-[6px] border border-[#FFF8EA]/25 bg-[#2B1B1E]/78 backdrop-blur-md px-3 py-1.5 text-xs text-[#FFF8EA] shadow-sm">
                          <BlockIsoIcon def={grassBlockDef} size={16} />
                          <span className="font-medium">
                            {ALL_BLUEPRINTS.length} 1-of-1 Blueprints · 32 Live Biomes · Step-by-Step CAD
                          </span>
                        </div>

                        <AnimatePresence mode="wait" initial={false}>
                          <motion.div
                            key={heroMode}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={EASE_ATELIER}
                            className="space-y-3.5"
                          >
                            <div className="atelier-folio-tag text-xs font-semibold text-[#F5D6BA]">
                              {HERO_SCENES[heroMode].eyebrow}
                            </div>

                            <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-bold tracking-[-0.025em] leading-[1.06] text-[#FFF8EA] drop-shadow-[0_4px_24px_rgba(27,16,18,0.65)]">
                              {HERO_SCENES[heroMode].headline}
                            </h1>

                            <p className="text-sm sm:text-[15.5px] text-[#F2E6D8] leading-[1.6] drop-shadow-[0_2px_12px_rgba(27,16,18,0.55)]">
                              {HERO_SCENES[heroMode].subcopy}
                            </p>
                          </motion.div>
                        </AnimatePresence>

                        {/* Kiln Terracotta Primary CTA + Warm Glass Secondary CTA */}
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <motion.button
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.97 }}
                            transition={SPRING_PILL}
                            onClick={() => onSelectBuild(activeHeroBuild.meta, activeHeroBuild.env)}
                            className="atelier-btn-terracotta inline-flex items-center gap-2 rounded-[6px] px-5 py-3 text-xs sm:text-sm font-semibold cursor-pointer"
                          >
                            Open 3D Blueprint Studio
                            <ArrowUpRight className="w-4 h-4 stroke-[2.25]" />
                          </motion.button>

                          <motion.button
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.97 }}
                            transition={SPRING_PILL}
                            onClick={() => jumpToCollection('contiguous')}
                            className="atelier-btn-hero-glass inline-flex items-center gap-2 rounded-[6px] px-5 py-3 text-xs sm:text-sm font-semibold cursor-pointer"
                          >
                            <Building2 className="w-4 h-4 text-[#F5D6BA]" />
                            Explore Contiguous Villages
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === BOTTOM ARCHITECTURAL DOCK: ELEVATED WARM CREAM JOINERY SPEC STRIP === */}
                  <div className="relative z-10 px-4 sm:px-5 pb-4 sm:pb-5 pt-2">
                    <div className="rounded-[12px] bg-[#FFF8EA]/95 backdrop-blur-md border border-[#D9CEB8] text-[#4B2D36] px-3.5 py-2.5 shadow-[0_14px_34px_-14px_rgba(43,27,30,0.48)] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                      {/* Left: Staggered 5-Block Isometric Material Palette Ribbon + Telemetry */}
                      <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                        <span className="atelier-folio-tag text-[11px] font-semibold text-[#B54827] shrink-0">
                          Palette
                        </span>
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                          {activePaletteChips.map((chip, idx) => {
                            const def = getBlockDef(chip.id);
                            return (
                              <motion.span
                                key={`${heroMode}-${heroIdx}-${chip.id}`}
                                initial={{ opacity: 0, y: 6, scale: 0.93 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ ...SPRING_PILL, delay: idx * 0.04 }}
                                title={def.name}
                                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#D9CEB8] bg-[#F8F3E7] px-2 py-1 text-[11px] font-medium text-[#4B2D36] shrink-0"
                              >
                                <BlockIsoIcon def={def} size={16} />
                                <span className="hidden xl:inline">{chip.label}</span>
                              </motion.span>
                            );
                          })}
                        </div>

                        <div className="hidden sm:flex items-center gap-2 pl-2.5 border-l border-[#D9CEB8] font-mono text-[11px] text-[#806B6D] shrink-0">
                          <span className="text-[#4B2D36] font-semibold">
                            {activeHeroMetrics.w}×{activeHeroMetrics.h}×{activeHeroMetrics.d}
                          </span>
                          <span>·</span>
                          <span>{activeHeroMetrics.total.toLocaleString()} blk</span>
                          <button
                            type="button"
                            onClick={() => onSelectBuild(activeHeroBuild.meta, activeHeroBuild.env)}
                            className="ml-1 inline-flex items-center gap-0.5 text-[#B54827] hover:text-[#9C3B1E] font-sans font-semibold cursor-pointer"
                          >
                            Inspect
                            <ArrowUpRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Right: 3-Mode Instant Hero Switcher Tabs with Shared-Layout Pill */}
                      <div className="flex items-center gap-1 rounded-[8px] bg-[#F1E8D5] border border-[#D9CEB8] p-1 shrink-0 overflow-x-auto no-scrollbar">
                        {(
                          [
                            { id: 'mansion', label: '01 Mansion Estate' },
                            { id: 'contiguous', label: '02 Contiguous Village' },
                            { id: 'orbit3d', label: '03 Live 3D Orbit' },
                          ] as const
                        ).map((tab) => {
                          const active = heroMode === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => setHeroMode(tab.id)}
                              className={`relative shrink-0 rounded-[6px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'text-[#FFF8EA]'
                                  : 'text-[#4B2D36] hover:text-[#B54827]'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="heroModePill"
                                  transition={SPRING_PILL}
                                  className="absolute inset-0 rounded-[6px] bg-[#513817] shadow-xs"
                                />
                              )}
                              <span className="relative z-10">{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Drafting Registration Marks */}
                <div className="flex items-center justify-between gap-3 px-1 pt-2 text-[10px] text-[#806B6D]">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs font-medium text-[#B54827]/85 select-none leading-none"
                    >
                      +
                    </span>
                    <span className="font-mono">Scale 1:1 Voxel Coordinates · 6 Construction Phases</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="hidden sm:inline font-mono">
                      Active Sheet: #{String(activeHeroBuild.meta.index).padStart(3, '0')} · {activeHeroBuild.meta.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs font-medium text-[#B54827]/85 select-none leading-none"
                    >
                      +
                    </span>
                  </div>
                </div>
              </div>

              {/* === INTERACTIVE BRICTORA & MASTERWORKS QUICK-LAUNCH STRIP === */}
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="atelier-folio-tag inline-flex items-center rounded-[5px] bg-[#4B2D36] px-2 py-0.5 text-[10.5px] font-semibold text-[#FFF8EA]">
                      Brictora & Masterworks
                    </span>
                    <span className="text-xs sm:text-[13px] font-semibold text-[#4B2D36]">
                      Iconic 1-of-1 Showcase Builds — 1-Click 3D Studio Launch
                    </span>
                  </div>
                  <div className="hidden lg:block h-px flex-1 bg-[#D9CEB8]" />
                  <button
                    type="button"
                    onClick={() =>
                      archiveSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#B54827] hover:text-[#9C3B1E] cursor-pointer"
                  >
                    Browse complete 1-of-1 index
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {quickLaunchItems.map((item, idx) => {
                    const bp = item.meta;
                    const m = metricsMap.get(bp.id) ?? {
                      w: 22,
                      h: 18,
                      d: 22,
                      total: 1450,
                      swatches: ['#B54827', '#513817', '#4B2D36'],
                      topBlockIds: [],
                    };
                    const isBrictora = bp.id.startsWith('bric');

                    return (
                      <motion.button
                        key={bp.id}
                        type="button"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.985 }}
                        transition={{ ...SPRING_CARD, delay: idx * 0.045 }}
                        onClick={() => onSelectBuild(bp)}
                        onMouseMove={handleSpotlightMove}
                        className="atelier-card group rounded-[12px] overflow-hidden text-left flex flex-col cursor-pointer"
                      >
                        <div className="relative h-[138px] w-full atelier-plinth border-b border-[#D9CEB8] overflow-hidden">
                          <IsometricThumbnail
                            meta={bp}
                            width={300}
                            height={158}
                            interactiveControls={false}
                          />
                          <div className="pointer-events-none absolute top-2.5 left-2.5 flex items-center gap-1.5">
                            <span className="font-mono text-[10px] font-medium text-[#F8F3E7] bg-[#161211]/85 border border-[#F8F3E7]/18 rounded-[4px] px-1.5 py-0.5">
                              #{String(bp.index).padStart(3, '0')}
                            </span>
                            <span
                              className={`font-mono text-[9.5px] font-semibold rounded-[4px] px-1.5 py-0.5 ${
                                isBrictora
                                  ? 'bg-[#B54827] text-[#FFF8EA] border border-[#F5D6BA]/30'
                                  : 'bg-[#161211]/85 text-[#F5D6BA] border border-[#F8F3E7]/20'
                              }`}
                            >
                              {isBrictora ? 'Brictora · 1-of-1' : '1-of-1'}
                            </span>
                          </div>
                          <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-[5px] bg-[#B54827] px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 shadow">
                            Launch 3D
                            <ArrowUpRight className="w-3 h-3" />
                          </span>
                        </div>

                        <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                          <div>
                            <h3 className="font-display text-[15px] font-bold text-[#4B2D36] truncate group-hover:text-[#B54827] transition-colors">
                              {bp.name}
                            </h3>
                            <p className="text-[11px] text-[#806B6D] truncate mt-0.5">
                              {bp.style} · {bp.biome}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-[#D9CEB8]/80 flex items-center justify-between gap-2">
                            <span className="font-mono text-[10.5px] text-[#4B2D36] font-semibold">
                              {m.w}×{m.h}×{m.d}{' '}
                              <span className="font-normal text-[#806B6D]">
                                · {m.total.toLocaleString()} blk
                              </span>
                            </span>
                            <DifficultyCraftPill difficulty={bp.difficulty} />
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </section>

            <div className="atelier-divider mx-auto max-w-[1400px]" />

            {/* ================================================================
                FOLIO I: SIGNATURE COLLECTIONS BENTO (WITH CONTIGUOUS SPOTLIGHT)
               ================================================================ */}
            <section
              ref={collectionsSectionRef}
              className="mx-auto max-w-[1400px] px-4 sm:px-7 py-14 sm:py-18 space-y-8"
            >
              <div className="space-y-4">
                <FolioHeader
                  folio="Folio I — Signature Collections"
                  metaRight="Authentic structural joinery · Zero repeated templates"
                />
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#4B2D36] leading-[1.12] max-w-xl">
                    Contiguous villages & signature homes for every biome.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#806B6D] max-w-sm leading-relaxed">
                    Every blueprint is built from distinct voxel structural grammar — deep timber framing, stepped eaves, and zero cloned house templates.
                  </p>
                </div>
              </div>

              {/* Asymmetric Architectural Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* FLAGSHIP BENTO 1: Contiguous & Connected Houses (7 cols) */}
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.985 }}
                  transition={SPRING_CARD}
                  onClick={() => jumpToCollection('contiguous')}
                  onMouseMove={handleSpotlightMove}
                  className="atelier-bento atelier-card md:col-span-7 group rounded-[14px] overflow-hidden text-left flex flex-col cursor-pointer"
                >
                  <div className="relative h-[265px] sm:h-[305px] w-full bg-[#201A19] border-b border-[#D9CEB8] overflow-hidden">
                    <img
                      src="/hero-contiguous.jpg"
                      alt="Contiguous Minecraft canal and cliffside connected houses"
                      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#201A19]/75 via-transparent to-transparent" />
                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#2D6A4F] px-2.5 py-1 font-mono text-[10px] font-semibold text-white shadow-sm">
                        <Building2 className="w-3 h-3" />
                        {contiguousCount > 0
                          ? `${contiguousCount} Connected Compounds`
                          : 'Connected Collection'}
                      </span>
                    </div>
                  </div>
                  <div className="p-6 flex items-end justify-between gap-4 flex-1">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#4B2D36] group-hover:text-[#B54827] transition-colors">
                        Contiguous & Connected Houses
                      </h3>
                      <p className="text-xs sm:text-sm text-[#806B6D] mt-1.5 max-w-lg leading-relaxed">
                        Amsterdam canal townhouse rows, terraced Cinque Terre slopes, covered stone-arch twin cliff villas, medieval guild courtyards, and linked canopy treehouse villages.
                      </p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#D9CEB8] bg-[#F1E8D5] text-[#4B2D36] group-hover:bg-[#B54827] group-hover:border-[#B54827] group-hover:text-white transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </motion.button>

                {/* BENTO 2: Two-Tone Grand Mansions & Villas (5 cols) */}
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ ...SPRING_CARD, delay: 0.04 }}
                  onClick={() => jumpToCollection('modern')}
                  onMouseMove={handleSpotlightMove}
                  className="atelier-bento atelier-card md:col-span-5 group rounded-[14px] overflow-hidden text-left flex flex-col cursor-pointer"
                >
                  <div className="relative h-[265px] sm:h-[305px] w-full atelier-plinth border-b border-[#D9CEB8] overflow-hidden">
                    <IsometricThumbnail
                      meta={bentoSamples.mansion}
                      width={540}
                      height={305}
                      interactiveControls={false}
                    />
                    <span className="absolute top-4 left-4 rounded-[6px] bg-[#161211]/85 border border-[#F8F3E7]/20 px-2.5 py-1 font-mono text-[10px] font-medium text-[#F5D6BA] backdrop-blur-md">
                      {catCount('modern')} 1-of-1 designs
                    </span>
                  </div>
                  <div className="p-6 flex items-end justify-between gap-4 flex-1">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#4B2D36] group-hover:text-[#B54827] transition-colors">
                        Grand Mansions & Cliff Villas
                      </h3>
                      <p className="text-xs sm:text-sm text-[#806B6D] mt-1.5 leading-relaxed">
                        Timber-and-deepslate survival estates, Fallingwater cantilevers, mega yachts, and symmetrical two-tone manors.
                      </p>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#D9CEB8] bg-[#F1E8D5] text-[#4B2D36] group-hover:bg-[#513817] group-hover:border-[#513817] group-hover:text-white transition-colors">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </motion.button>

                {/* Bento Row 2: 3 Equal Showcase Pillars (4 + 4 + 4 cols) */}
                {(
                  [
                    {
                      meta: bentoSamples.cave,
                      cat: 'underground' as CategoryId,
                      title: 'Cave Houses & Cliff Strongholds',
                      desc: 'Arched mountain caves, waterfall grotto mansions, sunken ruins, and cantilevered ravine sanctuaries.',
                      count: catCount('underground'),
                    },
                    {
                      meta: bentoSamples.sky,
                      cat: 'cottages' as CategoryId,
                      title: 'Botanical Cottages & Treehouses',
                      desc: 'Moss-roofed storybook cottages, apothecary copper cupolas, canopy treehouses, and floating sky islands.',
                      count: catCount('cottages'),
                    },
                    {
                      meta: bentoSamples.ryokan,
                      cat: 'medieval' as CategoryId,
                      title: 'Ryokans, Citadels & Keeps',
                      desc: 'Kyoto sakura shogun villas, Nether bastions, Gothic cathedrals, and stone-turret keeps.',
                      count: catCount('medieval'),
                    },
                  ] as const
                ).map((item, idx) => (
                  <motion.button
                    key={item.title}
                    type="button"
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT_ONCE}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ ...SPRING_CARD, delay: idx * 0.04 }}
                    onClick={() => jumpToCollection(item.cat)}
                    onMouseMove={handleSpotlightMove}
                    className="atelier-bento atelier-card md:col-span-4 group rounded-[14px] overflow-hidden text-left flex flex-col cursor-pointer"
                  >
                    <div className="relative h-[195px] w-full atelier-plinth border-b border-[#D9CEB8]">
                      <IsometricThumbnail
                        meta={item.meta}
                        width={420}
                        height={195}
                        interactiveControls={false}
                      />
                      <span className="absolute top-3.5 left-3.5 rounded-[6px] bg-[#161211]/85 border border-[#F8F3E7]/18 px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#F8F3E7] backdrop-blur-md">
                        {item.count} 1-of-1 designs
                      </span>
                    </div>
                    <div className="p-5 flex items-end justify-between gap-3 flex-1">
                      <div>
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#4B2D36] group-hover:text-[#B54827] transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#806B6D] mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 shrink-0 text-[#806B6D] group-hover:text-[#B54827] transition-colors" />
                    </div>
                  </motion.button>
                ))}
              </div>
            </section>

            <div className="atelier-divider mx-auto max-w-[1400px]" />

            {/* ================================================================
                FOLIO II: 32 LIVING OVERWORLD BIOMES (WITH MINERAL STRATA HEADERS)
               ================================================================ */}
            <section
              ref={worldsSectionRef}
              className="mx-auto max-w-[1400px] px-4 sm:px-7 py-14 sm:py-18 space-y-8"
            >
              <div className="space-y-4">
                <FolioHeader
                  folio="Folio II — Living Overworld Biomes"
                  metaRight="32 interactive terrain presets"
                />
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#4B2D36] leading-[1.12] max-w-xl">
                    Preview any house inside a living landscape.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#806B6D] max-w-sm leading-relaxed">
                    Select any biome card to open the 3D Studio wrapped directly in that mountain gorge, sakura grove, lagoon, or cavern terrain.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {featuredWorlds.map((world, idx) => (
                  <motion.button
                    key={world.id}
                    type="button"
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT_ONCE}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ ...SPRING_CARD, delay: Math.min(idx, 7) * 0.03 }}
                    onClick={() => onSelectBuild(activeHeroBuild.meta, world.id)}
                    onMouseMove={handleSpotlightMove}
                    className="atelier-card group rounded-[14px] overflow-hidden text-left flex flex-col justify-between cursor-pointer"
                  >
                    {/* Tactile 3-Band Mineral Horizon Strata Header Bar */}
                    <div
                      aria-hidden="true"
                      className="flex h-3.5 w-full border-b border-[#D9CEB8] overflow-hidden"
                    >
                      <span
                        className="h-full w-[44%] border-r border-black/12"
                        style={{ backgroundColor: world.swatches[0] }}
                      />
                      <span
                        className="h-full w-[33%] border-r border-black/12"
                        style={{ backgroundColor: world.swatches[1] }}
                      />
                      <span
                        className="h-full flex-1"
                        style={{ backgroundColor: world.swatches[2] }}
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-medium text-[#513817] border border-[#D9CEB8] bg-[#F1E8D5] rounded-[5px] px-2 py-0.5">
                          {world.group}
                        </span>
                        <div className="flex items-center gap-1">
                          {world.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="h-3 w-3 rounded-[3px] border border-[#4B2D36]/20"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="font-display text-base font-bold text-[#4B2D36] group-hover:text-[#B54827] transition-colors">
                          {world.name}
                        </h3>
                        <p className="text-xs text-[#806B6D] mt-1 leading-relaxed">
                          {world.subtitle}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-[#D9CEB8] text-[11px] font-semibold text-[#513817] group-hover:text-[#B54827] transition-colors">
                        <span>Launch in this biome</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </section>

            <div className="atelier-divider mx-auto max-w-[1400px]" />
          </>
        )}

        {/* ================================================================
            FOLIO III: COMPLETE 1-OF-1 BLUEPRINT INDEX
           ================================================================ */}
        <section
          ref={archiveSectionRef}
          className="mx-auto max-w-[1400px] px-4 sm:px-7 py-12 sm:py-16 space-y-6"
        >
          <div className="space-y-4">
            <FolioHeader
              folio="Folio III — Complete 1-of-1 Blueprint Index"
              metaRight={`${ALL_BLUEPRINTS.length} distinct voxel architectures`}
            />

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#4B2D36]">
                  Explore all {ALL_BLUEPRINTS.length} 1-of-1 blueprints
                </h2>
              </div>

              <div className="flex items-center gap-2.5">
                {/* View Density Toggle with Shared-Layout Pill */}
                <div className="hidden lg:flex items-center rounded-[8px] border border-[#D9CEB8] bg-[#FFF8EA] p-0.5">
                  {(
                    [
                      { cols: 3 as const, title: 'Editorial 3-column grid', Icon: Columns3 },
                      { cols: 4 as const, title: 'Compact 4-column grid', Icon: LayoutGrid },
                    ] as const
                  ).map(({ cols, title, Icon }) => {
                    const active = density === cols;
                    return (
                      <button
                        key={cols}
                        type="button"
                        onClick={() => setDensity(cols)}
                        title={title}
                        className={`relative p-1.5 rounded-[6px] transition-colors cursor-pointer ${
                          active
                            ? 'text-[#FFF8EA]'
                            : 'text-[#806B6D] hover:text-[#4B2D36]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="densityPill"
                            transition={SPRING_PILL}
                            className="absolute inset-0 rounded-[6px] bg-[#513817]"
                          />
                        )}
                        <span className="relative z-10 flex">
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Sort Mode Toggle with Shared-Layout Pill */}
                <div className="flex rounded-[8px] border border-[#D9CEB8] bg-[#FFF8EA] p-0.5">
                  {(
                    [
                      { id: 'featured' as const, label: 'Curated' },
                      { id: 'index' as const, label: `#001–${ALL_BLUEPRINTS.length}` },
                    ] as const
                  ).map((opt) => {
                    const active = sortMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSortMode(opt.id)}
                        className={`relative rounded-[6px] px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'text-[#FFF8EA]'
                            : 'text-[#806B6D] hover:text-[#4B2D36]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="sortModePill"
                            transition={SPRING_PILL}
                            className="absolute inset-0 rounded-[6px] bg-[#513817]"
                          />
                        )}
                        <span className="relative z-10">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                <span className="font-mono text-xs font-medium text-[#806B6D]">
                  {filtered.length}/{ALL_BLUEPRINTS.length}
                </span>
              </div>
            </div>
          </div>

          {/* Warm Cream Category Rail with Shared-Layout Active Pill */}
          <div className="flex items-center gap-3">
            <div
              ref={carouselRef}
              className="flex flex-1 items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
            >
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                const IconComp =
                  (cat.icon && CATEGORY_ICONS[cat.icon]) ||
                  CATEGORY_ICONS[cat.id] ||
                  Layers;
                const isContiguous = cat.id === 'contiguous';
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setVisibleLimit(36);
                    }}
                    className={`relative shrink-0 flex items-center gap-2 rounded-[6px] border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? isContiguous
                          ? 'text-white border-[#2D6A4F]'
                          : 'text-[#FFF8EA] border-[#513817]'
                        : isContiguous
                        ? 'bg-[#EDF4EF] text-[#2D6A4F] border-[#2D6A4F]/35 hover:border-[#2D6A4F] hover:bg-[#E2EFE6]'
                        : 'bg-[#FFF8EA] text-[#4B2D36] border-[#D9CEB8] hover:border-[#B54827] hover:text-[#B54827]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="categoryRailPill"
                        transition={SPRING_PILL}
                        className={`absolute inset-0 rounded-[5px] shadow-xs ${
                          isContiguous ? 'bg-[#2D6A4F]' : 'bg-[#513817]'
                        }`}
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-2">
                      <IconComp className="w-3.5 h-3.5 shrink-0 opacity-90" />
                      <span>{cat.label}</span>
                      <span className="font-mono text-[10px] opacity-80">{cat.count}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-1 shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => scrollCarousel(-1)}
                aria-label="Scroll categories left"
                className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#D9CEB8] bg-[#FFF8EA] text-[#4B2D36] hover:border-[#B54827] hover:text-[#B54827] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => scrollCarousel(1)}
                aria-label="Scroll categories right"
                className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[#D9CEB8] bg-[#FFF8EA] text-[#4B2D36] hover:border-[#B54827] hover:text-[#B54827] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[#D9CEB8]">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-[6px] border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                showFilters || activeFilterCount > 0
                  ? 'border-[#B54827] bg-[#B54827] text-white'
                  : 'border-[#D9CEB8] bg-[#FFF8EA] text-[#4B2D36] hover:border-[#B54827]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
              {activeFilterCount > 0 && (
                <span className="flex h-4 min-w-[16px] items-center justify-center rounded bg-[#FFF8EA] px-1 font-mono text-[10px] font-semibold text-[#B54827]">
                  {activeFilterCount}
                </span>
              )}
            </motion.button>

            {quickStyleChips.map((st) => {
              const active = styleFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStyleFilter(active ? 'All' : st)}
                  className={`hidden md:inline-flex rounded-[6px] border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-[#B54827] bg-[#B54827] text-white font-semibold'
                      : 'border-[#D9CEB8] bg-[#FFF8EA] text-[#4B2D36] hover:border-[#B54827] hover:text-[#B54827]'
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
                className="ml-auto inline-flex items-center gap-1 rounded-[6px] px-3 py-1 text-xs font-semibold text-[#B54827] hover:bg-[#F1E8D5] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Clear all
              </button>
            )}
          </div>

          {/* Smooth AnimatePresence Accordion Filter Drawer */}
          <AnimatePresence initial={false}>
            {showFilters && (
              <motion.div
                key="filter-drawer"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={EASE_ATELIER}
                className="overflow-hidden"
              >
                <div className="atelier-surface rounded-[14px] p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {/* Lens Switcher with Shared-Layout Pill */}
                    <div className="flex items-center gap-1 rounded-[8px] border border-[#D9CEB8] bg-[#F1E8D5] p-0.5">
                      {(
                        [
                          ['style', 'Style'],
                          ['biome', 'Biome'],
                          ['size', 'Scale'],
                        ] as const
                      ).map(([id, label]) => {
                        const active = activeLens === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setActiveLens(id)}
                            className={`relative rounded-[6px] px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'text-[#FFF8EA]'
                                : 'text-[#4B2D36] hover:text-[#B54827]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="filterLensPill"
                                transition={SPRING_PILL}
                                className="absolute inset-0 rounded-[6px] bg-[#513817]"
                              />
                            )}
                            <span className="relative z-10">{label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-medium text-[#806B6D] mr-1">
                        Difficulty
                      </span>
                      {FILTER_DIFFICULTIES.map((df) => (
                        <button
                          key={df}
                          type="button"
                          onClick={() => setDiffFilter(df)}
                          className={`rounded-[6px] border px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            diffFilter === df
                              ? 'bg-[#513817] text-[#FFF8EA] border-[#513817]'
                              : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] hover:border-[#B54827]'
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
                          className={`rounded-[6px] border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                            styleFilter === st
                              ? 'bg-[#B54827] text-white border-[#B54827] font-semibold'
                              : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] hover:border-[#B54827] hover:text-[#B54827]'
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
                          className={`rounded-[6px] border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                            biomeFilter === bm
                              ? 'bg-[#B54827] text-white border-[#B54827] font-semibold'
                              : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] hover:border-[#B54827] hover:text-[#B54827]'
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
                          className={`rounded-[6px] border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                            sizeFilter === sz
                              ? 'bg-[#B54827] text-white border-[#B54827] font-semibold'
                              : 'border-[#D9CEB8] bg-[#F8F3E7] text-[#4B2D36] hover:border-[#B54827] hover:text-[#B54827]'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Blueprint Card Grid */}
          {filtered.length === 0 ? (
            <div className="atelier-surface rounded-[14px] py-20 text-center space-y-3">
              <p className="font-display text-lg font-bold text-[#4B2D36]">
                No blueprints match those filters
              </p>
              <p className="text-xs text-[#806B6D]">
                Clear your search or active filters to return to the full {ALL_BLUEPRINTS.length}
                -build 1-of-1 index.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="atelier-btn-terracotta mt-2 rounded-[6px] px-5 py-2 text-xs font-semibold cursor-pointer"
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
                {filtered.slice(0, visibleLimit).map((bp, idx) => {
                  const m = metricsMap.get(bp.id)!;
                  const saved = Boolean(bookmarks[bp.id]);
                  const isContiguous = bp.category === 'contiguous';
                  const isBrictora = bp.id.startsWith('bric');

                  return (
                    <motion.article
                      key={bp.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.985 }}
                      transition={{
                        ...SPRING_CARD,
                        delay: Math.min(idx, 11) * 0.022,
                      }}
                      onMouseMove={handleSpotlightMove}
                      className="atelier-card group relative flex flex-col rounded-[14px] overflow-hidden"
                    >
                      {/* Warm Espresso-Slate Museum Plinth for Crisp Voxel Contrast */}
                      <div
                        onClick={() => onSelectBuild(bp)}
                        className="relative aspect-[16/10] w-full atelier-plinth overflow-hidden cursor-pointer border-b border-[#D9CEB8]"
                      >
                        <IsometricThumbnail
                          meta={bp}
                          paletteId="original"
                          width={420}
                          height={262}
                        />

                        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] font-medium text-[#F8F3E7] bg-[#161211]/85 border border-[#F8F3E7]/18 rounded-[5px] px-1.5 py-0.5 tracking-wider">
                            #{String(bp.index).padStart(3, '0')}
                          </span>
                          {isBrictora ? (
                            <span className="font-mono text-[9.5px] font-semibold text-[#FFF8EA] bg-[#B54827] border border-[#F5D6BA]/30 rounded-[5px] px-1.5 py-0.5">
                              Brictora · 1-of-1
                            </span>
                          ) : (
                            <span className="font-mono text-[9.5px] font-medium text-[#F5D6BA] bg-[#161211]/80 border border-[#F8F3E7]/16 rounded-[5px] px-1.5 py-0.5">
                              1-of-1
                            </span>
                          )}
                          {isContiguous && (
                            <span className="font-mono text-[9.5px] font-semibold text-white bg-[#2D6A4F] rounded-[5px] px-1.5 py-0.5">
                              Connected
                            </span>
                          )}
                        </div>

                        {/* Smooth slide-up Kiln Terracotta hover bar */}
                        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                          <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#B54827] px-3 py-1 text-[10px] font-semibold text-white shadow">
                            Open 3D Blueprint
                            <ArrowUpRight className="w-3 h-3" />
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
                        className={`absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-[6px] border backdrop-blur-md transition-all cursor-pointer ${
                          saved
                            ? 'bg-[#B54827] border-[#B54827] text-white'
                            : 'bg-[#161211]/75 border-[#F8F3E7]/22 text-[#F8F3E7] opacity-0 group-hover:opacity-100 hover:bg-[#B54827] hover:border-[#B54827]'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
                      </button>

                      {/* Warm Cream Card Details */}
                      <button
                        type="button"
                        onClick={() => onSelectBuild(bp)}
                        className="flex flex-1 flex-col p-4 sm:p-5 text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[11px] font-semibold text-[#806B6D] truncate">
                            {bp.style} · {bp.biome}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {m.swatches.map((hex, i) => (
                              <span
                                key={i}
                                className="h-2.5 w-2.5 rounded-[2px] border border-[#4B2D36]/20"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </div>
                        </div>

                        <h3 className="font-display text-[16px] font-bold text-[#4B2D36] truncate group-hover:text-[#B54827] transition-colors">
                          {bp.name}
                        </h3>

                        <p className="text-xs text-[#806B6D] line-clamp-2 mt-1.5 leading-relaxed">
                          {bp.description}
                        </p>

                        <div className="mt-auto pt-4 flex items-center justify-between gap-2 text-[11px] text-[#806B6D] border-t border-[#D9CEB8]">
                          <div className="flex items-center gap-2 font-mono">
                            <span className="text-[#4B2D36] font-semibold">
                              {m.w}×{m.h}×{m.d}
                            </span>
                            <span>{m.total.toLocaleString()} blk</span>
                          </div>
                          <DifficultyCraftPill difficulty={bp.difficulty} />
                        </div>
                      </button>
                    </motion.article>
                  );
                })}
              </div>

              {filtered.length > visibleLimit && (
                <div className="flex justify-center pt-6">
                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    transition={SPRING_PILL}
                    onClick={() => setVisibleLimit((n) => n + 36)}
                    className="atelier-btn-vellum rounded-[6px] px-7 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    Load more blueprints ({filtered.length - visibleLimit} remaining)
                  </motion.button>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      {/* === FLOATING SCROLL-TO-TOP CAPSULE (AFTER 800PX) === */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            key="scroll-top-capsule"
            type="button"
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.92 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_PILL}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Return to top of monograph"
            className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#D9CEB8] bg-[#FFF8EA]/95 backdrop-blur-md px-3.5 py-2 text-xs font-semibold text-[#4B2D36] hover:border-[#B54827] hover:text-[#B54827] shadow-[0_14px_30px_-10px_rgba(75,45,54,0.32)] cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5 text-[#B54827]" />
            <span>Top</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ================================================================
          SECTION 5: WARM VELLUM ATELIER FOOTER
         ================================================================ */}
      <footer className="border-t border-[#D9CEB8] bg-[#F1E8D5]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-7 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-[6px] bg-[#FFF8EA] border border-[#D9CEB8]">
                <BlockIsoIcon def={grassBlockDef} size={20} />
              </span>
              <span className="font-display text-base font-bold text-[#4B2D36]">
                CraftBlueprint 3D
              </span>
            </div>
            <p className="text-xs text-[#806B6D] max-w-sm leading-relaxed">
              {ALL_BLUEPRINTS.length} 1-of-1 procedurally engineered Minecraft architectures, Brictora showcases, contiguous multi-house compounds, 32 live 3D biomes, and step-by-step survival plans.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[#513817]">
            <button
              type="button"
              onClick={() => jumpToCollection('contiguous')}
              className="text-[#2D6A4F] hover:text-[#1F4E3A] transition-colors cursor-pointer"
            >
              Contiguous Villages
            </button>
            <button
              type="button"
              onClick={() => jumpToCollection('modern')}
              className="hover:text-[#B54827] transition-colors cursor-pointer"
            >
              Mansions & Villas
            </button>
            <button
              type="button"
              onClick={() => jumpToCollection('underground')}
              className="hover:text-[#B54827] transition-colors cursor-pointer"
            >
              Cave Houses
            </button>
            <button
              type="button"
              onClick={() => jumpToCollection('cottages')}
              className="hover:text-[#B54827] transition-colors cursor-pointer"
            >
              Treehouses & Isles
            </button>
            <button
              type="button"
              onClick={() => jumpToCollection('medieval')}
              className="hover:text-[#B54827] transition-colors cursor-pointer"
            >
              Ryokans & Keeps
            </button>
            <a
              href="https://github.com/Huzaifa1474/Minecraft-Blueprints"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#4B2D36] hover:text-[#B54827] transition-colors"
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
