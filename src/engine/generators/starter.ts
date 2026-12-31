import { BlueprintMeta } from '../types';
import { StyleSpec, VoxelBuilder, createRng } from '../builder';

const STARTER_STYLES: Record<string, Partial<StyleSpec>> = {
  oak: {
    foundation: 'cobblestone', wall: 'oak_planks', wallAlt: 'stripped_oak_log', trim: 'spruce_planks',
    pillar: 'oak_log', roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks', roofTrimStair: 'dark_oak_stairs', roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks', accent: 'cobblestone', fence: 'oak_fence', light: 'lantern', carpet: 'carpet_emerald',
  },
  spruce: {
    foundation: 'cobbled_deepslate', wall: 'spruce_planks', wallAlt: 'stripped_spruce_log', trim: 'dark_oak_planks',
    pillar: 'spruce_log', roof: 'dark_oak_planks', roofStair: 'dark_oak_stairs', roofSlab: 'dark_oak_slab',
    roofTrim: 'cobblestone', roofTrimStair: 'cobble_stairs', roofTrimSlab: 'cobble_slab',
    floor: 'oak_planks', accent: 'stone_bricks', fence: 'spruce_fence', foliage: 'spruce_leaves', carpet: 'carpet_red',
  },
  birch: {
    foundation: 'stone_bricks', wall: 'birch_planks', wallAlt: 'diorite', trim: 'oak_planks',
    pillar: 'birch_log', roof: 'oak_planks', roofStair: 'oak_stairs', roofSlab: 'oak_slab',
    roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab',
    floor: 'birch_planks', accent: 'bricks', fence: 'birch_fence', carpet: 'carpet_gold',
  },
  dirt_upgrade: {
    foundation: 'dirt', wall: 'oak_planks', wallAlt: 'cobblestone', trim: 'oak_log',
    pillar: 'oak_log', roof: 'oak_planks', roofStair: 'oak_stairs', roofSlab: 'oak_slab',
    roofTrim: 'cobblestone', roofTrimStair: 'cobble_stairs', roofTrimSlab: 'cobble_slab',
    floor: 'oak_planks', accent: 'cobblestone', fence: 'oak_fence', light: 'torch', carpet: 'carpet_cream',
  },
  sandstone: {
    foundation: 'cut_sandstone', wall: 'sandstone', wallAlt: 'birch_planks', trim: 'acacia_planks',
    pillar: 'oak_log', roof: 'acacia_planks', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab',
    roofTrim: 'sandstone', roofTrimStair: 'sandstone_stairs', roofTrimSlab: 'sandstone_slab',
    floor: 'birch_planks', accent: 'terracotta', fence: 'birch_fence', ground: 'sand', carpet: 'carpet_gold',
  },
  acacia: {
    foundation: 'andesite', wall: 'acacia_planks', wallAlt: 'white_terracotta', trim: 'dark_oak_planks',
    pillar: 'oak_log', roof: 'dark_oak_planks', roofStair: 'dark_oak_stairs', roofSlab: 'dark_oak_slab',
    roofTrim: 'acacia_planks', roofTrimStair: 'brick_stairs', roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks', accent: 'bricks', fence: 'oak_fence', carpet: 'carpet_red',
  },
};

export function generateStarter(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const styleKey = String(meta.params.styleKey || 'oak');
  const b = new VoxelBuilder(STARTER_STYLES[styleKey] || STARTER_STYLES.oak);
  const arch = meta.archetype;
  const w = Number(meta.params.w || 7);
  const d = Number(meta.params.d || 6);
  const h = Number(meta.params.h || 4);

  if (arch === 'dirt_dugout') {
    // Dirt-to-diamond hill dugout with glass facade & roof garden
    b.groundPad(-2, -2, w + 2, d + 2, 0);
    // Hill mound behind and around
    b.phase(1);
    b.fill(0, 1, 0, w, 1, d, b.style.foundation, { role: 'foundation' });
    b.fill(-1, 1, -1, w + 1, h, d - 1, 'dirt');
    b.fill(-1, h, -1, w + 1, h + 1, d, 'grass_block');
    b.clear(1, 2, 1, w - 1, h - 1, d - 1);
    // Floor framing
    b.phase(2);
    b.fill(1, 1, 1, w - 1, 1, d, b.style.floor, { role: 'floor' });
    // Front timber wall framed into the hill
    b.phase(3);
    b.fill(0, 2, d, w, h - 1, d, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(0, 1, d, w, h, d, b.style.pillar);
    const doorX = Math.floor(w / 2);
    b.doorway(doorX, 2, d, 'south');
    b.window(1, 3, d, Math.max(1, doorX - 2), 1, 'x', true, 'south');
    b.window(doorX + 2, 3, d, Math.max(1, w - doorX - 2), 1, 'x', true, 'south');
    // Stepped dirt overhang lip
    b.phase(4);
    b.fill(0, h, d, w, h, d + 1, b.style.roofSlab, { role: 'roof', half: 'bottom' });
    // Roof wheat garden & campfire
    b.phase(5);
    b.fill(1, h + 1, 1, Math.min(w - 2, 4), h + 1, 3, 'farmland');
    b.fill(1, h + 2, 1, Math.min(w - 2, 4), h + 2, 3, 'wheat');
    b.set(Math.min(w - 1, 5), h + 1, 2, 'water');
    b.lanternPost(w + 1, 0, d + 1, 2);
    b.fill(doorX, 0, d + 1, doorX, 0, d + 2, b.style.path, { role: 'path' });
    b.set(w - 1, h + 2, d - 1, 'flower_gold');
    b.set(w, h + 2, d - 2, 'flower_red');
    // Interior
    b.furnishRoom(1, 1, 1, w - 1, d - 1, rng);
    return b;
  }

  if (arch === 'a_frame') {
    // Classic steep A-frame wooden starter cabin
    b.groundPad(-2, -2, w + 2, d + 3, 0);
    b.phase(1);
    b.fill(0, 1, 0, w, 1, d, b.style.foundation, { role: 'foundation' });
    b.phase(2);
    b.fill(1, 1, 1, w - 1, 1, d - 1, b.style.floor, { role: 'floor' });
    b.fill(0, 1, d + 1, w, 1, d + 2, b.style.floor, { role: 'floor' });
    // Low side walls & glazed front/back gable triangles
    const half = Math.floor(w / 2);
    b.phase(3);
    for (let z = 0; z <= d; z++) {
      b.set(0, 2, z, b.style.wall, { role: 'wall', exteriorWall: true });
      b.set(w, 2, z, b.style.wall, { role: 'wall', exteriorWall: true });
    }
    // Steep A-frame rafters + triangle glass facade
    b.phase(4);
    for (let step = 0; step <= half + 1; step++) {
      const y = 2 + step;
      for (let z = -1; z <= d + 1; z++) {
        if (step <= half) {
          b.set(step, y, z, b.style.roofStair, { role: 'roof', facing: 'east', half: 'bottom' });
          b.set(w - step, y, z, b.style.roofStair, { role: 'roof', facing: 'west', half: 'bottom' });
        }
      }
      // Front and rear infill walls
      for (let x = step + 1; x <= w - step - 1; x++) {
        const isGlass = y >= 4 && x > step + 1 && x < w - step - 1;
        b.set(x, y, 0, isGlass ? b.style.glass : b.style.wallAlt, { phase: 3, role: isGlass ? 'glass' : 'wallAlt', exteriorWall: true });
        b.set(x, y, d, isGlass ? b.style.glass : b.style.wallAlt, { phase: 3, role: isGlass ? 'glass' : 'wallAlt', exteriorWall: true });
      }
    }
    b.fill(half, 2 + half + 1, -1, half, 2 + half + 1, d + 1, b.style.roofTrimSlab || b.style.roofSlab, { role: 'roofTrim', half: 'bottom' });
    b.doorway(half, 2, d, 'south');
    b.phase(5);
    b.set(0, 2, d + 2, b.style.fence, { role: 'fence' });
    b.set(w, 2, d + 2, b.style.fence, { role: 'fence' });
    b.set(0, 3, d + 2, b.style.light, { role: 'light' });
    b.set(w, 3, d + 2, b.style.light, { role: 'light' });
    b.chimney(w - 1, 2, 2 + half + 2, 1);
    b.tree(-2, 0, 1, 5, b.style.foliage, 'spruce');
    b.bush(w + 2, 1, d, b.style.foliage);
    b.furnishRoom(1, 1, 1, w - 1, d - 1, rng);
    return b;
  }

  if (arch === 'stilted_riverside') {
    // Riverside shack raised on wooden stilts over water
    b.groundPad(-2, -2, w + 3, d + 4, 0, 'water');
    b.fill(-2, 0, -2, w + 3, 0, 0, b.style.ground);
    b.fill(-2, 0, 1, 0, 0, d + 4, b.style.ground);
    b.phase(1);
    const stiltH = 3;
    b.pillars(0, 0, 0, w, stiltH, d, b.style.pillar);
    b.pillars(0, 0, d + 1, w, stiltH, d + 2, b.style.pillar);
    // Wooden deck & dock
    b.phase(2);
    b.fill(0, stiltH, 0, w, stiltH, d + 2, b.style.floor, { role: 'floor' });
    b.fill(1, 1, d + 3, 3, 1, d + 4, b.style.trimSlab || 'spruce_slab', { role: 'trim', half: 'bottom' });
    // Stair ramp down to bank
    for (let i = 0; i < stiltH; i++) {
      b.set(-1, stiltH - i, 1 + i, b.style.roofStair, { role: 'floor', facing: 'north' });
    }
    b.phase(3);
    b.hollowBox(0, stiltH + 1, 0, w, stiltH + h, d, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(0, stiltH + 1, 0, w, stiltH + h, d, b.style.pillar);
    b.doorway(Math.floor(w / 2), stiltH + 1, d, 'south');
    b.window(2, stiltH + 2, d, 1, 2, 'x');
    b.window(w - 2, stiltH + 2, d, 1, 2, 'x');
    b.window(w, stiltH + 2, 2, Math.max(2, d - 3), 2, 'z', true, 'east');
    b.gabledRoof(0, stiltH + h + 1, 0, w, d, 'x', 1, false);
    b.phase(5);
    b.fill(0, stiltH + 1, d + 2, w, stiltH + 1, d + 2, b.style.fence, { role: 'fence' });
    b.del(Math.floor(w / 2), stiltH + 1, d + 2);
    b.set(0, stiltH + 2, d + 2, b.style.light, { role: 'light' });
    b.set(w, stiltH + 2, d + 2, b.style.light, { role: 'light' });
    b.set(w + 2, 0, 3, 'lily_pad');
    b.set(w + 1, 0, d + 1, 'sugar_cane');
    b.set(w + 2, 1, d + 1, 'sugar_cane');
    b.furnishRoom(1, stiltH, 1, w - 1, d - 1, rng);
    return b;
  }

  if (arch === 'l_shaped') {
    // L-shaped homestead with courtyard garden
    const wingW = Math.max(4, Math.floor(w * 0.55));
    const wingD = Math.max(4, Math.floor(d * 0.75));
    b.groundPad(-2, -2, w + wingW + 1, d + wingD + 1, 0);
    b.phase(1);
    b.fill(0, 1, 0, w, 1, d, b.style.foundation, { role: 'foundation' });
    b.fill(0, 1, d, wingW, 1, d + wingD, b.style.foundation, { role: 'foundation' });
    b.phase(2);
    b.fill(1, 1, 1, w - 1, 1, d - 1, b.style.floor, { role: 'floor' });
    b.fill(1, 1, d, wingW - 1, 1, d + wingD - 1, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, 2, 0, w, h + 1, d, b.style.wall, { role: 'wall', exteriorWall: true });
    b.hollowBox(0, 2, d, wingW, h + 1, d + wingD, b.style.wallAlt, { role: 'wallAlt', exteriorWall: true });
    // Clear interior doorway between wings
    b.clear(1, 2, d, wingW - 1, h, d);
    b.pillars(0, 1, 0, w, h + 1, d, b.style.pillar);
    b.pillars(0, 1, d, wingW, h + 1, d + wingD, b.style.pillar);
    b.doorway(wingW + 1, 2, d, 'south');
    b.window(2, 3, 0, w - 4, 2, 'x', true, 'north');
    b.window(wingW, 3, d + 2, Math.max(1, wingD - 3), 2, 'z', true, 'east');
    b.window(1, 3, d + wingD, Math.max(1, wingW - 2), 2, 'x', true, 'south');
    b.gabledRoof(0, h + 2, 0, w, d, 'x', 1, false);
    b.gabledRoof(0, h + 2, d, wingW, d + wingD, 'z', 1, false);
    b.phase(5);
    b.chimney(w - 1, 2, h + 5, 1);
    // Courtyard planters & path
    b.fill(wingW + 1, 0, d + 1, wingW + 1, 0, d + wingD, b.style.path, { role: 'path' });
    b.fill(wingW + 2, 1, d + 2, w, 1, d + wingD - 1, b.style.fence, { role: 'fence' });
    b.set(wingW + 3, 1, d + 2, 'flower_red');
    b.set(wingW + 3, 1, d + 3, 'flower_gold');
    b.lanternPost(wingW + 2, 0, d + wingD, 2);
    b.furnishRoom(1, 1, 1, w - 1, d - 1, rng);
    b.furnishRoom(1, 1, d + 1, wingW - 1, d + wingD - 1, rng, { bed: false, kitchen: false, library: true });
    return b;
  }

  if (arch === 'watchtower') {
    // Tall timber watchtower starter base with balcony
    const s = Math.max(5, w);
    const towerH = h + 6;
    b.groundPad(-3, -3, s + 3, s + 3, 0);
    b.phase(1);
    b.fill(0, 1, 0, s, 1, s, b.style.foundation, { role: 'foundation' });
    b.fill(0, 2, 0, s, 3, s, b.style.foundation, { role: 'foundation' });
    b.clear(1, 2, 1, s - 1, 3, s - 1);
    b.phase(2);
    b.fill(1, 1, 1, s - 1, 1, s - 1, b.style.floor, { role: 'floor' });
    b.fill(1, 5, 1, s - 1, 5, s - 1, b.style.floor, { role: 'floor' });
    b.fill(0, 9, 0, s, 9, s, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, 4, 0, s, 8, s, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(0, 1, 0, s, towerH, s, b.style.pillar);
    b.doorway(Math.floor(s / 2), 2, s, 'south');
    // Balcony parapet on top
    b.fill(-1, 9, -1, s + 1, 9, s + 1, b.style.trim, { role: 'trim' });
    b.clear(0, 9, 0, s, 9, s);
    b.hollowBox(-1, 10, -1, s + 1, 10, s + 1, b.style.fence, { role: 'fence' });
    b.window(Math.floor(s / 2), 6, 0, 1, 2, 'x');
    b.window(Math.floor(s / 2), 6, s, 1, 2, 'x');
    b.window(0, 6, Math.floor(s / 2), 1, 2, 'z');
    b.window(s, 6, Math.floor(s / 2), 1, 2, 'z');
    b.hipRoof(-1, towerH + 1, -1, s + 1, s + 1, 1);
    b.phase(5);
    b.set(-1, 11, -1, b.style.light, { role: 'light' });
    b.set(s + 1, 11, -1, b.style.light, { role: 'light' });
    b.set(-1, 11, s + 1, b.style.light, { role: 'light' });
    b.set(s + 1, 11, s + 1, b.style.light, { role: 'light' });
    // Ladder shaft inside
    for (let y = 2; y <= 9; y++) b.set(1, y, 1, 'ladder', { facing: 'south' });
    b.tree(s + 2, 0, -1, 5, b.style.foliage, 'spruce');
    b.furnishRoom(1, 1, 1, s - 1, s - 1, rng, { library: false });
    b.furnishRoom(1, 5, 1, s - 1, s - 1, rng, { kitchen: false, table: false });
    return b;
  }

  if (arch === 'cliffside_starter') {
    // Cantilevered cliffside cabin clinging to stone ledge
    b.groundPad(-2, -2, w + 2, d + 2, 0);
    b.phase(1);
    // Stone cliff face on the rear
    b.fill(-2, 0, -2, w + 2, h + 4, 2, 'stone');
    b.fill(-1, 1, 2, w + 1, 3, 4, 'cobblestone', { role: 'foundation' });
    b.fill(0, 1, 4, 1, 3, 4, b.style.pillar);
    b.fill(w - 1, 1, 4, w, 3, 4, b.style.pillar);
    b.phase(2);
    b.fill(0, 4, 1, w, 4, d + 1, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, 5, 1, w, 4 + h, d, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(0, 4, 1, w, 4 + h, d, b.style.pillar);
    b.window(1, 6, d, w - 1, 2, 'x', true, 'south');
    b.doorway(0, 5, Math.floor(d / 2) + 1, 'west');
    b.gabledRoof(0, 5 + h, 1, w, d, 'x', 1, false);
    b.phase(5);
    b.fill(0, 5, d + 1, w, 5, d + 1, b.style.fence, { role: 'fence' });
    b.lanternPost(-1, 0, d + 1, 3);
    b.set(1, h + 5, 0, 'azalea_leaves');
    b.set(w - 1, h + 5, -1, 'spruce_leaves');
    b.furnishRoom(1, 4, 2, w - 1, d - 1, rng);
    return b;
  }

  // Default: Compact Oak/Spruce Cabin with porch & optional chimney/farm patch
  const hasPorch = meta.params.porch !== false;
  const porchDepth = hasPorch ? 2 : 0;
  const ridgeAxis = (meta.params.ridgeAxis as 'x' | 'z') || 'x';
  const roofType = String(meta.params.roofType || 'gabled');

  b.groundPad(-2, -2, w + 2, d + porchDepth + 2, 0);
  b.phase(1);
  b.fill(0, 1, 0, w, 1, d, b.style.foundation, { role: 'foundation' });
  if (hasPorch) b.fill(0, 1, d + 1, w, 1, d + porchDepth, b.style.foundation, { role: 'foundation' });

  b.phase(2);
  b.fill(1, 1, 1, w - 1, 1, d - 1, b.style.floor, { role: 'floor' });
  if (hasPorch) b.porch(0, 1, d + 1, w, d + porchDepth, 'south');

  b.phase(3);
  b.hollowBox(0, 2, 0, w, h + 1, d, b.style.wall, { role: 'wall', exteriorWall: true });
  b.pillars(0, 1, 0, w, h + 1, d, b.style.pillar);

  const doorX = Math.floor(w / 2);
  b.doorway(doorX, 2, d, 'south');
  if (doorX - 2 >= 1) b.window(1, 3, d, Math.max(1, doorX - 2), 2, 'x', true, 'south');
  if (w - doorX - 2 >= 1) b.window(doorX + 2, 3, d, Math.max(1, w - doorX - 2), 2, 'x', true, 'south');
  b.window(2, 3, 0, Math.max(1, w - 4), 2, 'x', true, 'north');
  b.window(0, 3, 2, Math.max(1, d - 4), 2, 'z', true, 'west');
  b.window(w, 3, 2, Math.max(1, d - 4), 2, 'z', true, 'east');

  if (roofType === 'hip') {
    b.hipRoof(0, h + 2, 0, w, d, 1);
  } else if (roofType === 'gambrel') {
    b.gambrelRoof(0, h + 2, 0, w, d, ridgeAxis);
  } else {
    b.gabledRoof(0, h + 2, 0, w, d, ridgeAxis, 1, Boolean(meta.params.tallRoof));
  }

  b.phase(5);
  if (meta.params.chimney !== false) {
    b.chimney(w - 1, 2, h + 5, 1);
  }
  if (meta.params.farmPatch) {
    b.fill(-2, 0, 1, -1, 0, d - 1, 'farmland');
    b.fill(-2, 1, 1, -1, 1, d - 1, 'wheat');
  }
  b.fill(doorX, 0, d + porchDepth + 1, doorX, 0, d + porchDepth + 2, b.style.path, { role: 'path' });
  b.lanternPost(doorX + 2 <= w + 1 ? doorX + 2 : w + 1, 0, d + porchDepth + 1, 2);
  if (rng.chance(0.75)) b.tree(-2, 0, -1, rng.int(4, 6), b.style.foliage, styleKey === 'spruce' ? 'spruce' : 'oak');
  b.bush(w + 1, 1, 1, b.style.foliage);
  b.set(w + 1, 1, 3, rng.pick(['flower_red', 'flower_gold', 'flower_blue']));

  b.furnishRoom(1, 1, 1, w - 1, d - 1, rng);
  return b;
}
