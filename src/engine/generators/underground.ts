import { BlueprintMeta } from '../types';
import { StyleSpec, VoxelBuilder, createRng } from '../builder';

const UNDERGROUND_STYLES: Record<string, Partial<StyleSpec>> = {
  oak_cave: {
    foundation: 'cobblestone', wall: 'oak_planks', wallAlt: 'stripped_oak_log', trim: 'spruce_planks',
    pillar: 'oak_log', roof: 'stone', roofStair: 'oak_stairs', roofSlab: 'oak_slab',
    roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab',
    floor: 'oak_planks', accent: 'mossy_cobblestone', glass: 'glass_pane', fence: 'oak_fence',
    light: 'lantern', foliage: 'oak_leaves', carpet: 'carpet_emerald', ground: 'grass_block',
  },
  spruce_cave: {
    foundation: 'cobbled_deepslate', wall: 'spruce_planks', wallAlt: 'stripped_spruce_log', trim: 'dark_oak_planks',
    pillar: 'spruce_log', roof: 'stone', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab',
    roofTrim: 'deepslate_tiles', roofTrimStair: 'deepslate_stairs', roofTrimSlab: 'deepslate_slab',
    floor: 'spruce_planks', accent: 'andesite', glass: 'glass_pane', fence: 'spruce_fence',
    light: 'lantern', foliage: 'spruce_leaves', carpet: 'carpet_red', ground: 'grass_block',
  },
  lush_cave: {
    foundation: 'mossy_cobblestone', wall: 'oak_planks', wallAlt: 'moss_block', trim: 'spruce_planks',
    pillar: 'oak_log', roof: 'moss_block', roofStair: 'oak_stairs', roofSlab: 'oak_slab',
    roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab',
    floor: 'oak_planks', accent: 'glowstone', glass: 'amber_glass', fence: 'oak_fence',
    light: 'lantern', foliage: 'azalea_leaves', carpet: 'carpet_emerald', ground: 'moss_block',
  },
  canyon_cave: {
    foundation: 'cut_sandstone', wall: 'birch_planks', wallAlt: 'sandstone', trim: 'acacia_planks',
    pillar: 'oak_log', roof: 'sandstone', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab',
    roofTrim: 'acacia_planks', roofTrimStair: 'brick_stairs', roofTrimSlab: 'sandstone_slab',
    floor: 'birch_planks', accent: 'red_sandstone', glass: 'amber_glass', fence: 'birch_fence',
    light: 'lantern', foliage: 'azalea_leaves', carpet: 'carpet_gold', ground: 'sand',
  },
  cherry_cave: {
    foundation: 'stone_bricks', wall: 'cherry_planks', wallAlt: 'diorite', trim: 'cherry_log',
    pillar: 'cherry_log', roof: 'stone', roofStair: 'cherry_stairs', roofSlab: 'cherry_slab',
    roofTrim: 'cherry_planks', roofTrimStair: 'cherry_stairs', roofTrimSlab: 'cherry_slab',
    floor: 'cherry_planks', accent: 'mossy_cobblestone', glass: 'glass_pane', fence: 'cherry_fence',
    light: 'lantern', foliage: 'cherry_leaves', carpet: 'carpet_cream', ground: 'grass_block',
  },
  bunker: {
    foundation: 'deepslate_bricks', wall: 'gray_concrete', wallAlt: 'light_gray_concrete', trim: 'iron_block',
    pillar: 'basalt_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab',
    roofTrim: 'iron_block', roofTrimStair: 'deepslate_stairs', roofTrimSlab: 'deepslate_slab',
    floor: 'andesite', accent: 'iron_bars', glass: 'tinted_glass', fence: 'iron_bars',
    light: 'sea_lantern', door: 'iron_door', carpet: 'carpet_emerald', ground: 'stone',
  },
  geode: {
    foundation: 'obsidian', wall: 'amethyst_block', wallAlt: 'diorite', trim: 'basalt_pillar',
    pillar: 'basalt_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab',
    roofTrim: 'amethyst_block', roofTrimStair: 'blackstone_stairs', roofTrimSlab: 'blackstone_slab',
    floor: 'basalt_pillar', accent: 'amethyst_block', glass: 'cyan_glass', fence: 'iron_bars',
    light: 'soul_lantern', carpet: 'carpet_blue', ground: 'stone',
  },
};

export function generateUnderground(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const styleKey = String(meta.params.styleKey || 'oak_cave');
  const b = new VoxelBuilder(UNDERGROUND_STYLES[styleKey] || UNDERGROUND_STYLES.oak_cave);
  const arch = meta.archetype;
  const w = Number(meta.params.w || 12);
  const d = Number(meta.params.d || 10);

  // =========================================================================
  // 1. ICONIC MOUNTAIN ARCH CAVE HOUSE
  // Natural sculpted stone/grass mountain hillside with curved cave mouth,
  // recessed round timber-and-glass facade, waterfall pond & cozy cave rooms.
  // =========================================================================
  if (arch === 'cave_arch_house') {
    const rx = Math.max(6, Math.floor(w / 2)); // half-width of mountain
    const caveR = Math.max(4, rx - 2);         // radius of arched cave opening
    const mountainH = caveR + 4;
    const rockMain = styleKey === 'canyon_cave' ? 'sandstone' : styleKey === 'spruce_cave' ? 'cobbled_deepslate' : 'stone';
    const rockAlt = styleKey === 'canyon_cave' ? 'red_sandstone' : 'andesite';
    const rockMoss = styleKey === 'canyon_cave' ? 'terracotta' : 'mossy_cobblestone';
    const topTurf = meta.params.snowCap ? 'snow_block' : b.style.ground;
    const hasWaterfall = meta.params.waterfall !== false;

    // Step 1: Natural terrain apron & mountain rock base
    b.groundPad(-rx - 2, -d, rx + 2, 5, 0, b.style.ground);
    b.phase(1);
    for (let y = 1; y <= mountainH; y++) {
      // Taper mountain naturally as it rises and curves back
      const yRatio = y / mountainH;
      const layerHalfW = Math.round(rx + 1 - yRatio * 2.2);
      const frontZ = y <= caveR + 1 ? 1 : Math.round(1 - (y - caveR) * 0.8);
      for (let x = -layerHalfW; x <= layerHalfW; x++) {
        const maxZ = frontZ - edgeTaperHelper(x, layerHalfW);
        for (let z = -d + 1 + Math.floor(yRatio * 2); z <= maxZ; z++) {
          const isTop = y === mountainH || z === maxZ && y > caveR + 1;
          const mat = isTop
            ? topTurf
            : (x + y + z) % 5 === 0
            ? rockMoss
            : (x * 3 + y) % 4 === 0
            ? rockAlt
            : rockMain;
          b.set(x, y, z, mat, {
            phase: y === 1 ? 1 : 3,
            exteriorWall: y > 1 && (z >= maxZ - 1 || Math.abs(x) >= layerHalfW - 1 || y >= mountainH - 1),
          });
        }
      }
    }

    // Carve out the spacious interior cave chamber & arched cave mouth!
    for (let y = 2; y <= caveR + 2; y++) {
      for (let x = -caveR; x <= caveR; x++) {
        const normX = x / (caveR + 0.35);
        const normY = (y - 1.5) / (caveR + 0.45);
        if (normX * normX + normY * normY <= 1.0) {
          for (let z = -d + 3; z <= 3; z++) {
            b.del(x, y, z);
          }
        }
      }
    }

    // Step 2: Wooden cave floor & protruding front porch deck
    b.phase(2);
    for (let x = -caveR; x <= caveR; x++) {
      for (let z = -d + 3; z <= 0; z++) {
        if (Math.abs(x) <= caveR - (z < -d + 5 ? 1 : 0)) {
          b.set(x, 1, z, b.style.floor, { role: 'floor' });
        }
      }
    }
    // Front cave porch deck & steps
    b.fill(-caveR + 1, 1, 1, caveR - 1, 1, 2, b.style.floor, { role: 'floor' });
    b.set(0, 1, 3, b.style.roofStair, { role: 'floor', facing: 'north', half: 'bottom' });
    b.fill(-1, 0, 3, 1, 0, 5, b.style.path, { role: 'path' });

    // Mezzanine sleeping loft at rear of cave
    const loftZ = -d + 5;
    if (caveR >= 4) {
      b.fill(-caveR + 1, 4, -d + 3, caveR - 1, 4, loftZ, b.style.trimSlab || 'spruce_slab', {
        role: 'trim',
        half: 'top',
      });
      for (let y = 2; y <= 4; y++) {
        b.set(-caveR + 1, y, loftZ, 'ladder', { facing: 'south' });
      }
    }

    // Step 3: Iconic Recessed Curved Timber-and-Glass Cave Facade (at z = 0)
    b.phase(3);
    for (let y = 2; y <= caveR + 1; y++) {
      for (let x = -caveR; x <= caveR; x++) {
        const dist = Math.sqrt((x / (caveR + 0.25)) ** 2 + ((y - 1.5) / (caveR + 0.35)) ** 2);
        if (dist > 1.02) continue;
        const isArchRing = dist >= 0.78 || Math.abs(x) === caveR;
        if (isArchRing) {
          b.set(x, y, 0, b.style.pillar, {
            role: 'pillar',
            axis: Math.abs(x) < 2 && y >= caveR ? 'x' : 'y',
            exteriorWall: true,
          });
        } else if (x === 0 && (y === 2 || y === 3)) {
          // Doorway reserved below
        } else if (Math.abs(x) === 1 && y <= 4) {
          // Timber mullions flanking the door
          b.set(x, y, 0, b.style.wall, { role: 'wall', exteriorWall: true });
        } else if (y === 2) {
          // Lower wainscot plank wall under big cave windows
          b.set(x, y, 0, b.style.wall, { role: 'wall', exteriorWall: true });
        } else {
          // Big glowing curved cave windows!
          b.set(x, y, 0, b.style.glass, { role: 'glass', exteriorWall: true });
        }
      }
    }
    b.doorway(0, 2, 0, 'south', true, false);

    // Step 4: Rugged overhanging cave brow & timber support ribs
    b.phase(4);
    for (let x = -caveR; x <= caveR; x++) {
      const archY = Math.round(1.8 + Math.sqrt(Math.max(0, 1 - (x / (caveR + 0.6)) ** 2)) * (caveR + 0.4));
      b.set(x, archY, 1, rockMain, { exteriorWall: true });
      if (Math.abs(x) <= caveR - 1) {
        b.set(x, archY, 2, (x + archY) % 2 === 0 ? rockMoss : rockMain, { exteriorWall: true });
      }
    }

    // Step 5: Waterfall, pond, porch railings, hanging cave lanterns & hilltop tree
    b.phase(5);
    for (let x = -caveR + 1; x <= caveR - 1; x++) {
      if (Math.abs(x) >= 2) {
        b.set(x, 2, 2, b.style.fence, { role: 'fence' });
      }
    }
    b.set(-2, 3, 2, b.style.light, { role: 'light' });
    b.set(2, 3, 2, b.style.light, { role: 'light' });
    // Hanging lantern from center of cave arch brow
    b.set(0, caveR, 1, 'chain');
    b.set(0, caveR - 1, 1, b.style.light, { role: 'light', half: 'top' });

    if (hasWaterfall) {
      const wfX = rx - 1;
      for (let y = 1; y <= mountainH - 1; y++) {
        b.set(wfX, y, 1, 'water');
      }
      b.fill(wfX - 1, 0, 1, wfX + 1, 0, 4, 'water');
      b.set(wfX, 0, 3, 'lily_pad');
    }
    // Hilltop nature crown on top of cave mountain
    b.tree(-2, mountainH, -3, 4, b.style.foliage, styleKey === 'spruce_cave' ? 'spruce' : styleKey === 'cherry_cave' ? 'cherry' : 'oak');
    b.bush(2, mountainH + 1, -2, b.style.foliage);
    b.set(-3, 1, 3, 'flower_red');
    b.set(-2, 1, 4, 'flower_gold');
    // Hanging leaves/vines draping cave brow
    b.set(-caveR + 1, caveR, 2, b.style.foliage);
    b.set(caveR - 1, caveR - 1, 2, b.style.foliage);

    // Step 6: Cozy cave interior + loft bed
    b.furnishRoom(-caveR + 1, 1, -d + 4, caveR - 1, -1, rng, { bed: caveR < 4 });
    if (caveR >= 4) {
      b.phase(6);
      b.set(caveR - 2, 5, -d + 4, b.style.bed, { facing: 'north' });
      b.set(caveR - 3, 5, -d + 4, 'bookshelf');
      b.set(0, 5, loftZ, b.style.light, { role: 'light' });
    }
    return b;
  }

  // =========================================================================
  // 2. TWO-STORY CLIFF-EYE LUSH CAVE HOUSE
  // Tall terraced cliff face with ground-level arched cave entrance AND an
  // upper 2nd-floor panoramic cliff window + cantilevered wooden lookout deck!
  // =========================================================================
  if (arch === 'lush_cliff_cave_house') {
    const halfW = Math.max(6, Math.floor(w / 2));
    const cliffH = 12;
    const rock = styleKey === 'canyon_cave' ? 'sandstone' : 'stone';
    const moss = styleKey === 'canyon_cave' ? 'red_sandstone' : 'moss_block';

    b.groundPad(-halfW - 2, -d, halfW + 2, 5, 0, b.style.ground);
    b.phase(1);
    // Build cliff mountain mass
    for (let y = 1; y <= cliffH; y++) {
      const inset = y > 9 ? y - 9 : 0;
      for (let x = -halfW + inset; x <= halfW - inset; x++) {
        const zFront = 1 - (Math.abs(x) >= halfW - 1 ? 1 : 0) - (y > 10 ? 1 : 0);
        for (let z = -d + 1; z <= zFront; z++) {
          const isCrown = y >= cliffH - 1;
          const mat = isCrown ? moss : (x + y * 2 + z) % 4 === 0 ? 'andesite' : (x + y) % 6 === 0 ? 'mossy_cobblestone' : rock;
          b.set(x, y, z, mat, {
            phase: y === 1 ? 1 : 3,
            exteriorWall: y > 1 && (z >= zFront - 1 || Math.abs(x) >= halfW - inset - 1 || isCrown),
          });
        }
      }
    }

    // Carve Floor 1 & Floor 2 cave chambers
    b.clear(-halfW + 2, 2, -d + 3, halfW - 2, 5, 2);
    b.clear(-halfW + 2, 7, -d + 3, halfW - 2, 10, 2);

    // Step 2: Two cave floors + cantilevered upper cliff balcony!
    b.phase(2);
    b.fill(-halfW + 2, 1, -d + 3, halfW - 2, 1, 2, b.style.floor, { role: 'floor' });
    b.fill(-halfW + 2, 6, -d + 3, halfW - 2, 6, 1, b.style.floor, { role: 'floor' });
    // Cantilevered 2nd-story wooden lookout balcony projecting out of the cliff!
    b.fill(1, 6, 1, halfW - 2, 6, 3, b.style.floor, { role: 'floor' });
    // Angled log braces under balcony
    b.set(1, 5, 2, b.style.pillar);
    b.set(halfW - 2, 5, 2, b.style.pillar);
    // Indoor ladder connecting Floor 1 -> Floor 2
    for (let y = 2; y <= 6; y++) {
      b.set(-halfW + 2, y, -d + 3, 'ladder', { facing: 'south' });
    }

    // Step 3: Dual-level timber & glass cliff facades
    b.phase(3);
    // Ground floor facade (z = 0)
    b.fill(-halfW + 2, 2, 0, halfW - 2, 5, 0, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(-halfW + 2, 2, 0, halfW - 2, 5, 0, b.style.pillar);
    b.fill(-halfW + 2, 5, 0, halfW - 2, 5, 0, b.style.pillar, { axis: 'x', exteriorWall: true });
    b.doorway(-1, 2, 0, 'south');
    b.window(1, 3, 0, Math.max(2, halfW - 4), 2, 'x', true, 'south');
    b.window(-halfW + 3, 3, 0, Math.max(1, halfW - 5), 2, 'x', true, 'south');

    // Second floor cliff-eye panoramic window + balcony door (z = 0)
    b.fill(-halfW + 2, 7, 0, halfW - 2, 10, 0, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(-halfW + 2, 7, 0, halfW - 2, 10, 0, b.style.pillar);
    b.fill(-halfW + 2, 10, 0, halfW - 2, 10, 0, b.style.pillar, { axis: 'x', exteriorWall: true });
    // Round/wide cliff-eye glass bay on left, balcony door on right
    b.fill(-halfW + 3, 8, 0, -1, 9, 0, b.style.glass, { role: 'glass', exteriorWall: true });
    b.doorway(2, 7, 0, 'south', false, false);
    if (halfW - 3 >= 4) {
      b.window(4, 8, 0, halfW - 6, 2, 'x', false);
    }

    // Step 4: Natural overhanging rock arches over both openings
    b.phase(4);
    b.fill(-halfW + 1, 11, 0, halfW - 1, 11, 1, rock, { exteriorWall: true });
    b.fill(-halfW + 2, 11, 2, 0, 11, 2, moss, { exteriorWall: true });

    // Step 5: Balcony railing, hanging vines, creek & bridge!
    b.phase(5);
    for (let x = 1; x <= halfW - 2; x++) {
      b.set(x, 7, 3, b.style.fence, { role: 'fence' });
    }
    b.set(1, 7, 2, b.style.fence, { role: 'fence' });
    b.set(halfW - 2, 7, 2, b.style.fence, { role: 'fence' });
    b.set(1, 8, 3, b.style.light, { role: 'light' });
    b.set(halfW - 2, 8, 3, b.style.light, { role: 'light' });

    // Creek across front of cliff with small wooden footbridge
    b.fill(-halfW - 1, 0, 3, halfW + 1, 0, 4, 'water');
    b.fill(-2, 1, 2, 0, 1, 5, b.style.roofSlab, { role: 'floor', half: 'bottom' });
    // Waterfall feeding the creek on left side
    for (let y = 1; y <= 10; y++) b.set(-halfW, y, 1, 'water');
    // Hanging lush azalea vines
    for (let y = 8; y <= 11; y++) b.set(0, y, 2, b.style.foliage);
    b.set(-halfW + 2, 10, 1, b.style.foliage);
    b.tree(2, cliffH, -3, 5, b.style.foliage, styleKey === 'cherry_cave' ? 'cherry' : 'oak');

    // Step 6: Furnish both cave floors
    b.furnishRoom(-halfW + 3, 1, -d + 4, halfW - 3, -1, rng, { bed: false });
    b.furnishRoom(-halfW + 3, 6, -d + 4, halfW - 3, -1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 3. CANYON / RAVINE TWIN-BAY HANGING CAVE HOUSE
  // Twin arched cave bays joined by an exterior cliffside hanging walkway!
  // =========================================================================
  if (arch === 'canyon_cave_house') {
    const halfW = Math.max(7, Math.floor(w / 2));
    const cliffH = 10;
    const rock = styleKey === 'canyon_cave' ? 'sandstone' : 'cobbled_deepslate';
    const rockTrim = styleKey === 'canyon_cave' ? 'red_sandstone' : 'tuff_bricks';

    b.groundPad(-halfW - 1, -d + 1, halfW + 1, 4, 0, styleKey === 'canyon_cave' ? 'sand' : 'stone');
    // Ravine river below the hanging cave house!
    b.fill(-halfW - 1, 0, 1, halfW + 1, 0, 4, 'water');

    b.phase(1);
    for (let y = 1; y <= cliffH; y++) {
      for (let x = -halfW; x <= halfW; x++) {
        for (let z = -d + 2; z <= 0; z++) {
          const mat = y === cliffH ? b.style.ground : (x + y + z) % 3 === 0 ? rockTrim : rock;
          b.set(x, y, z, mat, {
            phase: y === 1 ? 1 : 3,
            exteriorWall: y > 1 && (z >= -1 || Math.abs(x) >= halfW - 1 || y === cliffH),
          });
        }
      }
    }
    // Carve left & right cave rooms + connecting tunnel inside cliff
    b.clear(-halfW + 2, 4, -d + 4, -2, 8, 1);
    b.clear(2, 4, -d + 4, halfW - 2, 8, 1);
    b.clear(-2, 4, -d + 4, 2, 7, -2);

    // Step 2: Elevated cave floors & exterior hanging cliffwalk bridge (y = 3)
    b.phase(2);
    b.fill(-halfW + 2, 3, -d + 4, halfW - 2, 3, 0, b.style.floor, { role: 'floor' });
    b.fill(-halfW + 2, 3, 1, halfW - 2, 3, 2, b.style.floor, { role: 'floor' });
    // Stone arch bridge crossing the ravine river to center of cliffwalk
    b.fill(-1, 1, 4, 1, 2, 4, rockTrim);
    b.fill(-1, 3, 3, 1, 3, 4, b.style.floor, { role: 'floor' });

    // Step 3: Twin arched timber-and-glass cave bay facades
    b.phase(3);
    for (const [bx1, bx2] of [[-halfW + 2, -2], [2, halfW - 2]] as [number, number][]) {
      b.fill(bx1, 4, 0, bx2, 7, 0, b.style.wall, { role: 'wall', exteriorWall: true });
      b.pillars(bx1, 4, 0, bx2, 7, 0, b.style.pillar);
      b.fill(bx1, 7, 0, bx2, 7, 0, b.style.pillar, { axis: 'x', exteriorWall: true });
      b.fill(bx1 + 1, 5, 0, bx2 - 1, 6, 0, b.style.glass, { role: 'glass', exteriorWall: true });
    }
    b.doorway(-3, 4, 0, 'south', false, false);
    b.doorway(3, 4, 0, 'south', false, false);

    // Step 4: Timber canopy awning over hanging cliffwalk
    b.phase(4);
    b.fill(-halfW + 2, 8, 1, halfW - 2, 8, 2, b.style.roofSlab, { role: 'roof', half: 'bottom' });

    // Step 5: Hanging chains supporting cliffwalk, fences & lanterns
    b.phase(5);
    for (let x = -halfW + 2; x <= halfW - 2; x++) {
      if (Math.abs(x) > 1) b.set(x, 4, 2, b.style.fence, { role: 'fence' });
    }
    for (const cx of [-halfW + 2, -2, 2, halfW - 2]) {
      b.fill(cx, 5, 2, cx, 7, 2, 'chain');
      b.set(cx, 5, 2, b.style.light, { role: 'light' });
    }
    b.bush(-halfW + 2, cliffH + 1, -2, b.style.foliage);
    b.bush(halfW - 2, cliffH + 1, -1, b.style.foliage);

    // Step 6: Furnish left wing (living/kitchen) & right wing (bedroom/study)
    b.furnishRoom(-halfW + 2, 3, -d + 4, -2, -1, rng, { bed: false });
    b.furnishRoom(2, 3, -d + 4, halfW - 2, -1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 4. AMETHYST GEODE SANCTUM
  // =========================================================================
  if (arch === 'geode_sanctum') {
    const r = Number(meta.params.r || Math.max(4, Math.floor(w / 2)));
    const shellMat = String(meta.params.shellMat || 'obsidian');
    const innerMat = String(meta.params.innerMat || 'amethyst_block');
    b.phase(1);
    b.circleFloor(0, 0, 0, r + 1, 'basalt_pillar');
    b.phase(2);
    b.circleFloor(0, 1, 0, r - 1, 'diorite');
    b.circleFloor(0, 1, 0, Math.min(2, r - 2), 'water');
    b.set(0, 1, 0, 'sea_lantern');
    b.phase(3);
    for (let dy = 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        for (let dz = -r - 1; dz <= 1; dz++) {
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist >= r - 0.8 && dist <= r + 0.5) {
            b.set(dx, dy, dz, dy > r - 2 ? shellMat : innerMat, { exteriorWall: true });
          } else if (dist >= r - 1.5 && dist < r - 0.8 && (dx + dy + dz) % 2 === 0) {
            b.set(dx, dy, dz, innerMat);
          }
        }
      }
    }
    b.phase(4);
    b.circleFloor(0, r + 1, -1, 2.5, 'diorite');
    b.phase(5);
    b.set(0, r, 0, 'chain');
    b.set(0, r - 1, 0, 'soul_lantern', { half: 'top' });
    b.set(-3, 2, 1, innerMat);
    b.set(3, 2, 1, innerMat);
    b.set(-2, 2, -2, 'enchanting_table');
    b.furnishRoom(-2, 1, -2, 2, 1, rng, { bed: true, kitchen: false, carpet: false });
    return b;
  }

  // =========================================================================
  // 5. REDSTONE STICKY-PISTON SECRET BUNKER
  // =========================================================================
  if (arch === 'piston_bunker') {
    b.phase(1);
    b.fill(0, 0, 0, w, 0, d, 'deepslate_bricks', { role: 'foundation' });
    b.phase(2);
    b.fill(1, 1, 1, w - 1, 1, d - 1, 'andesite', { role: 'floor' });
    b.phase(3);
    b.fill(0, 1, 0, w, 5, 0, 'deepslate_bricks', { role: 'wall', exteriorWall: true });
    b.fill(0, 1, 0, 0, 5, d, 'deepslate_bricks', { role: 'wall', exteriorWall: true });
    b.fill(w, 1, 0, w, 5, d, 'deepslate_bricks', { role: 'wall', exteriorWall: true });
    b.phase(4);
    b.fill(0, 6, 0, w, 6, d - 1, 'dirt');
    b.fill(0, 7, 0, w, 7, d - 1, 'grass_block');
    b.phase(5);
    b.set(w - 1, 2, d - 2, 'piston', { facing: 'west' });
    b.set(w - 1, 3, d - 2, 'piston', { facing: 'west' });
    b.set(w - 2, 2, d - 2, 'iron_block');
    b.set(w - 2, 3, d - 2, 'iron_block');
    b.set(w - 1, 1, d - 1, 'redstone_dust');
    b.set(w - 2, 1, d - 1, 'repeater', { facing: 'west' });
    b.set(w - 3, 1, d - 1, 'redstone_dust');
    b.set(w - 4, 1, d - 1, 'redstone_dust');
    b.set(1, 5, 1, 'sea_lantern');
    b.set(w - 2, 5, 1, 'sea_lantern');
    b.set(3, 8, 2, 'trapdoor', { tip: 'Hidden surface hatch leading down ladder' });
    b.furnishRoom(1, 1, 1, w - 3, d - 2, rng);
    return b;
  }

  // =========================================================================
  // 6. FALLOUT VAULT SHELTER (default bunker)
  // =========================================================================
  b.phase(1);
  b.fill(0, 0, 0, w, 0, d, b.style.foundation, { role: 'foundation' });
  b.phase(2);
  b.fill(1, 1, 1, w - 1, 1, d - 1, b.style.floor, { role: 'floor' });
  b.phase(3);
  b.fill(0, 1, 0, w, 5, 0, b.style.wall, { role: 'wall', exteriorWall: true });
  b.fill(0, 1, 0, 0, 5, d, b.style.wall, { role: 'wall', exteriorWall: true });
  b.fill(w, 1, 0, w, 5, d, b.style.wall, { role: 'wall', exteriorWall: true });
  b.fill(Math.floor(w / 2) - 1, 1, 0, Math.floor(w / 2) + 1, 4, 0, 'iron_block');
  b.set(Math.floor(w / 2), 2, 0, 'iron_door', { facing: 'south' });
  b.phase(4);
  b.fill(0, 6, 0, w, 6, d - 1, b.style.roof, { role: 'roof' });
  b.fill(2, 6, 2, w - 2, 6, d - 2, 'sea_lantern');
  b.phase(5);
  b.fill(1, 1, 1, 1, 1, d - 2, 'farmland');
  b.fill(1, 2, 1, 1, 2, d - 2, 'wheat');
  b.set(w - 1, 2, 2, 'anvil');
  b.set(w - 1, 2, 3, 'cauldron');
  b.fill(w - 3, 7, 1, w - 1, 7, 3, 'iron_block');
  b.set(w - 2, 7, 2, 'trapdoor');
  b.furnishRoom(2, 1, 1, w - 2, d - 2, rng);
  return b;
}

function edgeTaperHelper(x: number, halfW: number): number {
  const ratio = Math.abs(x) / Math.max(1, halfW);
  if (ratio > 0.85) return 2;
  if (ratio > 0.65) return 1;
  return 0;
}
