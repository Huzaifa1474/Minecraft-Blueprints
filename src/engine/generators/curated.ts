import { BlueprintMeta } from '../types';
import { StyleSpec, VoxelBuilder, createRng } from '../builder';

const CURATED_STYLES: Record<string, Partial<StyleSpec>> = {
  amsterdam_canal: {
    foundation: 'stone_bricks',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'bricks',
    wallAlt: 'white_terracotta',
    trim: 'white_concrete',
    trimSlab: 'quartz_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'white_concrete',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'oak_planks',
    accent: 'terracotta',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    ground: 'stone_bricks',
  },
  cinque_terre: {
    foundation: 'stone',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'white_terracotta',
    wallAlt: 'terracotta',
    trim: 'sandstone',
    trimSlab: 'sandstone_slab',
    pillar: 'stripped_oak_log',
    roof: 'bricks',
    roofStair: 'brick_stairs',
    roofSlab: 'sandstone_slab',
    roofTrim: 'sandstone',
    roofTrimStair: 'sandstone_stairs',
    roofTrimSlab: 'sandstone_slab',
    floor: 'birch_planks',
    accent: 'red_terracotta',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    ground: 'grass_block',
  },
  rivendell_gorge: {
    foundation: 'cobbled_deepslate',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'diorite',
    wallAlt: 'oak_planks',
    trim: 'stripped_spruce_log',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    accent: 'mossy_cobblestone',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    ground: 'grass_block',
  },
  guild_courtyard: {
    foundation: 'stone_bricks',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'diorite',
    wallAlt: 'white_terracotta',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'oak_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    ground: 'grass_block',
  },
  canopy_kingdom: {
    foundation: 'moss_block',
    wall: 'oak_planks',
    wallAlt: 'spruce_planks',
    trim: 'stripped_oak_log',
    trimSlab: 'spruce_slab',
    pillar: 'oak_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks',
    accent: 'moss_block',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    ground: 'grass_block',
  },
  shiomi_japan: {
    foundation: 'stone_bricks',
    wall: 'white_concrete',
    wallAlt: 'diorite',
    trim: 'crimson_planks',
    trimSlab: 'crimson_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'prismarine_bricks',
    roofTrimStair: 'deepslate_stairs',
    roofTrimSlab: 'deepslate_slab',
    floor: 'bamboo_planks',
    accent: 'crimson_stem',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'gravel',
    foliage: 'cherry_leaves',
    light: 'lantern',
    carpet: 'carpet_cream',
    ground: 'grass_block',
  },
  skybridge_noir: {
    foundation: 'basalt_pillar',
    wall: 'white_concrete',
    wallAlt: 'gray_concrete',
    trim: 'stripped_spruce_log',
    trimSlab: 'quartz_slab',
    pillar: 'quartz_pillar',
    roof: 'quartz_block',
    roofStair: 'quartz_stairs',
    roofSlab: 'quartz_slab',
    roofTrim: 'gray_concrete',
    roofTrimStair: 'deepslate_stairs',
    roofTrimSlab: 'deepslate_slab',
    floor: 'birch_planks',
    accent: 'sea_lantern',
    glass: 'tinted_glass',
    fence: 'iron_bars',
    path: 'quartz_block',
    foliage: 'oak_leaves',
    light: 'sea_lantern',
    carpet: 'carpet_cream',
    ground: 'grass_block',
  },
  survival_cloister: {
    foundation: 'stone_bricks',
    wall: 'oak_planks',
    wallAlt: 'diorite',
    trim: 'stripped_oak_log',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'copper_block',
    roofTrimStair: 'copper_stairs',
    roofTrimSlab: 'copper_slab',
    floor: 'oak_planks',
    accent: 'mud_bricks',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    ground: 'grass_block',
  },
  fallingwater: {
    foundation: 'tuff_bricks',
    wall: 'quartz_block',
    wallAlt: 'white_concrete',
    trim: 'stripped_spruce_log',
    trimSlab: 'quartz_slab',
    pillar: 'dark_oak_planks',
    roof: 'quartz_block',
    roofStair: 'quartz_stairs',
    roofSlab: 'quartz_slab',
    roofTrim: 'white_concrete',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'dark_oak_planks',
    accent: 'andesite',
    glass: 'tinted_glass',
    fence: 'iron_bars',
    path: 'stone_bricks',
    foliage: 'azalea_leaves',
    light: 'sea_lantern',
    carpet: 'carpet_cream',
    ground: 'grass_block',
  },
  botanical_manor: {
    foundation: 'mossy_cobblestone',
    wall: 'diorite',
    wallAlt: 'white_terracotta',
    trim: 'stripped_oak_log',
    trimSlab: 'spruce_slab',
    pillar: 'oak_log',
    roof: 'dark_oak_planks',
    roofStair: 'dark_oak_stairs',
    roofSlab: 'dark_oak_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'oak_planks',
    accent: 'mud_bricks',
    glass: 'glass_pane',
    fence: 'oak_fence',
    path: 'gravel',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_emerald',
    ground: 'grass_block',
  },
  timber_deepslate: {
    foundation: 'cobbled_deepslate',
    foundationStair: 'deepslate_stairs',
    foundationSlab: 'deepslate_slab',
    wall: 'diorite',
    wallAlt: 'oak_planks',
    trim: 'stripped_spruce_log',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    accent: 'deepslate_bricks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'cobblestone',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    ground: 'grass_block',
  },
  nordic_aframe: {
    foundation: 'stone_bricks',
    wall: 'spruce_planks',
    wallAlt: 'stripped_spruce_log',
    trim: 'basalt_pillar',
    trimSlab: 'spruce_slab',
    pillar: 'spruce_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'snow_block',
    roofTrimStair: 'cobble_stairs',
    roofTrimSlab: 'deepslate_slab',
    floor: 'oak_planks',
    accent: 'andesite',
    glass: 'glass_block',
    fence: 'spruce_fence',
    path: 'gravel',
    foliage: 'spruce_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    ground: 'snow_block',
  },
  amalfi_coastal: {
    foundation: 'cut_sandstone',
    wall: 'white_concrete',
    wallAlt: 'sandstone',
    trim: 'terracotta',
    trimSlab: 'sandstone_slab',
    pillar: 'quartz_pillar',
    roof: 'bricks',
    roofStair: 'brick_stairs',
    roofSlab: 'sandstone_slab',
    roofTrim: 'red_terracotta',
    roofTrimStair: 'mud_brick_stairs',
    roofTrimSlab: 'sandstone_slab',
    floor: 'birch_planks',
    accent: 'copper_block',
    glass: 'cyan_glass',
    fence: 'oak_fence',
    path: 'sandstone',
    foliage: 'oak_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    ground: 'sand',
  },
  copper_apothecary: {
    foundation: 'cobbled_deepslate',
    wall: 'diorite',
    wallAlt: 'white_terracotta',
    trim: 'spruce_planks',
    trimSlab: 'spruce_slab',
    pillar: 'dark_oak_log',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'copper_warm',
    roofTrimStair: 'copper_stairs',
    roofTrimSlab: 'copper_slab',
    floor: 'spruce_planks',
    accent: 'amethyst_block',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'soul_lantern',
    carpet: 'carpet_blue',
    ground: 'grass_block',
  },
};

export function generateCurated(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const styleKey = String(meta.params.styleKey || 'amsterdam_canal');
  const b = new VoxelBuilder(CURATED_STYLES[styleKey] || CURATED_STYLES.amsterdam_canal);
  const arch = meta.archetype;
  const variant = Number(meta.params.variant || 0);

  // =========================================================================
  // 1. CONTIGUOUS EUROPEAN CANAL TOWNHOUSE ROW (3-4 Linked Waterfront Houses)
  // =========================================================================
  if (arch === 'contiguous_canal_row') {
    const houseCount = variant === 2 ? 3 : 4;
    const widths =
      variant === 0
        ? [7, 6, 7, 6]
        : variant === 1
        ? [6, 7, 6, 7]
        : variant === 2
        ? [8, 7, 8]
        : [7, 7, 6, 6];
    const totalW = widths.reduce((a, c) => a + c, 0) - (houseCount - 1);
    const startX = -Math.floor(totalW / 2);
    const baseD = 9;

    const paletteSets = [
      // Amsterdam classic
      [
        { wall: 'bricks', alt: ['terracotta', 'bricks'], trim: 'white_concrete', roof: 'deepslate_stairs', cap: 'quartz_slab', pillar: 'dark_oak_log', h: 12, zOff: 0, roofType: 'stepped' },
        { wall: 'terracotta', alt: ['white_terracotta'], trim: 'dark_oak_planks', roof: 'spruce_stairs', cap: 'spruce_slab', pillar: 'spruce_log', h: 10, zOff: -1, roofType: 'gabled' },
        { wall: 'sandstone', alt: ['diorite'], trim: 'copper_block', roof: 'copper_stairs', cap: 'copper_slab', pillar: 'birch_log', h: 13, zOff: 0, roofType: 'stepped' },
        { wall: 'tuff_bricks', alt: ['deepslate_bricks'], trim: 'stripped_spruce_log', roof: 'red_nether_stairs', cap: 'stone_brick_slab', pillar: 'spruce_log', h: 11, zOff: -1, roofType: 'gambrel' },
      ],
      // Bruges medieval brick & plaster
      [
        { wall: 'white_terracotta', alt: ['diorite'], trim: 'bricks', roof: 'brick_stairs', cap: 'sandstone_slab', pillar: 'dark_oak_log', h: 11, zOff: -1, roofType: 'stepped' },
        { wall: 'bricks', alt: ['red_terracotta'], trim: 'sandstone', roof: 'deepslate_stairs', cap: 'stone_brick_slab', pillar: 'spruce_log', h: 13, zOff: 0, roofType: 'gabled' },
        { wall: 'mud_bricks', alt: ['terracotta'], trim: 'white_concrete', roof: 'spruce_stairs', cap: 'quartz_slab', pillar: 'oak_log', h: 10, zOff: -1, roofType: 'stepped' },
        { wall: 'diorite', alt: ['white_concrete'], trim: 'deepslate_tiles', roof: 'deepslate_stairs', cap: 'deepslate_slab', pillar: 'dark_oak_log', h: 12, zOff: 0, roofType: 'gambrel' },
      ],
      // Venice grand pastel palazzos (3 wider houses)
      [
        { wall: 'white_terracotta', alt: ['sandstone'], trim: 'quartz_block', roof: 'brick_stairs', cap: 'quartz_slab', pillar: 'quartz_pillar', h: 12, zOff: 0, roofType: 'hip' },
        { wall: 'terracotta', alt: ['red_terracotta'], trim: 'white_concrete', roof: 'mud_brick_stairs', cap: 'sandstone_slab', pillar: 'stripped_oak_log', h: 14, zOff: -1, roofType: 'stepped' },
        { wall: 'sandstone', alt: ['cut_sandstone'], trim: 'copper_block', roof: 'copper_stairs', cap: 'copper_slab', pillar: 'quartz_pillar', h: 11, zOff: 0, roofType: 'gabled' },
      ],
      // Nordic Fjord Wharf Row (Bryggen Bergen style)
      [
        { wall: 'red_terracotta', alt: ['mangrove_planks'], trim: 'white_concrete', roof: 'deepslate_stairs', cap: 'deepslate_slab', pillar: 'spruce_log', h: 11, zOff: 0, roofType: 'gabled' },
        { wall: 'oak_planks', alt: ['stripped_oak_log'], trim: 'dark_oak_planks', roof: 'spruce_stairs', cap: 'spruce_slab', pillar: 'spruce_log', h: 13, zOff: -1, roofType: 'stepped' },
        { wall: 'white_concrete', alt: ['birch_planks'], trim: 'spruce_planks', roof: 'deepslate_stairs', cap: 'quartz_slab', pillar: 'dark_oak_log', h: 10, zOff: 0, roofType: 'gabled' },
        { wall: 'spruce_planks', alt: ['stripped_spruce_log'], trim: 'diorite', roof: 'copper_stairs', cap: 'copper_slab', pillar: 'dark_oak_log', h: 12, zOff: -1, roofType: 'stepped' },
      ],
    ];
    const rowSpecs = paletteSets[variant % paletteSets.length];

    // Phase 1: Shared stone-brick canal quay promenade + sunken waterway channel
    b.phase(1);
    b.fill(startX - 2, 0, -baseD - 1, startX + totalW + 2, 0, 7, 'stone_bricks', { role: 'foundation' });
    b.fill(startX - 2, 0, 2, startX + totalW + 2, 0, 6, 'water');
    b.fill(startX - 2, 1, -baseD, startX + totalW + 2, 1, 1, 'stone_bricks', { role: 'foundation' });
    // Canal quay edge coping slabs
    for (let x = startX - 2; x <= startX + totalW + 2; x++) {
      b.set(x, 1, 2, (x + variant) % 3 === 0 ? 'cracked_stone_bricks' : 'stone_bricks', { role: 'foundation' });
    }

    // Build each contiguous townhouse wall-to-wall with shared party walls
    let curX = startX;
    for (let i = 0; i < houseCount; i++) {
      const hw = widths[i];
      const spec = rowSpecs[i % rowSpecs.length];
      const hx1 = curX;
      const hx2 = curX + hw - 1;
      const hzFront = spec.zOff;
      const hzBack = hzFront - baseD + 1;
      const roofY = spec.h;

      // Phase 1: Heavy masonry ground plinth per house
      b.phase(1);
      b.fill(hx1, 1, hzBack, hx2, 2, hzFront, i % 2 === 0 ? 'stone_bricks' : 'cobbled_deepslate', { role: 'foundation' });
      b.clear(hx1 + 1, 2, hzBack + 1, hx2 - 1, 2, hzFront - 1);

      // Phase 2: 3-story timber floors
      b.phase(2);
      b.fill(hx1 + 1, 1, hzBack + 1, hx2 - 1, 1, hzFront - 1, 'oak_planks', { role: 'floor' });
      b.fill(hx1 + 1, 5, hzBack + 1, hx2 - 1, 5, hzFront - 1, 'oak_planks', { role: 'floor' });
      b.fill(hx1 + 1, 9, hzBack + 1, hx2 - 1, 9, hzFront - 1, 'spruce_planks', { role: 'floor' });

      // Phase 3: Textured facade walls sharing party walls (hx1/hx2 overlap by 1 block)
      b.phase(3);
      b.texturedWallBox(hx1, 3, hzBack, hx2, roofY - 1, hzFront, spec.wall, spec.alt, spec.pillar, rng, {
        role: 'wall',
      });
      // Contrasting horizontal cornice bands between floors
      for (let x = hx1; x <= hx2; x++) {
        b.set(x, 5, hzFront, spec.trim, { role: 'trim', exteriorWall: true });
        b.set(x, 9, hzFront, spec.trim, { role: 'trim', exteriorWall: true });
      }
      // Ground doorway + recessed upper canal windows with shutters & planters
      const doorX = hx1 + Math.floor(hw / 2);
      b.doorway(doorX, 2, hzFront, 'south', true, true);
      b.recessedWindow(hx1 + 2, 6, hzFront, Math.max(2, hw - 4), 2, 'x', 'south', {
        sillBlock: 'stone_brick_stairs',
        flowerBlock: i % 2 === 0 ? 'flower_red' : 'flower_gold',
      });
      if (roofY >= 12) {
        b.recessedWindow(hx1 + 2, 10, hzFront, Math.max(2, hw - 4), 1, 'x', 'south', {
          sillBlock: 'quartz_slab',
          withPlanter: false,
        });
      }

      // Phase 4: Alternating roof silhouette across the contiguous row!
      b.style.roofStair = spec.roof;
      b.style.roofTrimSlab = spec.cap;
      if (spec.roofType === 'stepped') {
        b.steppedGableRoof(hx1, roofY, hzBack, hx2, hzFront, 'z', spec.wall, spec.cap, true);
      } else if (spec.roofType === 'gambrel') {
        b.gambrelRoof(hx1, roofY, hzBack, hx2, hzFront, 'z');
      } else if (spec.roofType === 'hip') {
        b.hipRoof(hx1, roofY, hzBack, hx2, hzFront, 0);
      } else {
        b.gabledRoof(hx1, roofY, hzBack, hx2, hzFront, 'z', 0, false);
      }

      // Phase 5: Off-center smoking chimney & waterfront mooring dock posts
      b.chimney(hx1 + 1, roofY, roofY + 4, hzBack + 2);
      b.phase(5);
      b.set(hx1 + 1, 1, 2, 'spruce_fence', { role: 'fence' });
      b.set(hx1 + 1, 2, 2, 'lantern', { role: 'light', half: 'bottom' });

      // Phase 6: Furnished interiors across ground & 2nd floor
      b.furnishRoom(hx1 + 1, 1, hzBack + 1, hx2 - 1, hzFront - 1, rng, { bed: false });
      b.furnishRoom(hx1 + 1, 5, hzBack + 1, hx2 - 1, hzFront - 1, rng, { kitchen: false });

      curX = hx2; // Exact shared party wall!
    }

    // Central arched stone canal footbridge crossing the front waterway!
    const bridgeX = variant % 2 === 0 ? -3 : 1;
    b.phase(1);
    for (let z = 1; z <= 7; z++) {
      const u = (z - 4) / 3;
      const yDeck = 2 + Math.round((1 - u * u) * 1.4);
      for (let x = bridgeX; x <= bridgeX + 2; x++) {
        b.set(x, yDeck, z, 'stone_brick_slab', { phase: 2, role: 'path', half: 'bottom' });
        if (x === bridgeX || x === bridgeX + 2) {
          b.set(x, yDeck + 1, z, 'iron_bars', { phase: 5, role: 'fence' });
        }
      }
    }
    b.set(bridgeX, 5, 4, 'lantern', { phase: 5, role: 'light', half: 'bottom' });
    b.set(bridgeX + 2, 5, 4, 'lantern', { phase: 5, role: 'light', half: 'bottom' });
    return b;
  }

  // =========================================================================
  // 2. TERRACED HILLSIDE ROW HOUSES (Cinque Terre / Santorini Stepped Cluster)
  // =========================================================================
  if (arch === 'terraced_hillside_row') {
    const stepDir = variant % 2 === 0 ? 1 : -1;
    const count = 4;
    const unitW = 6;
    const unitD = 8;
    const startX = -11;
    const palettes = [
      ['white_terracotta', 'terracotta', 'sandstone', 'red_terracotta'], // Cinque Terre
      ['white_concrete', 'diorite', 'white_concrete', 'sandstone'],      // Santorini
      ['spruce_planks', 'diorite', 'oak_planks', 'white_terracotta'],    // Alpine Slope
      ['sandstone', 'terracotta', 'white_terracotta', 'mud_bricks'],     // Tuscan Ridge
    ][variant % 4];
    const roofStairs = ['brick_stairs', 'copper_stairs', 'deepslate_stairs', 'mud_brick_stairs'][variant % 4];
    const cliffMat = variant === 1 ? 'diorite' : variant === 2 ? 'cobbled_deepslate' : 'stone';

    // Phase 1: Sloping terraced cliff bedrock & shared stone retaining walls
    b.phase(1);
    for (let i = 0; i < count; i++) {
      const idx = stepDir > 0 ? i : count - 1 - i;
      const baseY = 1 + idx * 3;
      const hx1 = startX + i * unitW;
      const hx2 = hx1 + unitW;
      const hz1 = -5 - idx;
      const hz2 = hz1 + unitD;

      // Sculpted rocky slope beneath & behind each house
      b.fill(hx1 - 1, 0, hz1 - 2, hx2 + 1, baseY, hz2 + 3, cliffMat, { role: 'foundation' });
      b.fill(hx1 - 1, baseY, hz1 - 2, hx2 + 1, baseY, hz1 - 1, variant === 2 ? 'snow_block' : 'grass_block');
      // Stepped outdoor stone stair-alley running along the front!
      for (let x = hx1; x <= hx2; x++) {
        b.set(x, baseY, hz2 + 1, 'stone_bricks', { role: 'path' });
        b.set(x, baseY, hz2 + 2, 'cobblestone', { role: 'path' });
      }
      if (i > 0) {
        const stairX = stepDir > 0 ? hx1 : hx2;
        for (let s = 0; s < 3; s++) {
          b.set(stairX, baseY - s, hz2 + 1 + (s % 2), 'stone_brick_stairs', {
            phase: 2,
            role: 'path',
            facing: stepDir > 0 ? 'east' : 'west',
          });
        }
      }

      // Phase 2: Interior floors & rooftop sun-terrace deck
      b.phase(2);
      b.fill(hx1 + 1, baseY, hz1 + 1, hx2 - 1, baseY, hz2 - 1, b.style.floor, { role: 'floor' });
      b.fill(hx1 + 1, baseY + 4, hz1 + 1, hx2 - 1, baseY + 4, hz2 - 1, b.style.floor, { role: 'floor' });

      // Phase 3: Warm stepped coastal walls sharing thick party retaining walls
      const wallMat = palettes[i % palettes.length];
      const hFloors = i % 2 === 0 ? 7 : 6;
      b.texturedWallBox(hx1, baseY + 1, hz1, hx2, baseY + hFloors, hz2, wallMat, ['diorite', wallMat], b.style.pillar, rng, {
        role: 'wall',
      });
      b.doorway(hx1 + 3, baseY + 1, hz2, 'south', true, false);
      b.recessedWindow(hx1 + 2, baseY + 5, hz2, 2, 2, 'x', 'south', {
        glassBlock: variant === 1 ? 'cyan_glass' : 'glass_pane',
        sillBlock: 'sandstone_stairs',
        flowerBlock: i % 2 === 0 ? 'flower_red' : 'flower_blue',
      });

      // Phase 4: Alternate flat garden-patio roofs (accessible by uphill neighbor!) & low clay hip roofs
      b.style.roofStair = roofStairs;
      if (i % 2 === 0 && i < count - 1) {
        // Flat rooftop terrace serving as the adjacent uphill house's sunlit garden balcony!
        b.flatModernRoof(hx1, baseY + hFloors + 1, hz1, hx2, hz2, 0, false);
        b.phase(5);
        for (let x = hx1; x <= hx2; x++) b.set(x, baseY + hFloors + 2, hz2, b.style.fence, { role: 'fence' });
        b.set(hx1 + 1, baseY + hFloors + 2, hz2 - 1, 'azalea_leaves');
        b.set(hx2 - 1, baseY + hFloors + 2, hz2 - 1, 'flower_gold');
      } else {
        b.hipRoof(hx1, baseY + hFloors + 1, hz1, hx2, hz2, 1);
      }

      // Phase 5: Hanging lantern chain spans & cascading foliage
      b.phase(5);
      b.set(hx1 + 1, baseY + 1, hz2 + 2, 'azalea_leaves');
      if (i < count - 1) {
        for (let cx = hx2 - 1; cx <= hx2 + 1; cx++) {
          b.set(cx, baseY + 6, hz2 + 1, 'chain');
        }
        b.set(hx2, baseY + 5, hz2 + 1, 'lantern', { role: 'light', half: 'top' });
      }

      // Phase 6: Interior per terraced home
      b.furnishRoom(hx1 + 1, baseY, hz1 + 1, hx2 - 1, hz2 - 1, rng);
    }
    return b;
  }

  // =========================================================================
  // 3. BRIDGE-LINKED TWIN CLIFF VILLAS (Ponte Vecchio / Rivendell Gorge)
  // =========================================================================
  if (arch === 'bridge_twin_villas') {
    const gorgeHalfW = 4 + (variant % 2); // 4 or 5 blocks half-span
    const cliffY = 5 + (variant % 2);
    const westX2 = -gorgeHalfW;
    const westX1 = westX2 - 8;
    const eastX1 = gorgeHalfW;
    const eastX2 = eastX1 + 8;
    const isSakura = variant === 3;
    const isAlpine = variant === 2;
    const cliffStone = isAlpine ? 'cobbled_deepslate' : 'stone';
    const leafMat = isSakura ? 'cherry_leaves' : isAlpine ? 'spruce_leaves' : 'oak_leaves';

    // Phase 1: Deep turquoise river gorge flanked by twin rocky cliff piers
    b.phase(1);
    b.fill(westX1 - 2, 0, -7, eastX2 + 2, 0, 7, 'stone');
    b.fill(-gorgeHalfW - 1, 0, -7, gorgeHalfW + 1, 0, 7, 'water');
    b.fill(-gorgeHalfW, 1, -7, gorgeHalfW, 1, 7, 'water');
    // Left & right cliff promontories rising to cliffY
    b.fill(westX1 - 1, 1, -6, westX2, cliffY, 6, cliffStone, { role: 'foundation' });
    b.fill(eastX1, 1, -6, eastX2 + 1, cliffY, 6, cliffStone, { role: 'foundation' });
    b.fill(westX1 - 1, cliffY, -6, westX2, cliffY, 6, isAlpine ? 'snow_block' : 'grass_block');
    b.fill(eastX1, cliffY, -6, eastX2 + 1, cliffY, 6, isAlpine ? 'snow_block' : 'grass_block');
    // Boat landing dock tucked beneath the arch shadow!
    b.phase(2);
    b.fill(-gorgeHalfW + 1, 2, 4, -gorgeHalfW + 3, 2, 6, 'spruce_slab', { half: 'bottom' });

    // West Villa (Taller 2.5-story Bell-Gable Cliff Residence)
    const wH = cliffY + 8;
    b.phase(2);
    b.fill(westX1 + 1, cliffY, -4, westX2 - 1, cliffY, 4, b.style.floor, { role: 'floor' });
    b.fill(westX1 + 1, cliffY + 4, -4, westX2 - 1, cliffY + 4, 4, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.texturedWallBox(westX1, cliffY + 1, -5, westX2, wH, 5, b.style.wall, [b.style.wallAlt, 'diorite'], b.style.pillar, rng, {
      recessed: true,
    });
    b.doorway(westX1 + 4, cliffY + 1, 5, 'south');
    b.recessedWindow(westX1 + 2, cliffY + 5, 5, 4, 2, 'x', 'south');
    b.phase(4);
    b.gabledRoof(westX1, wH + 1, -5, westX2, 5, 'z', 1, true);

    // East Villa (2-story Terraced Balcony Villa)
    const eH = cliffY + 7;
    b.phase(2);
    b.fill(eastX1 + 1, cliffY, -4, eastX2 - 1, cliffY, 4, b.style.floor, { role: 'floor' });
    b.fill(eastX1 + 1, cliffY + 4, -4, eastX2 - 1, cliffY + 4, 4, b.style.floor, { role: 'floor' });
    // Overhanging cliff balcony facing the river gorge
    b.fill(eastX1 - 1, cliffY + 4, 2, eastX2, cliffY + 4, 6, b.style.trim, { role: 'trim' });
    b.phase(3);
    b.texturedWallBox(eastX1, cliffY + 1, -5, eastX2, eH, 5, b.style.wallAlt, [b.style.wall, 'white_terracotta'], b.style.pillar, rng, {
      recessed: true,
    });
    b.doorway(eastX1 + 4, cliffY + 1, 5, 'south');
    b.recessedWindow(eastX1 + 2, cliffY + 5, 5, 3, 2, 'x', 'south');
    b.phase(4);
    if (isSakura) {
      b.pagodaRoof(eastX1, eH + 1, -5, eastX2, 5, 1);
    } else {
      b.gabledRoof(eastX1, eH + 1, -5, eastX2, 5, 'x', 1, false);
    }

    // Signature Inhabited Covered Stone-Arch Bridge connecting floor 2 of both villas!
    const bridgeDeckY = cliffY + 4;
    b.archBridge(westX2, eastX1, bridgeDeckY, 0, 2, 4, {
      stoneMat: 'stone_bricks',
      deckMat: b.style.floor,
      covered: true,
      roofStyle: isSakura ? 'pagoda' : 'gabled',
      withLanterns: true,
    });
    // Open interior doorways from both villas straight onto the covered bridge gallery!
    b.clear(westX2, bridgeDeckY + 1, -1, westX2, bridgeDeckY + 3, 1);
    b.clear(eastX1, bridgeDeckY + 1, -1, eastX1, bridgeDeckY + 3, 1);

    // Phase 5: Balcony railings, chimneys, cliffside trees & lily pads
    b.phase(5);
    for (let x = eastX1 - 1; x <= eastX2; x++) b.set(x, cliffY + 5, 6, b.style.fence, { role: 'fence' });
    b.chimney(westX1 + 2, wH, wH + 5, -3);
    b.tree(westX1 - 1, cliffY, -5, 5, leafMat, isSakura ? 'cherry' : isAlpine ? 'spruce' : 'oak');
    b.tree(eastX2 + 1, cliffY, -4, 5, leafMat, isSakura ? 'cherry' : isAlpine ? 'spruce' : 'oak');
    b.set(0, 2, 5, 'lily_pad');
    b.set(-1, 2, -4, 'lily_pad');

    // Phase 6: Furnished interiors in both villas + bridge reading gallery
    b.furnishRoom(westX1 + 2, cliffY, -3, westX2 - 2, 3, rng);
    b.furnishRoom(eastX1 + 2, cliffY, -3, eastX2 - 2, 3, rng, { kitchen: false });
    b.phase(6);
    b.set(0, bridgeDeckY + 1, -1, 'bookshelf');
    b.set(0, bridgeDeckY + 1, 1, 'table');
    return b;
  }

  // =========================================================================
  // 4. CONNECTED MEDIEVAL COURTYARD GUILD COMPOUND (4-Wing Enclosed Square)
  // =========================================================================
  if (arch === 'medieval_courtyard_compound') {
    const hw = 12;
    const hd = 10;
    const isKeep = variant === 2;
    const isAutumn = variant === 3;
    const mainWall = isKeep ? 'deepslate_bricks' : isAutumn ? 'white_terracotta' : 'diorite';
    const wingRoof = isKeep ? 'blackstone_stairs' : isAutumn ? 'brick_stairs' : 'spruce_stairs';

    // Phase 1: Unified compound stone plinth & cobbled courtyard square
    b.phase(1);
    b.groundPad(-hw - 1, -hd - 1, hw + 1, hd + 2, 0, 'grass_block');
    b.fill(-hw, 1, -hd, hw, 1, hd, 'cobblestone', { role: 'path' });
    b.fill(-hw, 1, -hd, hw, 2, -hd + 6, 'stone_bricks', { role: 'foundation' }); // North Manor Hall
    b.fill(-hw, 1, -hd + 6, -hw + 6, 2, hd - 3, 'stone_bricks', { role: 'foundation' }); // West Forge Wing
    b.fill(hw - 6, 1, -hd + 6, hw, 2, hd - 3, 'stone_bricks', { role: 'foundation' }); // East Library/Spire Wing

    // Phase 2: Interior floors across all wings + central courtyard stone fountain
    b.phase(2);
    b.fill(-hw + 1, 1, -hd + 1, hw - 1, 1, -hd + 5, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, 6, -hd + 1, hw - 1, 6, -hd + 5, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, 1, -hd + 6, -hw + 5, 1, hd - 4, 'cobblestone', { role: 'floor' });
    b.fill(hw - 5, 1, -hd + 6, hw - 1, 1, hd - 4, b.style.floor, { role: 'floor' });
    // Courtyard fountain basin
    b.fill(-2, 1, 0, 2, 1, 4, 'stone_bricks', { role: 'foundation' });
    b.fill(-1, 1, 1, 1, 1, 3, 'water');
    b.set(0, 2, 2, 'stone_wall');
    b.set(0, 3, 2, 'water');

    // Phase 3: 4 Seamlessly Joined Wings!
    // Wing 1 (North): Grand 2-Story Half-Timbered Manor Hall
    b.texturedWallBox(-hw, 3, -hd, hw, 9, -hd + 6, mainWall, ['white_terracotta', 'oak_planks'], b.style.pillar, rng, {
      recessed: true,
    });
    b.doorway(0, 2, -hd + 6, 'south', true, false);
    b.recessedWindow(-7, 7, -hd + 6, 4, 2, 'x', 'south');
    b.recessedWindow(4, 7, -hd + 6, 4, 2, 'x', 'south');

    // Wing 2 (West): Lower Gabled Blacksmith & Workshop Wing (joined seamlessly at NW corner)
    b.texturedWallBox(-hw, 3, -hd + 6, -hw + 6, 6, hd - 3, 'mud_bricks', ['cobblestone', 'oak_planks'], b.style.pillar, rng);
    b.clear(-hw + 1, 2, -hd + 6, -hw + 5, 5, -hd + 6); // Interior passage into North Hall!
    b.doorway(-hw + 6, 2, 1, 'east', true, false);

    // Wing 3 (East): Guild Living Wing + Corner Circular Enchanting/Watch Turret!
    b.texturedWallBox(hw - 6, 3, -hd + 6, hw, 6, hd - 3, mainWall, ['oak_planks'], b.style.pillar, rng);
    b.clear(hw - 5, 2, -hd + 6, hw - 1, 5, -hd + 6); // Interior passage into North Hall!
    b.doorway(hw - 6, 2, 1, 'west', true, false);
    // Corner Turret anchoring SE junction
    b.cylinder(hw - 3, 2, hd - 3, 3.3, 10, isKeep ? 'deepslate_bricks' : 'stone_bricks', true, { phase: 3, exteriorWall: true });

    // Wing 4 (South): Covered Timber Gatehouse Archway closing the courtyard!
    b.fill(-hw, 2, hd - 2, -3, 5, hd, 'stone_bricks', { phase: 3, exteriorWall: true });
    b.fill(3, 2, hd - 2, hw, 5, hd, 'stone_bricks', { phase: 3, exteriorWall: true });
    b.fill(-4, 5, hd - 2, 4, 7, hd, mainWall, { phase: 3, exteriorWall: true });
    b.pillars(-3, 2, hd - 2, 3, 7, hd, b.style.pillar, { phase: 3 });
    b.clear(-2, 2, hd - 2, 2, 4, hd); // Open wagon archway!

    // Phase 4: Interlocking Multi-Pitch Roofs + Turret Spire + Covered Cloister!
    b.gabledRoof(-hw, 10, -hd, hw, -hd + 6, 'x', 1, true);
    b.style.roofStair = wingRoof;
    b.gabledRoof(-hw, 7, -hd + 6, -hw + 6, hd - 3, 'z', 1, false);
    b.gabledRoof(hw - 6, 7, -hd + 6, hw, hd - 3, 'z', 1, false);
    b.gabledRoof(-4, 8, hd - 2, 4, hd, 'x', 1, false);
    b.conicalSpire(hw - 3, 12, hd - 3, 3.8, 6);
    // Continuous sheltered timber cloister connecting the inner courtyard facades
    b.cloisterWalkway(-hw + 6, -hd + 6, hw - 6, hd - 3, 1, {
      floorMat: 'gravel',
      postMat: b.style.fence,
      roofSlab: 'spruce_slab',
    });

    // Phase 5: Blacksmith chimney, courtyard lanterns, flowering hedges & market crates
    b.chimney(-hw + 2, 2, 12, 2);
    b.phase(5);
    b.set(-3, 4, hd + 1, 'lantern', { role: 'light', half: 'top' });
    b.set(3, 4, hd + 1, 'lantern', { role: 'light', half: 'top' });
    b.set(-5, 2, 5, 'barrel');
    b.set(-5, 2, 6, 'hay_block');
    b.set(4, 2, 5, 'azalea_leaves');

    // Phase 6: Specialized Interiors (Manor Hall, Forge, Turret Enchanting)
    b.furnishRoom(-hw + 2, 1, -hd + 2, hw - 2, -hd + 4, rng, { bed: false });
    b.furnishRoom(-hw + 2, 6, -hd + 2, hw - 2, -hd + 4, rng, { kitchen: false });
    b.phase(6);
    b.set(-hw + 2, 2, 0, 'blast_furnace', { facing: 'east' });
    b.set(-hw + 2, 2, 1, 'anvil');
    b.set(-hw + 2, 2, 2, 'cauldron');
    b.set(hw - 3, 2, hd - 3, 'enchanting_table');
    return b;
  }

  // =========================================================================
  // 5. LINKED CANOPY TREEHOUSE VILLAGE (3 Mega-Trees + Catenary Rope Bridges)
  // =========================================================================
  if (arch === 'canopy_treehouse_village') {
    const isSpruce = variant === 1;
    const isSakura = variant === 2;
    const isJungle = variant === 3;
    const trunkMat = isSpruce ? 'spruce_log' : isSakura ? 'cherry_log' : 'oak_log';
    const leafMat = isSpruce ? 'spruce_leaves' : isSakura ? 'cherry_leaves' : isJungle ? 'azalea_leaves' : 'oak_leaves';
    const deckMat = isSakura ? 'cherry_planks' : isSpruce ? 'spruce_planks' : 'oak_planks';
    const slabMat = isSakura ? 'cherry_slab' : isSpruce ? 'spruce_slab' : 'oak_slab';
    const fenceMat = isSakura ? 'cherry_fence' : isSpruce ? 'spruce_fence' : 'oak_fence';

    b.groundPad(-14, -10, 14, 10, 0, 'grass_block');
    // Woodland stream winding under the rope bridges
    b.phase(1);
    for (let z = -9; z <= 9; z++) {
      const rx = Math.round(Math.sin(z * 0.35 + variant) * 2);
      b.set(rx, 0, z, 'water');
      b.set(rx + 1, 0, z, 'water');
    }

    // 3 Sculpted Flared-Root Mega-Trees at staggered elevations!
    const trees = [
      { cx: -8, cz: -2, h: 7, r: 4, kind: 'main' },      // West Main Living Lodge
      { cx: 8, cz: -3, h: 10, r: 3.5, kind: 'lookout' }, // East Raised Enchanting/Lookout Pod
      { cx: 1, cz: 6, h: 5, r: 3, kind: 'botanical' },   // South Lower Botanical/Storage Deck
    ];

    for (const t of trees) {
      // Phase 1: Flared roots + thick organic trunk
      b.phase(1);
      b.cylinder(t.cx, 1, t.cz, 2.2, 2, trunkMat);
      b.cylinder(t.cx, 2, t.cz, 1.4, t.h, trunkMat);
      for (const [dx, dz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) {
        b.set(t.cx + dx, 1, t.cz + dz, 'moss_block');
        b.set(t.cx + Math.sign(dx) * 2, 2, t.cz + Math.sign(dz) * 2, trunkMat);
      }

      // Phase 2: Elevated timber deck wrapping each tree
      const deckY = t.h + 1;
      b.phase(2);
      b.circleFloor(t.cx, deckY, t.cz, t.r + 1.2, deckMat, { role: 'floor' });

      // Phase 3: Treehouse cabin pod
      const cr = Math.floor(t.r);
      b.phase(3);
      if (t.kind === 'botanical') {
        // Open-air botanical greenhouse pergola & storage pod
        b.pillars(t.cx - cr, deckY + 1, t.cz - cr, t.cx + cr, deckY + 4, t.cz + cr, trunkMat);
        b.fill(t.cx - cr, deckY + 4, t.cz - cr, t.cx + cr, deckY + 4, t.cz + cr, 'glass_block', { role: 'glass' });
      } else {
        b.hollowBox(t.cx - cr, deckY + 1, t.cz - cr, t.cx + cr, deckY + 4, t.cz + cr, deckMat, { role: 'wall', exteriorWall: true });
        b.pillars(t.cx - cr, deckY + 1, t.cz - cr, t.cx + cr, deckY + 4, t.cz + cr, trunkMat);
        b.doorway(t.cx, deckY + 1, t.cz + cr, 'south', true, false);
        b.recessedWindow(t.cx - 1, deckY + 2, t.cz - cr, 3, 2, 'x', 'north', { withPlanter: false });
      }

      // Phase 4: Lush multi-tiered leaf canopy dome & peaked roof
      b.phase(4);
      if (t.kind !== 'botanical') {
        b.hipRoof(t.cx - cr, deckY + 5, t.cz - cr, t.cx + cr, t.cz + cr, 1);
      }
      b.dome(t.cx, deckY + 5, t.cz, t.r + 2.4, leafMat, true);
      b.circleFloor(t.cx, deckY + 6, t.cz, t.r + 2.2, leafMat);

      // Phase 5: Perimeter railings & dangling chain lanterns
      b.phase(5);
      for (const [ox, oz] of [[-cr - 1, cr], [cr + 1, cr], [-cr - 1, -cr], [cr + 1, -cr]]) {
        b.set(t.cx + ox, deckY + 1, t.cz + oz, fenceMat, { role: 'fence' });
        b.set(t.cx + ox, deckY - 1, t.cz + oz, 'chain');
        b.set(t.cx + ox, deckY - 2, t.cz + oz, 'lantern', { role: 'light', half: 'top' });
      }

      // Phase 6: Furnished pod interiors
      if (t.kind === 'main') {
        b.furnishRoom(t.cx - cr + 1, deckY, t.cz - cr + 1, t.cx + cr - 1, t.cz + cr - 1, rng);
      } else if (t.kind === 'lookout') {
        b.phase(6);
        b.set(t.cx, deckY + 1, t.cz - 1, 'enchanting_table');
        b.set(t.cx - 2, deckY + 1, t.cz - 2, 'bookshelf');
        b.set(t.cx + 2, deckY + 1, t.cz - 2, 'bookshelf');
      } else {
        b.phase(6);
        b.set(t.cx - 1, deckY + 1, t.cz - 1, 'barrel');
        b.set(t.cx + 1, deckY + 1, t.cz - 1, 'chest', { facing: 'south' });
        b.set(t.cx, deckY + 1, t.cz + 1, 'crafting_table');
      }
    }

    // Spiral ladder / scaffolding entry climbing main trunk
    for (let y = 1; y <= 8; y++) {
      b.set(-8, y, 0, 'scaffolding', { phase: 2 });
    }

    // Two Catenary Suspension Rope Bridges physically stitching all 3 treehouses together!
    b.suspensionBridge(-3, 8, -2, 4, 11, -3, { deckSlab: slabMat, postMat: fenceMat, sag: 1.5, width: 2 });
    b.suspensionBridge(-5, 8, 2, -1, 6, 5, { deckSlab: slabMat, postMat: fenceMat, sag: 1.2, width: 2 });
    b.suspensionBridge(6, 11, 1, 3, 6, 5, { deckSlab: slabMat, postMat: fenceMat, sag: 1.4, width: 2 });
    return b;
  }

  // =========================================================================
  // 6. SHIOMI JAPANESE CONNECTED COMPOUND & KOI BRIDGE PAVILION
  // =========================================================================
  if (arch === 'japanese_koi_compound') {
    const hw = 13;
    const hd = 10;
    const isWinter = variant === 3;
    const isBamboo = variant === 2;
    const accentTrim = isBamboo ? 'bamboo_planks' : 'crimson_stem';
    const leafMat = isWinter ? 'spruce_leaves' : 'cherry_leaves';

    // Phase 1: Walled Japanese compound ground + sunken central koi pond + raked zen gravel
    b.phase(1);
    b.groundPad(-hw - 1, -hd - 1, hw + 1, hd + 2, 0, isWinter ? 'snow_block' : 'grass_block');
    // Central Koi Pond occupying the south-east courtyard
    b.fill(-2, 0, -1, hw - 2, 0, hd - 2, 'water');
    b.fill(-hw + 1, 0, 0, -3, 0, hd - 2, 'gravel'); // Raked zen garden on west

    // Low plastered perimeter compound wall with dark deepslate coping
    b.hollowBox(-hw, 1, -hd, hw, 3, hd, 'white_concrete', { phase: 3, role: 'wall', exteriorWall: true });
    for (let x = -hw; x <= hw; x++) {
      b.set(x, 4, -hd, 'deepslate_slab', { phase: 4, role: 'roof', half: 'bottom' });
      b.set(x, 4, hd, 'deepslate_slab', { phase: 4, role: 'roof', half: 'bottom' });
    }
    for (let z = -hd; z <= hd; z++) {
      b.set(-hw, 4, z, 'deepslate_slab', { phase: 4, role: 'roof', half: 'bottom' });
      b.set(hw, 4, z, 'deepslate_slab', { phase: 4, role: 'roof', half: 'bottom' });
    }

    // Pavilion 1 (North): Grand 2-Tier Shogun Main Hall
    b.phase(1);
    b.fill(-hw + 1, 1, -hd + 1, 4, 1, -3, 'stone_bricks', { role: 'foundation' });
    b.phase(2);
    b.fill(-hw + 2, 1, -hd + 2, 3, 1, -4, 'bamboo_planks', { role: 'floor' });
    b.fill(-hw + 3, 6, -hd + 2, 2, 6, -4, 'bamboo_planks', { role: 'floor' });
    // Deep covered engawa wooden veranda facing the koi pond
    b.fill(-hw + 1, 1, -2, 4, 1, -1, 'stripped_spruce_log', { role: 'floor' });
    b.phase(3);
    b.texturedWallBox(-hw + 1, 2, -hd + 1, 4, 5, -3, 'white_concrete', ['diorite', 'birch_planks'], 'dark_oak_log', rng);
    b.texturedWallBox(-hw + 3, 7, -hd + 2, 2, 9, -4, 'white_concrete', ['diorite'], 'dark_oak_log', rng);
    b.fill(-9, 2, -3, 1, 4, -3, 'glass_pane', { role: 'glass', exteriorWall: true });
    b.doorway(-4, 2, -3, 'south', true, false);
    b.phase(4);
    b.pagodaRoof(-hw + 1, 6, -hd + 1, 4, -3, 2);
    b.pagodaRoof(-hw + 3, 10, -hd + 2, 2, -4, 2);

    // Pavilion 2 (West L-Wing): Attached Sleeping Ryokan seamlessly joined to Main Hall
    b.phase(1);
    b.fill(-hw + 1, 1, -3, -6, 1, 6, 'stone_bricks', { role: 'foundation' });
    b.phase(2);
    b.fill(-hw + 2, 1, -2, -7, 1, 5, 'bamboo_planks', { role: 'floor' });
    b.phase(3);
    b.texturedWallBox(-hw + 1, 2, -3, -6, 5, 6, 'white_concrete', ['birch_planks'], 'dark_oak_log', rng);
    b.clear(-hw + 2, 2, -3, -7, 4, -3); // Seamless interior connection!
    b.doorway(-6, 2, 2, 'east', true, false);
    b.phase(4);
    b.pagodaRoof(-hw + 1, 6, -3, -6, 6, 1);

    // Pavilion 3 (East Koi Island): Tea Pavilion perched inside the Koi Pond
    const px1 = 5;
    const px2 = 11;
    const pz1 = 1;
    const pz2 = 7;
    b.phase(1);
    b.fill(px1, 1, pz1, px2, 1, pz2, 'stone_bricks', { role: 'foundation' });
    b.phase(2);
    b.fill(px1 + 1, 1, pz1 + 1, px2 - 1, 1, pz2 - 1, 'bamboo_planks', { role: 'floor' });
    b.phase(3);
    b.pillars(px1, 2, pz1, px2, 5, pz2, accentTrim);
    b.fill(px1 + 1, 2, pz1, px2 - 1, 4, pz1, 'glass_pane', { role: 'glass', exteriorWall: true });
    b.fill(px2, 2, pz1 + 1, px2, 4, pz2 - 1, 'white_concrete', { role: 'wall', exteriorWall: true });
    b.phase(4);
    b.pagodaRoof(px1, 6, pz1, px2, pz2, 2);

    // Signature Covered Watari-Roka Bridge arching over the koi pond linking Main Hall -> Tea Pavilion!
    b.style.pillar = accentTrim;
    b.archBridge(0, px1, 2, 3, 1, 1, {
      stoneMat: 'stone_bricks',
      deckMat: 'bamboo_planks',
      covered: true,
      roofStyle: 'pagoda',
      withLanterns: true,
    });

    // Front Kabukimon Entry Gatehouse on South Wall
    b.clear(-6, 1, hd, -2, 4, hd);
    b.phase(3);
    b.pillars(-6, 1, hd - 1, -2, 5, hd + 1, accentTrim);
    b.phase(4);
    b.pagodaRoof(-6, 6, hd - 1, -2, hd + 1, 1);

    // Phase 5: Cherry blossom trees, lily pads, stone lanterns
    b.phase(5);
    b.tree(9, 0, -6, 6, leafMat, isWinter ? 'spruce' : 'cherry');
    b.tree(-10, 0, 8, 5, leafMat, isWinter ? 'spruce' : 'cherry');
    b.set(2, 1, 6, 'lily_pad');
    b.set(3, 1, 0, 'lily_pad');
    b.set(-6, 4, hd + 1, 'lantern', { role: 'light', half: 'top' });
    b.set(-2, 4, hd + 1, 'lantern', { role: 'light', half: 'top' });

    // Phase 6: Tatami & tea room interiors
    b.furnishRoom(-hw + 2, 1, -hd + 2, 2, -4, rng, { bed: false });
    b.furnishRoom(-hw + 2, 1, -1, -7, 4, rng, { kitchen: false });
    b.phase(6);
    b.set(8, 2, 4, 'table');
    b.set(8, 2, 3, 'carpet_cream');
    return b;
  }

  // =========================================================================
  // 7. TWIN MODERN GLASS DUPLEX & SKYBRIDGE POOL COMPOUND
  // =========================================================================
  if (arch === 'modern_skybridge_duplex') {
    const gapHalf = 3 + (variant % 2); // Courtyard gap width 6 or 8
    const volW = 9;
    const volD = 12;
    const wx2 = -gapHalf;
    const wx1 = wx2 - volW;
    const ex1 = gapHalf;
    const ex2 = ex1 + volW;
    const z1 = -6;
    const z2 = z1 + volD;

    const schemes = [
      { aWall: 'white_concrete', aTrim: 'quartz_block', bWall: 'gray_concrete', bTrim: 'stripped_spruce_log', glass: 'tinted_glass' },
      { aWall: 'quartz_block', aTrim: 'stripped_spruce_log', bWall: 'white_concrete', bTrim: 'basalt_pillar', glass: 'glass_block' },
      { aWall: 'white_concrete', aTrim: 'cyan_terracotta', bWall: 'sandstone', bTrim: 'dark_oak_planks', glass: 'cyan_glass' },
      { aWall: 'sandstone', aTrim: 'white_concrete', bWall: 'mud_bricks', bTrim: 'dark_oak_planks', glass: 'amber_glass' },
    ][variant % 4];

    // Phase 1: Sculpted estate pad + sunken illuminated lap pool running right through the center courtyard!
    b.phase(1);
    b.groundPad(wx1 - 2, z1 - 2, ex2 + 2, z2 + 4, 0, variant === 3 ? 'sand' : 'grass_block');
    b.fill(wx1, 1, z1, wx2, 1, z2, 'basalt_pillar', { role: 'foundation' });
    b.fill(ex1, 1, z1, ex2, 1, z2, 'basalt_pillar', { role: 'foundation' });
    // Central glowing courtyard lap pool + stepping-stone walkway
    b.fill(-gapHalf + 1, 0, z1 + 1, gapHalf - 1, 0, z2 + 2, 'quartz_block');
    b.fill(-gapHalf + 1, 1, z1 + 1, gapHalf - 1, 1, z2 + 2, 'water');
    for (let z = z1 + 2; z <= z2 + 1; z += 3) {
      b.set(0, 0, z, 'sea_lantern');
      b.set(0, 1, z, 'quartz_slab', { phase: 2, half: 'top', tip: 'Floating pool stepping stone' });
    }

    // Phase 2: 2-story decks + sun lounge terrace
    b.phase(2);
    b.fill(wx1 + 1, 1, z1 + 1, wx2 - 1, 1, z2 - 1, 'oak_planks', { role: 'floor' });
    b.fill(wx1 + 1, 6, z1 + 1, wx2 - 1, 6, z2 - 1, 'birch_planks', { role: 'floor' });
    b.fill(ex1 + 1, 1, z1 + 1, ex2 - 1, 1, z2 - 1, 'birch_planks', { role: 'floor' });
    b.fill(ex1 + 1, 6, z1 + 1, ex2 - 1, 6, z2 - 1, 'oak_planks', { role: 'floor' });
    // Front wooden sun deck bridging front of courtyard
    b.fill(wx1, 1, z2 + 1, wx2, 1, z2 + 3, 'oak_planks', { role: 'floor' });
    b.fill(ex1, 1, z2 + 1, ex2, 1, z2 + 3, 'oak_planks', { role: 'floor' });

    // Phase 3: Volume A (West Light Modern Villa) + Volume B (East Dark/Warm Contrasting Villa)
    b.phase(3);
    b.hollowBox(wx1, 2, z1, wx2, 10, z2, schemes.aWall, { role: 'wall', exteriorWall: true });
    b.hollowBox(ex1, 2, z1, ex2, 10, z2, schemes.bWall, { role: 'wallAlt', exteriorWall: true });
    // Floor-to-ceiling panoramic glass ribbons facing courtyard & front
    b.fill(wx2, 2, z1 + 2, wx2, 4, z2 - 2, schemes.glass, { role: 'glass', exteriorWall: true });
    b.fill(wx2, 7, z1 + 2, wx2, 9, z2 - 2, schemes.glass, { role: 'glass', exteriorWall: true });
    b.fill(wx1 + 2, 2, z2, wx2 - 2, 4, z2, schemes.glass, { role: 'glass', exteriorWall: true });
    b.fill(wx1 + 2, 7, z2, wx2 - 2, 9, z2, schemes.glass, { role: 'glass', exteriorWall: true });

    b.fill(ex1, 2, z1 + 2, ex1, 4, z2 - 2, schemes.glass, { role: 'glass', exteriorWall: true });
    b.fill(ex1, 7, z1 + 2, ex1, 9, z2 - 2, schemes.glass, { role: 'glass', exteriorWall: true });
    b.fill(ex1 + 2, 2, z2, ex2 - 2, 4, z2, schemes.glass, { role: 'glass', exteriorWall: true });
    b.fill(ex1 + 2, 7, z2, ex2 - 2, 9, z2, schemes.glass, { role: 'glass', exteriorWall: true });

    // Architectural trim bands
    for (let x = wx1; x <= wx2; x++) {
      b.set(x, 6, z2, schemes.aTrim, { role: 'trim', exteriorWall: true });
    }
    for (let x = ex1; x <= ex2; x++) {
      b.set(x, 6, z2, schemes.bTrim, { role: 'trim', exteriorWall: true });
    }
    b.doorway(wx1 + 4, 2, z2, 'south', false, false);
    b.doorway(ex1 + 4, 2, z2, 'south', false, false);

    // Signature Suspended 2nd-Floor Glass Skybridge linking Volume A & Volume B above the pool!
    b.phase(2);
    b.fill(wx2, 6, -2, ex1, 6, 2, schemes.aTrim, { role: 'trim' });
    b.phase(3);
    b.fill(wx2, 7, -2, ex1, 9, -2, schemes.glass, { role: 'glass', exteriorWall: true });
    b.fill(wx2, 7, 2, ex1, 9, 2, schemes.glass, { role: 'glass', exteriorWall: true });
    // Clear walkable pass-through between both upper suites!
    b.clear(wx2, 7, -1, ex1, 9, 1);
    b.phase(4);
    b.fill(wx2, 10, -2, ex1, 10, 2, schemes.aWall, { role: 'roof' });
    for (let x = wx2 + 1; x <= ex1 - 1; x += 2) {
      b.set(x, 10, 0, 'sea_lantern', { phase: 5, role: 'light', tip: 'Recessed skybridge strip light' });
    }

    // Phase 4: Cantilevered modern flat roofs + rooftop pergola on Volume A
    b.style.roof = schemes.aWall;
    b.flatModernRoof(wx1, 11, z1, wx2, z2, 1, true);
    b.style.roof = schemes.bWall;
    b.flatModernRoof(ex1, 11, z1, ex2, z2, 1, true);
    // Rooftop timber pergola on West Villa
    b.phase(5);
    b.pillars(wx1 + 1, 12, z1 + 1, wx2 - 1, 14, z2 - 1, schemes.bTrim);
    for (let x = wx1 + 1; x <= wx2 - 1; x += 2) {
      b.fill(x, 14, z1 + 1, x, 14, z2 - 1, 'oak_slab', { half: 'top' });
    }
    // Trimmed modernist hedges & glowing deck lamps
    b.fill(wx1 - 1, 1, z2 + 3, wx2 - 1, 2, z2 + 3, 'oak_leaves');
    b.fill(ex1 + 1, 1, z2 + 3, ex2 + 1, 2, z2 + 3, 'oak_leaves');
    b.set(wx2, 2, z2 + 3, 'sea_lantern');
    b.set(ex1, 2, z2 + 3, 'sea_lantern');

    // Phase 6: Luxury duplex interiors in both villas
    b.furnishRoom(wx1 + 2, 1, z1 + 2, wx2 - 2, z2 - 2, rng, { bed: false });
    b.furnishRoom(wx1 + 2, 6, z1 + 2, wx2 - 2, z2 - 2, rng, { kitchen: false });
    b.furnishRoom(ex1 + 2, 1, z1 + 2, ex2 - 2, z2 - 2, rng, { bed: false });
    b.furnishRoom(ex1 + 2, 6, z1 + 2, ex2 - 2, z2 - 2, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 8. MODULAR SURVIVAL CLOISTER BASE COMPLEX (4 Functional Wings + Breezeway)
  // =========================================================================
  if (arch === 'survival_cloister_complex') {
    const hw = 12;
    const hd = 10;
    const isTaiga = variant === 1;
    const isCopper = variant === 2;
    const isCherry = variant === 3;
    const woodWall = isCherry ? 'cherry_planks' : isTaiga ? 'spruce_planks' : 'oak_planks';
    const logPillar = isCherry ? 'cherry_log' : isTaiga ? 'spruce_log' : 'stripped_oak_log';
    const roofStair = isCopper ? 'copper_stairs' : isCherry ? 'cherry_stairs' : isTaiga ? 'deepslate_stairs' : 'spruce_stairs';

    // Phase 1: Shared foundation perimeter + central cobbled SMP hub plaza
    b.phase(1);
    b.groundPad(-hw - 1, -hd - 1, hw + 1, hd + 1, 0, 'grass_block');
    b.fill(-6, 0, -4, 6, 0, 5, 'gravel', { role: 'path' });
    b.fill(-hw, 1, -hd, -2, 1, -4, 'stone_bricks', { role: 'foundation' }); // NW: 2-Floor Living Lodge
    b.fill(2, 1, -hd, hw, 1, -4, 'stone_bricks', { role: 'foundation' });   // NE: Gambrel Storage Barn
    b.fill(-hw, 1, 1, -4, 1, hd, 'stone_bricks', { role: 'foundation' });   // SW: Glass Crop Greenhouse
    b.fill(4, 1, 1, hw, 1, hd, 'cobbled_deepslate', { role: 'foundation' }); // SE: Smelter & Enchanting Forge

    // Phase 2: Interior floors across all 4 specialized survival wings
    b.phase(2);
    b.fill(-hw + 1, 1, -hd + 1, -3, 1, -5, woodWall, { role: 'floor' });
    b.fill(-hw + 1, 5, -hd + 1, -3, 5, -5, woodWall, { role: 'floor' });
    b.fill(3, 1, -hd + 1, hw - 1, 1, -5, 'spruce_planks', { role: 'floor' });
    b.fill(-hw + 1, 1, 2, -5, 1, hd - 1, 'farmland');
    b.fill(-hw + 4, 1, 2, -hw + 4, 1, hd - 1, 'water');
    b.fill(5, 1, 2, hw - 1, 1, hd - 1, 'deepslate_bricks', { role: 'floor' });

    // Phase 3: 4 Distinct Purpose-Built Wings!
    // Wing 1 (NW): Cozy 2-Floor Living Lodge
    b.texturedWallBox(-hw, 2, -hd, -2, 8, -4, 'diorite', [woodWall], logPillar, rng, { recessed: true });
    b.doorway(-6, 2, -4, 'south', true, false);
    b.recessedWindow(-10, 6, -4, 3, 2, 'x', 'south');

    // Wing 2 (NE): Vaulted Chest & Barrel Storage Barn
    b.texturedWallBox(2, 2, -hd, hw, 6, -4, isCopper ? 'mud_bricks' : 'red_terracotta', ['bricks'], logPillar, rng);
    b.doorway(7, 2, -4, 'south', true, false);

    // Wing 3 (SW): Sunlit Botanical Greenhouse Wing
    b.hollowBox(-hw, 2, 1, -4, 5, hd, 'glass_block', { phase: 3, role: 'glass', exteriorWall: true });
    b.pillars(-hw, 2, 1, -4, 5, hd, logPillar, { phase: 3 });
    b.doorway(-4, 2, 5, 'east', true, false);

    // Wing 4 (SE): Stone Smelter & Level-30 Enchanting Hall
    b.texturedWallBox(4, 2, 1, hw, 6, hd, 'stone_bricks', ['cobblestone', 'tuff_bricks'], 'deepslate_bricks', rng);
    b.doorway(4, 2, 5, 'west', true, false);

    // Phase 4: Distinct Roofs per Wing + Continuous Covered Timber Cloister uniting all 4 wings!
    b.style.roofStair = roofStair;
    b.gabledRoof(-hw, 9, -hd, -2, -4, 'x', 1, false);
    b.style.roofStair = 'spruce_stairs';
    b.gambrelRoof(2, 7, -hd, hw, -4, 'x');
    b.fill(-hw, 6, 1, -4, 6, hd, 'glass_block', { phase: 4, role: 'glass' });
    b.style.roofStair = 'deepslate_stairs';
    b.hipRoof(4, 7, 1, hw, hd, 1);

    // Continuous Sheltered Timber Cloister Arcade linking all 4 doors around the central courtyard!
    b.cloisterWalkway(-5, -4, 5, 6, 1, {
      floorMat: 'cobblestone',
      postMat: isCherry ? 'cherry_fence' : 'oak_fence',
      roofSlab: isCopper ? 'copper_slab' : 'spruce_slab',
    });

    // Phase 5: Central courtyard lantern tree, forge chimney, crops
    b.chimney(hw - 2, 2, 11, hd - 2);
    b.phase(5);
    b.fill(-hw + 1, 2, 2, -5, 2, hd - 1, 'wheat');
    b.clear(-hw + 4, 2, 2, -hw + 4, 2, hd - 1);
    b.set(0, 1, 1, 'campfire');
    b.set(-1, 1, 1, 'oak_stairs', { facing: 'east' });
    b.set(1, 1, 1, 'oak_stairs', { facing: 'west' });
    b.lanternPost(-2, 0, hd, 3);
    b.lanternPost(2, 0, hd, 3);

    // Phase 6: Fully Functional SMP Stations across every wing!
    b.furnishRoom(-hw + 2, 1, -hd + 2, -4, -6, rng, { bed: false });
    b.furnishRoom(-hw + 2, 5, -hd + 2, -4, -6, rng, { kitchen: false });
    b.phase(6);
    // Storage Barn chests & barrels
    for (let x = 4; x <= hw - 2; x += 2) {
      b.set(x, 2, -hd + 2, 'chest', { facing: 'south' });
      b.set(x, 3, -hd + 2, 'barrel');
    }
    // Forge smelters & enchanting corner
    b.set(hw - 2, 2, 3, 'blast_furnace', { facing: 'west' });
    b.set(hw - 2, 2, 4, 'furnace', { facing: 'west' });
    b.set(hw - 2, 2, 5, 'anvil');
    b.set(7, 2, 6, 'enchanting_table');
    b.set(6, 2, 8, 'bookshelf');
    b.set(7, 2, 8, 'bookshelf');
    b.set(8, 2, 8, 'bookshelf');
    return b;
  }

  // =========================================================================
  // 9. FALLINGWATER CANTILEVER WATERFALL VILLA (Standalone Showpiece)
  // =========================================================================
  if (arch === 'fallingwater_cantilever') {
    const flip = variant % 2 === 1 ? -1 : 1;
    const trayMat = variant === 1 ? 'sandstone' : 'quartz_block';
    const traySlab = variant === 1 ? 'sandstone_slab' : 'quartz_slab';

    // Phase 1: Rocky gorge waterfall cliff + plunging woodland stream
    b.phase(1);
    b.groundPad(-10, -8, 10, 8, 0, 'grass_block');
    b.fill(-4, 0, -2, 5, 0, 8, 'water');
    b.fill(-9, 1, -8, 9, 5, -3, 'stone', { role: 'foundation' });
    b.fill(-8, 5, -8, 8, 9, -5, 'tuff_bricks', { role: 'foundation' });
    // Rough vertical stone masonry hearth core anchoring all 3 cantilevers!
    b.fill(-2, 1, -5, 2, 15, -1, 'tuff_bricks', { phase: 1, role: 'foundation', exteriorWall: true });
    for (let y = 2; y <= 14; y += 2) {
      b.set(-2, y, -2, 'andesite', { phase: 1 });
      b.set(2, y, -3, 'cobblestone', { phase: 1 });
    }

    // Phase 2 & 3: Three Perpendicular Staggered Cantilevered Concrete/Quartz Trays!
    // Tray 1 (Lower Main Salon jutting South over waterfall)
    b.phase(2);
    b.fill(-6, 4, -3, 6, 4, 5, trayMat, { role: 'wall' });
    b.fill(-5, 4, -2, 5, 4, 4, 'dark_oak_planks', { role: 'floor' });
    b.phase(3);
    b.hollowBox(-5, 5, -3, 5, 7, 3, 'tinted_glass', { role: 'glass', exteriorWall: true });
    b.fill(-6, 5, 5, 6, 5, 5, traySlab, { role: 'trim', half: 'top' });
    b.fill(-6, 5, -3, -6, 5, 5, traySlab, { role: 'trim', half: 'top' });
    b.fill(6, 5, -3, 6, 5, 5, traySlab, { role: 'trim', half: 'top' });

    // Tray 2 (Mid Master Cantilever jutting perpendicularly East/West!)
    const t2x1 = flip > 0 ? -3 : -9;
    const t2x2 = flip > 0 ? 9 : 3;
    b.phase(2);
    b.fill(t2x1, 8, -4, t2x2, 8, 2, trayMat, { role: 'wall' });
    b.fill(t2x1 + 1, 8, -3, t2x2 - 1, 8, 1, 'oak_planks', { role: 'floor' });
    b.phase(3);
    b.hollowBox(t2x1 + 1, 9, -4, t2x2 - 1, 11, 1, 'tinted_glass', { role: 'glass', exteriorWall: true });
    b.fill(t2x1, 9, 2, t2x2, 9, 2, trayMat, { role: 'wall', exteriorWall: true });

    // Tray 3 (Upper Sky Studio Cantilever)
    b.phase(4);
    b.fill(-5, 12, -5, 5, 12, 0, trayMat, { role: 'roof' });
    b.fill(-4, 13, -5, 4, 13, 0, traySlab, { role: 'roofTrim', half: 'bottom' });
    // Mullion trim struts
    for (const mx of [-5, 5]) {
      b.fill(mx, 5, 3, mx, 7, 3, 'stripped_spruce_log', { phase: 3 });
    }
    b.doorway(0, 5, 3, 'south', false, false);

    // Phase 5: Plunging Natural Waterfall slicing directly beneath the cantilevered slab!
    b.phase(5);
    b.fill(-1, 1, 1, 1, 4, 1, 'water');
    b.fill(-1, 0, 2, 1, 0, 5, 'sea_lantern');
    b.tree(-8, 5, -6, 6, 'oak_leaves', 'oak');
    b.tree(8, 5, -6, 6, 'azalea_leaves', 'oak');
    b.set(-5, 6, 4, 'azalea_leaves');
    b.set(5, 6, 4, 'azalea_leaves');

    // Phase 6: Warm minimalist hearth interiors
    b.furnishRoom(-4, 4, -2, 4, 2, rng, { bed: false });
    b.furnishRoom(t2x1 + 2, 8, -3, t2x2 - 2, 0, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 10. STORYBOOK BOTANICAL & MOSS-ROOF COTTAGECORE MANOR (Standalone)
  // =========================================================================
  if (arch === 'storybook_botanical_manor') {
    const isBlossom = variant === 1;
    const leafAccent = isBlossom ? 'cherry_leaves' : 'azalea_leaves';
    const roofStair = isBlossom ? 'cherry_stairs' : 'dark_oak_stairs';

    b.groundPad(-9, -8, 10, 8, 0, 'grass_block');
    // Phase 1: Textured mossy cobblestone L-plan foundation + circular conservatory base
    b.phase(1);
    b.fill(-7, 1, -6, 2, 2, 3, 'mossy_cobblestone', { role: 'foundation' });
    b.circleFloor(5, 1, -1, 3.5, 'stone_bricks', { role: 'foundation' });
    b.clear(-6, 2, -5, 1, 2, 2);

    // Phase 2: Warm plank floors
    b.phase(2);
    b.fill(-6, 1, -5, 1, 1, 2, 'oak_planks', { role: 'floor' });
    b.fill(-6, 6, -5, 1, 6, 2, 'oak_planks', { role: 'floor' });
    b.circleFloor(5, 1, -1, 2.8, 'mud_bricks', { role: 'floor' });

    // Phase 3: Recessed cream calcite & mud-brick plaster walls inside proud oak log frames
    b.texturedWallBox(-7, 3, -6, 2, 9, 3, 'diorite', ['white_terracotta', 'mud_bricks'], 'oak_log', rng, {
      recessed: true,
      gradientBase: ['cobblestone', 'mossy_cobblestone', 'stone_bricks'],
    });
    b.doorway(-2, 2, 3, 'south', true, true);
    b.recessedWindow(-5, 7, 3, 4, 2, 'x', 'south', { flowerBlock: 'flower_red' });
    b.recessedWindow(-7, 3, -3, 3, 2, 'z', 'west', { flowerBlock: 'flower_blue' });

    // Attached Rounded Glass Botanical Conservatory Wing on East!
    b.cylinder(5, 2, -1, 3.5, 4, 'glass_block', true, { phase: 3, role: 'glass', exteriorWall: true });
    b.clear(2, 2, -2, 2, 4, 0); // Open archway into greenhouse!

    // Phase 4: Steep Witch-Curve Roof with Mossy Overgrowth + Conservatory Glass Dome
    b.style.roofStair = roofStair;
    b.gabledRoof(-7, 10, -6, 2, 3, 'x', 1, true);
    b.dome(5, 6, -1, 3.5, 'glass_block', true, { phase: 4, role: 'glass' });
    // Organic moss & flowering azalea patches draped across roof eaves
    b.phase(5);
    for (let x = -7; x <= 2; x += 2) {
      b.set(x, 10, 4, 'moss_block');
      b.set(x, 9, 4, leafAccent);
    }
    // Crooked off-center brick chimney with campfire smoke
    b.chimney(-6, 2, 15, -4);
    b.set(-6, 15, -3, 'bricks');
    b.set(-6, 16, -3, 'campfire');
    // Botanical garden path & flower beds
    b.fill(-3, 0, 4, -1, 0, 7, 'gravel');
    b.set(-5, 1, 5, 'flower_red');
    b.set(0, 1, 5, 'flower_gold');
    b.set(5, 2, -1, leafAccent);
    b.tree(-8, 0, 4, 5, leafAccent, isBlossom ? 'cherry' : 'oak');

    // Phase 6: Cozy storybook interiors
    b.furnishRoom(-5, 1, -4, 0, 1, rng, { bed: false });
    b.furnishRoom(-5, 6, -4, 0, 1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 11. GRAND SURVIVAL TIMBER & DEEPSLATE ESTATE MANSION (HERO FLAGSHIP!)
  // =========================================================================
  if (arch === 'survival_timber_deepslate_estate') {
    const isBlossomEstate = variant === 0;
    const hw = 10;
    const hd = 7;

    b.groundPad(-hw - 3, -hd - 2, hw + 3, hd + 6, 0, 'grass_block');
    // Phase 1: Heavy Cobbled Deepslate & Stone-Brick H-Plan Foundation + Waterfall Garden Pool!
    b.phase(1);
    b.fill(-hw, 1, -hd, hw, 2, hd - 1, 'cobbled_deepslate', { role: 'foundation' });
    // Projecting Left & Right Mansion Wings
    b.fill(-hw, 1, hd - 1, -hw + 5, 2, hd + 2, 'deepslate_bricks', { role: 'foundation' });
    b.fill(hw - 5, 1, hd - 1, hw, 2, hd + 2, 'deepslate_bricks', { role: 'foundation' });
    b.clear(-hw + 1, 2, -hd + 1, hw - 1, 2, hd - 2);
    // Garden Waterfall Pool right along front terrace!
    b.fill(-4, 0, hd + 1, 4, 0, hd + 4, 'water');
    b.fill(-1, 1, hd, 1, 1, hd + 5, 'cobblestone', { role: 'path' });

    // Phase 2: 2.5-Story Spruce Timber Floors + Vaulted Entry Portico
    b.phase(2);
    b.fill(-hw + 1, 1, -hd + 1, hw - 1, 1, hd - 2, 'spruce_planks', { role: 'floor' });
    b.fill(-hw + 1, 6, -hd + 1, hw - 1, 6, hd - 2, 'oak_planks', { role: 'floor' });
    b.fill(-hw + 1, 11, -hd + 1, hw - 1, 11, hd - 2, 'spruce_planks', { role: 'floor' });

    // Phase 3: Proud Spruce Log Framing + Recessed Calcite/Oak Plaster Walls + Jetty Overhangs!
    b.texturedWallBox(-hw, 3, -hd, hw, 10, hd - 1, 'diorite', ['birch_planks', 'white_terracotta'], 'spruce_log', rng, {
      recessed: true,
      gradientBase: ['deepslate_bricks', 'stone_bricks', 'cracked_stone_bricks'],
    });
    // Left & Right Projecting Bay Wings
    b.texturedWallBox(-hw, 3, hd - 1, -hw + 5, 10, hd + 2, 'diorite', ['oak_planks'], 'spruce_log', rng);
    b.texturedWallBox(hw - 5, 3, hd - 1, hw, 10, hd + 2, 'diorite', ['oak_planks'], 'spruce_log', rng);
    b.clear(-hw + 1, 2, hd - 1, -hw + 4, 9, hd - 1);
    b.clear(hw - 4, 2, hd - 1, hw - 1, 9, hd - 1);

    // Upside-down stair corbels supporting 2nd-floor jetty bands
    for (let x = -hw; x <= hw; x += 2) {
      b.set(x, 5, hd, 'spruce_stairs', { phase: 3, facing: 'north', half: 'top', tip: 'Jetty overhang corbel' });
    }
    b.doorway(0, 2, hd - 1, 'south', true, true);
    b.recessedWindow(-3, 7, hd - 1, 7, 2, 'x', 'south', { sillBlock: 'deepslate_stairs', flowerBlock: 'flower_red' });
    b.recessedWindow(-hw + 1, 3, hd + 2, 3, 2, 'x', 'south', { sillBlock: 'spruce_stairs' });
    b.recessedWindow(hw - 4, 3, hd + 2, 3, 2, 'x', 'south', { sillBlock: 'spruce_stairs' });
    b.recessedWindow(-hw + 1, 7, hd + 2, 3, 2, 'x', 'south', { sillBlock: 'spruce_stairs' });
    b.recessedWindow(hw - 4, 7, hd + 2, 3, 2, 'x', 'south', { sillBlock: 'spruce_stairs' });

    // Phase 4: Cross-Gabled Deepslate Tile Roofs with Warm Spruce Outer Trim!
    b.gabledRoof(-hw, 11, -hd, hw, hd - 1, 'x', 1, true);
    b.gabledRoof(-hw, 11, hd - 1, -hw + 5, hd + 2, 'z', 1, false);
    b.gabledRoof(hw - 5, 11, hd - 1, hw, hd + 2, 'z', 1, false);
    // Grand Central Dormer Gable Peak over Entry
    b.gabledRoof(-3, 12, hd - 3, 3, hd + 1, 'z', 1, false);

    // Phase 5: Prominent Stone Hearth Tower Chimney, Hanging Lanterns, Cherry & Pine Trees
    b.chimney(-hw + 2, 2, 18, -hd + 2);
    b.chimney(hw - 2, 2, 18, -hd + 2);
    b.phase(5);
    b.set(-2, 4, hd, 'chain');
    b.set(-2, 3, hd, 'lantern', { role: 'light', half: 'top' });
    b.set(2, 4, hd, 'chain');
    b.set(2, 3, hd, 'lantern', { role: 'light', half: 'top' });
    b.lanternPost(-3, 0, hd + 5, 3);
    b.lanternPost(3, 0, hd + 5, 3);
    b.tree(-hw - 2, 0, hd + 2, 6, isBlossomEstate ? 'cherry_leaves' : 'spruce_leaves', isBlossomEstate ? 'cherry' : 'spruce');
    b.tree(hw + 2, 0, hd + 2, 6, 'spruce_leaves', 'spruce');

    // Phase 6: Great Hall, Master Suite, and Survival Loft
    b.furnishRoom(-hw + 2, 1, -hd + 2, hw - 2, hd - 3, rng, { bed: false });
    b.furnishRoom(-hw + 2, 6, -hd + 2, hw - 2, hd - 3, rng, { kitchen: false });
    b.phase(6);
    b.set(0, 12, -1, 'enchanting_table');
    b.set(-2, 12, -2, 'bookshelf');
    b.set(2, 12, -2, 'bookshelf');
    return b;
  }

  // =========================================================================
  // 12. NORDIC PANORAMA A-FRAME & HEARTH ALPINE CHALET (Standalone)
  // =========================================================================
  if (arch === 'nordic_panorama_aframe') {
    const hw = 7;
    const hd = 7;
    const isSnow = variant === 0;
    const deckY = 3;

    b.groundPad(-hw - 2, -hd - 2, hw + 2, hd + 4, 0, isSnow ? 'snow_block' : 'grass_block');
    // Phase 1: Thick Stone-Brick Pier Foundation lifting chalet over alpine snowdrift
    b.phase(1);
    b.pillars(-hw, 1, -hd, hw, deckY, hd + 2, 'stone_bricks', { role: 'foundation' });
    b.fill(-hw + 1, 1, -hd + 1, hw - 1, deckY, hd - 1, 'stone_bricks', { role: 'foundation' });

    // Phase 2: Wrap-Around Timber Snow Deck + Loft Floor
    b.phase(2);
    b.fill(-hw, deckY, -hd, hw, deckY, hd + 2, 'oak_planks', { role: 'floor' });
    b.fill(-hw + 3, deckY + 5, -hd + 1, hw - 3, deckY + 5, 1, 'spruce_planks', { role: 'floor' });

    // Phase 3 & 4: Monumental 60-Degree A-Frame Roof descending to deck + Double-Height Glass Cathedral Front!
    for (let step = 0; step <= hw; step++) {
      const y = deckY + 1 + Math.round(step * 1.45);
      const lx = -hw + step;
      const rx = hw - step;
      for (let z = -hd - 1; z <= hd + 1; z++) {
        const isTrim = z === -hd - 1 || z === hd + 1;
        const mat = isTrim ? 'stripped_spruce_log' : 'deepslate_tiles';
        const st = isTrim ? 'spruce_stairs' : 'deepslate_stairs';
        b.set(lx, y, z, st, { phase: 4, role: isTrim ? 'roofTrim' : 'roof', facing: 'east' });
        b.set(rx, y, z, st, { phase: 4, role: isTrim ? 'roofTrim' : 'roof', facing: 'west' });
        b.set(lx, y - 1, z, mat, { phase: 4, role: 'roof' });
        b.set(rx, y - 1, z, mat, { phase: 4, role: 'roof' });
        if (isSnow && step >= 2 && z >= -hd && z <= hd && (step + z) % 2 === 0) {
          b.set(lx, y + 1, z, 'snow_block', { phase: 5 });
          b.set(rx, y + 1, z, 'snow_block', { phase: 5 });
        }
      }
      // Full double-height triangular panoramic glass wall on South (+Z) & North (-Z) gables!
      for (let x = lx + 1; x <= rx - 1; x++) {
        const isFrame = x === 0 || step === 3;
        b.set(x, y, hd, isFrame ? 'stripped_spruce_log' : 'glass_block', { phase: 3, role: isFrame ? 'pillar' : 'glass', exteriorWall: true });
        b.set(x, y - 1, hd, isFrame ? 'stripped_spruce_log' : 'glass_block', { phase: 3, role: isFrame ? 'pillar' : 'glass', exteriorWall: true });
        b.set(x, y, -hd, isFrame ? 'spruce_planks' : 'glass_pane', { phase: 3, role: isFrame ? 'wall' : 'glass', exteriorWall: true });
      }
    }
    b.doorway(0, deckY + 1, hd, 'south', false, false);

    // Phase 5: Central Basalt Hearth Chimney, Deck Railings, Hanging Chain Lanterns & Frosted Pines
    b.chimney(0, deckY + 1, deckY + 14, -2);
    b.phase(5);
    for (let x = -hw; x <= hw; x++) b.set(x, deckY + 1, hd + 2, 'spruce_fence', { role: 'fence' });
    b.clear(-1, deckY + 1, hd + 2, 1, deckY + 1, hd + 2);
    b.set(-hw, deckY + 2, hd + 2, 'lantern', { role: 'light', half: 'bottom' });
    b.set(hw, deckY + 2, hd + 2, 'lantern', { role: 'light', half: 'bottom' });
    b.tree(-hw - 1, 0, -4, 7, 'spruce_leaves', 'spruce');
    b.tree(hw + 1, 0, -3, 6, 'spruce_leaves', 'spruce');

    // Phase 6: Cozy glowing fireplace living room & sleeping loft
    b.furnishRoom(-4, deckY, -5, 4, 4, rng);
    b.phase(6);
    b.set(0, deckY + 1, -1, 'campfire');
    return b;
  }

  // =========================================================================
  // 13. KYOTO SAKURA SHOGUN VILLA & KOI PAVILION (Standalone Showpiece)
  // =========================================================================
  if (arch === 'kyoto_shogun_koi_villa') {
    const hw = 9;
    const hd = 6;
    const isCopperRidge = variant === 1;

    b.groundPad(-hw - 2, -hd - 2, hw + 2, hd + 6, 0, 'grass_block');
    // Phase 1: Koi Pond encircling front & east sides of the engawa veranda!
    b.phase(1);
    b.fill(-hw, 0, hd - 1, hw, 0, hd + 4, 'water');
    b.fill(-hw + 1, 1, -hd, hw - 1, 1, hd - 2, 'stone_bricks', { role: 'foundation' });

    // Phase 2: Deep Covered Engawa Timber Veranda + Tatami Floors + Arched Garden Footbridge
    b.phase(2);
    b.fill(-hw, 1, -hd, hw, 1, hd - 1, 'stripped_spruce_log', { role: 'floor' });
    b.fill(-hw + 2, 1, -hd + 1, hw - 2, 1, hd - 3, 'bamboo_planks', { role: 'floor' });
    b.fill(-hw + 3, 6, -hd + 2, hw - 3, 6, hd - 4, 'bamboo_planks', { role: 'floor' });
    // Arched crimson footbridge over koi pond
    for (let z = hd - 1; z <= hd + 5; z++) {
      const lift = z >= hd + 1 && z <= hd + 2 ? 2 : 1;
      b.fill(-1, lift, z, 1, lift, z, 'crimson_slab', { half: 'bottom' });
      b.set(-2, lift + 1, z, 'crimson_fence', { phase: 5 });
      b.set(2, lift + 1, z, 'crimson_fence', { phase: 5 });
    }

    // Phase 3: Shoji Screens & Dark Oak Post-and-Beam Walls
    b.texturedWallBox(-hw + 1, 2, -hd + 1, hw - 1, 5, hd - 2, 'white_concrete', ['diorite', 'birch_planks'], 'dark_oak_log', rng);
    b.texturedWallBox(-hw + 3, 7, -hd + 2, hw - 3, 9, hd - 3, 'white_concrete', ['diorite'], 'dark_oak_log', rng);
    b.fill(-5, 2, hd - 2, 5, 4, hd - 2, 'glass_pane', { phase: 3, role: 'glass', exteriorWall: true });
    b.doorway(0, 2, hd - 2, 'south', true, false);

    // Phase 4: Multi-Tier Irimoya Curved Pagoda Roofs with Upturned Corner Eaves!
    b.style.roofTrim = isCopperRidge ? 'copper_block' : 'prismarine_bricks';
    b.pagodaRoof(-hw + 1, 6, -hd + 1, hw - 1, hd - 2, 2);
    b.pagodaRoof(-hw + 3, 10, -hd + 2, hw - 3, hd - 3, 2);

    // Phase 5: Overhanging Sakura Cherry Boughs, Lily Pads, Red Torii Entry & Stone Lanterns
    b.phase(5);
    b.tree(-hw, 0, hd + 3, 6, 'cherry_leaves', 'cherry');
    b.tree(hw, 0, hd + 2, 6, 'cherry_leaves', 'cherry');
    b.set(-5, 1, hd + 2, 'lily_pad');
    b.set(5, 1, hd + 1, 'lily_pad');
    b.set(-2, 3, hd + 5, 'lantern', { role: 'light', half: 'bottom' });
    b.set(2, 3, hd + 5, 'lantern', { role: 'light', half: 'bottom' });

    // Phase 6: Shogun tatami hall interiors
    b.furnishRoom(-hw + 3, 1, -hd + 2, hw - 3, hd - 4, rng, { bed: false });
    b.furnishRoom(-hw + 4, 6, -hd + 3, hw - 4, hd - 5, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 14. CLIFFSIDE INFINITY GLASS VILLA (3-Tier Stepped Modern Cliff Villa)
  // =========================================================================
  if (arch === 'cliffside_infinity_villa') {
    const hw = 8;
    const isWarm = variant === 1;
    const shell = isWarm ? 'quartz_block' : 'white_concrete';
    const col = isWarm ? 'dark_oak_planks' : 'basalt_pillar';

    b.groundPad(-hw - 1, -7, hw + 1, 7, 0, 'stone');
    // Phase 1: Sheer stepped mountain cliff plunging into base lagoon + bold dark structural columns
    b.phase(1);
    b.fill(-hw, 0, 3, hw, 0, 7, 'water');
    b.fill(-hw, 1, -7, hw, 12, -2, 'stone', { role: 'foundation' });
    b.fill(-hw, 1, -2, hw, 6, 1, 'tuff_bricks', { role: 'foundation' });
    // Deep basalt support columns plunging straight down cliff face
    for (const cx of [-hw + 1, 0, hw - 1]) {
      b.fill(cx, 1, 2, cx, 10, 2, col, { role: 'pillar' });
    }

    // Phase 2: 3 Stepped Vertical Architectural Terraces + Projecting Infinity Pool!
    b.phase(2);
    b.fill(-hw + 1, 6, -2, hw - 1, 6, 3, shell, { role: 'floor' }); // Mid deck
    b.fill(-hw + 1, 11, -5, hw - 1, 11, 1, shell, { role: 'floor' }); // Upper penthouse deck
    // Glass-walled Infinity Pool overhanging the mid-level cliff!
    b.fill(-4, 6, 2, 4, 6, 5, 'quartz_block');
    b.fill(-4, 7, 5, 4, 7, 5, 'cyan_glass', { phase: 3, role: 'glass', exteriorWall: true });
    b.fill(-3, 7, 2, 3, 7, 4, 'water', { phase: 5 });
    b.fill(-3, 6, 3, 3, 6, 3, 'sea_lantern');

    // Phase 3: Crisp Modern Glazing + Dark Wood Louver Privacy Screens
    b.phase(3);
    b.hollowBox(-hw + 1, 7, -3, hw - 1, 10, 1, shell, { role: 'wall', exteriorWall: true });
    b.fill(-hw + 2, 7, 1, hw - 2, 9, 1, 'tinted_glass', { role: 'glass', exteriorWall: true });
    b.hollowBox(-hw + 2, 12, -6, hw - 2, 15, 0, shell, { role: 'wall', exteriorWall: true });
    b.fill(-hw + 3, 12, 0, hw - 3, 14, 0, 'tinted_glass', { role: 'glass', exteriorWall: true });
    // Vertical architectural louver slats flanking glazing
    for (const lx of [-hw + 1, hw - 1]) {
      b.fill(lx, 7, 1, lx, 10, 1, 'dark_oak_fence', { role: 'fence' });
    }
    b.doorway(0, 7, 1, 'south', false, false);

    // Phase 4: Sleek overhanging modern roof slab
    b.flatModernRoof(-hw + 2, 16, -6, hw - 2, 0, 1, true);

    // Phase 5: Overflowing Infinity Edge Waterfall plunging into cliff lagoon below!
    b.phase(5);
    b.fill(-1, 1, 5, 1, 6, 5, 'water');
    b.tree(-hw + 2, 12, -6, 5, 'oak_leaves', 'oak');
    b.tree(hw - 2, 12, -6, 5, 'azalea_leaves', 'oak');

    // Phase 6: Minimalist luxury cliff interiors
    b.furnishRoom(-hw + 2, 6, -2, hw - 2, 0, rng, { bed: false });
    b.furnishRoom(-hw + 3, 11, -5, hw - 3, -1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 15. AMALFI & SANTORINI CLIFFSIDE TERRACOTTA VILLA (Standalone Showpiece)
  // =========================================================================
  if (arch === 'amalfi_terracotta_villa') {
    const isSantorini = variant === 1;
    const hw = 9;
    const hd = 6;
    const wallMain = isSantorini ? 'white_concrete' : 'sandstone';
    const roofStair = isSantorini ? 'copper_stairs' : 'brick_stairs';

    b.groundPad(-hw - 1, -hd - 1, hw + 1, hd + 5, 0, 'sand');
    // Phase 1: Coastal limestone terrace + turquoise plunge pool
    b.phase(1);
    b.fill(-hw, 1, -hd, hw, 1, hd, 'cut_sandstone', { role: 'foundation' });
    b.fill(0, 0, hd + 1, hw - 1, 0, hd + 4, 'quartz_block');
    b.fill(1, 1, hd + 1, hw - 2, 1, hd + 3, 'water');

    // Phase 2: Sunlit terrace floors
    b.phase(2);
    b.fill(-hw + 1, 1, -hd + 1, hw - 1, 1, hd - 1, 'birch_planks', { role: 'floor' });
    b.fill(-hw + 1, 6, -hd + 1, -2, 6, 1, 'birch_planks', { role: 'floor' });

    // Phase 3: Clustered Asymmetrical Volumes — Main 2-Story Loggia + Tall Viewing Bell Tower!
    b.texturedWallBox(-hw, 2, -hd, hw, 5, hd - 1, wallMain, ['white_terracotta', 'diorite'], 'quartz_pillar', rng);
    // Tall Coastal Bell / Viewing Tower on NW corner
    b.texturedWallBox(-hw, 6, -hd, -2, 11, 1, wallMain, ['diorite'], 'quartz_pillar', rng);
    // Arched Mediterranean loggia openings along front terrace
    b.clear(1, 2, hd - 1, hw - 2, 4, hd - 1);
    for (let x = 1; x <= hw - 1; x += 2) b.fill(x, 2, hd - 1, x, 4, hd - 1, 'quartz_pillar', { phase: 3 });
    b.doorway(-5, 2, hd - 1, 'south', true, false);
    b.recessedWindow(-7, 7, 1, 4, 2, 'x', 'south', { glassBlock: 'cyan_glass', flowerBlock: 'flower_red' });

    // Phase 4: Terracotta Clay Hip Roofs (or Santorini Oxidized Copper Dome!)
    b.style.roofStair = roofStair;
    if (isSantorini) {
      b.dome(-5, 12, -2, 3.5, 'copper_block', true, { phase: 4, role: 'roof' });
      b.flatModernRoof(-1, 6, -hd, hw, hd - 1, 0, false);
    } else {
      b.hipRoof(-hw, 12, -hd, -2, 1, 1);
      b.hipRoof(-1, 6, -hd, hw, hd - 1, 1);
    }

    // Phase 5: Leafy Open Timber Pergola + Coastal Blooms
    b.phase(5);
    b.pillars(-hw, 2, hd, -2, 5, hd + 3, 'oak_fence');
    b.fill(-hw, 5, hd, -2, 5, hd + 3, 'oak_leaves');
    b.set(-4, 4, hd + 2, 'lantern', { role: 'light', half: 'top' });
    b.set(1, 1, hd + 3, 'sea_lantern');
    b.set(hw - 2, 1, hd + 3, 'sea_lantern');
    b.set(-7, 2, hd + 3, 'flower_red');
    b.set(-3, 2, hd + 3, 'flower_gold');

    // Phase 6: Warm coastal villa interiors
    b.furnishRoom(-hw + 2, 1, -hd + 2, hw - 2, hd - 3, rng);
    b.furnishRoom(-hw + 2, 6, -hd + 2, -3, 0, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 16. BDOUBLEO TEXTURED APOTHECARY & COPPER-CUPOLA ESTATE (Standalone)
  // =========================================================================
  const hw = 8;
  const hd = 6;
  const isSoul = variant === 1;

  b.groundPad(-hw - 2, -hd - 2, hw + 2, hd + 4, 0, 'grass_block');
  // Phase 1: Damp Dark Stone Foundation anchoring vertical gradient wall
  b.phase(1);
  b.fill(-hw, 1, -hd, hw - 2, 2, hd, 'cobbled_deepslate', { role: 'foundation' });
  b.circleFloor(hw - 2, 1, -1, 4, 'deepslate_bricks', { role: 'foundation' });
  b.clear(-hw + 1, 2, -hd + 1, hw - 3, 2, hd - 1);

  // Phase 2: Multi-level apothecary floors + overhanging bay library window
  b.phase(2);
  b.fill(-hw + 1, 1, -hd + 1, hw - 3, 1, hd - 1, 'spruce_planks', { role: 'floor' });
  b.fill(-hw + 1, 6, -hd + 1, hw - 3, 6, hd - 1, 'oak_planks', { role: 'floor' });
  b.circleFloor(hw - 2, 1, -1, 3.2, 'spruce_planks', { role: 'floor' });
  b.circleFloor(hw - 2, 7, -1, 3.2, 'spruce_planks', { role: 'floor' });

  // Phase 3: Signature Vertical Color-Gradient Walls (deepslate -> stone_bricks -> andesite -> diorite -> white_terracotta)!
  b.phase(3);
  for (let y = 3; y <= 10; y++) {
    const band =
      y <= 4
        ? ['stone_bricks', 'cobbled_deepslate']
        : y <= 6
        ? ['andesite', 'stone_bricks']
        : y <= 8
        ? ['diorite', 'andesite']
        : ['white_terracotta', 'diorite'];
    for (let x = -hw; x <= hw - 2; x++) {
      for (let z = -hd; z <= hd; z++) {
        if (x !== -hw && x !== hw - 2 && z !== -hd && z !== hd) continue;
        b.set(x, y, z, rng.pick(band), { phase: 3, role: 'wall', exteriorWall: true });
      }
    }
  }
  b.pillars(-hw, 1, -hd, hw - 2, 10, hd, 'dark_oak_log', { phase: 3 });
  // Octagonal Apothecary Copper-Cupola Turret on East flank!
  b.cylinder(hw - 2, 2, -1, 3.8, 10, 'diorite', true, { phase: 3, role: 'wall', exteriorWall: true });
  b.cylinder(hw - 2, 2, -1, 3.8, 3, 'stone_bricks', true, { phase: 3, role: 'foundation', exteriorWall: true });
  b.clear(hw - 3, 2, -2, hw - 2, 9, 0);

  b.doorway(-2, 2, hd, 'south', true, true);
  b.recessedWindow(-6, 7, hd, 4, 2, 'x', 'south', { flowerBlock: 'flower_blue' });

  // Phase 4: Weathered Copper Patina Roof (copper_warm transitioning into oxidized copper_block) + Octagonal Dome!
  b.style.roofStair = 'copper_stairs';
  b.gabledRoof(-hw, 11, -hd, hw - 2, hd, 'x', 1, true);
  // Patina copper cupola dome with warm bronze rim fading to verdigris crown
  b.phase(4);
  b.cylinder(hw - 2, 12, -1, 4.1, 1, 'copper_warm', true, { role: 'roofTrim' });
  b.dome(hw - 2, 13, -1, 3.8, 'copper_block', true, { role: 'roof' });
  b.set(hw - 2, 17, -1, 'amethyst_block');
  b.set(hw - 2, 18, -1, 'lantern', { role: 'light', half: 'bottom' });

  // Phase 5: Arcane lanterns, flowering azalea garden & chimney
  b.chimney(-hw + 2, 2, 16, -hd + 2);
  b.phase(5);
  b.set(-4, 4, hd + 1, isSoul ? 'soul_lantern' : 'lantern', { role: 'light', half: 'top' });
  b.set(0, 4, hd + 1, isSoul ? 'soul_lantern' : 'lantern', { role: 'light', half: 'top' });
  b.tree(-hw - 1, 0, 3, 5, 'azalea_leaves', 'oak');

  // Phase 6: Apothecary brewing & arcane library interiors
  b.furnishRoom(-hw + 2, 1, -hd + 2, hw - 4, hd - 2, rng, { bed: false });
  b.furnishRoom(-hw + 2, 6, -hd + 2, hw - 4, hd - 2, rng, { kitchen: false });
  b.phase(6);
  b.set(hw - 2, 8, -1, 'enchanting_table');
  b.set(hw - 2, 2, -1, 'cauldron');
  b.set(hw - 3, 8, -2, 'amethyst_block');
  return b;
}
