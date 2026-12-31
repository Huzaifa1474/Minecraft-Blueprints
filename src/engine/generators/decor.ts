import { BlueprintMeta } from '../types';
import { StyleSpec, VoxelBuilder, createRng } from '../builder';

const DECOR_STYLES: Record<string, Partial<StyleSpec>> = {
  plaza: {
    foundation: 'stone_bricks', wall: 'quartz_block', wallAlt: 'diorite', trim: 'spruce_planks',
    pillar: 'quartz_pillar', roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks', roofTrimStair: 'dark_oak_stairs', roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks', accent: 'copper_block', fence: 'oak_fence', light: 'lantern',
  },
  interior: {
    foundation: 'oak_planks', wall: 'white_terracotta', wallAlt: 'stripped_spruce_log', trim: 'dark_oak_planks',
    pillar: 'dark_oak_log', roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks', roofTrimStair: 'dark_oak_stairs', roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks', accent: 'bricks', fence: 'dark_oak_fence', light: 'lantern',
  },
};

export function generateDecor(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const styleKey = String(meta.params.styleKey || 'plaza');
  const b = new VoxelBuilder(DECOR_STYLES[styleKey] || DECOR_STYLES.plaza);
  const arch = meta.archetype;
  const r = Number(meta.params.r || 4);

  if (arch === 'fountain') {
    b.groundPad(-r - 2, -r - 2, r + 2, r + 2, 0, 'stone_bricks');
    b.phase(1);
    b.circleFloor(0, 1, 0, r, 'quartz_block', { role: 'foundation' });
    b.phase(2);
    b.circleFloor(0, 1, 0, r - 1, 'prismarine_bricks');
    b.circleFloor(0, 1, 0, r - 1, 'water');
    b.phase(3);
    b.cylinder(0, 1, 0, 1.3, 4, 'quartz_pillar');
    b.circleFloor(0, 3, 0, 2, 'quartz_slab', { half: 'top' });
    b.set(0, 5, 0, 'water');
    b.set(0, 4, 0, 'sea_lantern');
    b.phase(5);
    b.lanternPost(-r, 0, -r, 2);
    b.lanternPost(r, 0, -r, 2);
    b.lanternPost(-r, 0, r, 2);
    b.lanternPost(r, 0, r, 2);
    b.set(-r + 1, 1, r + 1, 'flower_red');
    b.set(r - 1, 1, -r - 1, 'flower_gold');
    return b;
  }

  if (arch === 'covered_bridge') {
    const len = Number(meta.params.len || 13);
    b.groundPad(-1, -4, len + 1, 4, 0, 'water');
    b.fill(-1, 0, -4, 1, 0, 4, 'grass_block');
    b.fill(len - 1, 0, -4, len + 1, 0, 4, 'grass_block');
    b.phase(1);
    b.fill(0, 1, -2, 0, 3, 2, 'stone_bricks', { role: 'foundation' });
    b.fill(len, 1, -2, len, 3, 2, 'stone_bricks', { role: 'foundation' });
    b.phase(2);
    // Gentle arched bridge deck
    for (let x = 0; x <= len; x++) {
      const archY = 1 + Math.round(Math.sin((x / len) * Math.PI) * 2.1);
      b.fill(x, archY, -2, x, archY, 2, 'oak_planks', { role: 'floor' });
      if (x % 3 === 0) {
        b.set(x, archY + 1, -2, 'oak_log');
        b.set(x, archY + 2, -2, 'oak_log');
        b.set(x, archY + 3, -2, 'oak_log');
        b.set(x, archY + 1, 2, 'oak_log');
        b.set(x, archY + 2, 2, 'oak_log');
        b.set(x, archY + 3, 2, 'oak_log');
      } else {
        b.set(x, archY + 1, -2, 'oak_fence', { role: 'fence' });
        b.set(x, archY + 1, 2, 'oak_fence', { role: 'fence' });
      }
      b.fill(x, archY + 4, -2, x, archY + 4, 2, 'spruce_slab', { phase: 4, role: 'roof', half: 'bottom' });
    }
    b.phase(5);
    b.set(Math.floor(len / 2), 6, -2, 'lantern', { half: 'top' });
    b.set(Math.floor(len / 2), 6, 2, 'lantern', { half: 'top' });
    b.set(3, 0, 3, 'lily_pad');
    b.set(len - 3, 0, -3, 'lily_pad');
    return b;
  }

  if (arch === 'gazebo') {
    b.groundPad(-r - 2, -r - 2, r + 2, r + 2, 0);
    b.phase(1);
    b.circleFloor(0, 1, 0, r, 'stone_bricks', { role: 'foundation' });
    b.phase(2);
    b.circleFloor(0, 1, 0, r - 1, 'oak_planks', { role: 'floor' });
    b.phase(3);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = Math.round(Math.cos(a) * (r - 0.5));
      const pz = Math.round(Math.sin(a) * (r - 0.5));
      b.fill(px, 2, pz, px, 5, pz, 'spruce_log', { role: 'pillar' });
    }
    b.conicalSpire(0, 6, 0, r + 0.8, 5);
    b.phase(5);
    b.set(0, 5, 0, 'chain');
    b.set(0, 4, 0, 'lantern', { half: 'top' });
    b.set(0, 2, 0, 'table');
    b.set(-1, 2, 0, 'chair', { facing: 'east' });
    b.set(1, 2, 0, 'chair', { facing: 'west' });
    b.set(-r, 1, 2, 'flower_red');
    b.set(r, 1, -2, 'flower_blue');
    return b;
  }

  if (arch === 'campfire_circle') {
    const campR = Number(meta.params.campR || 5);
    const logMat = String(meta.params.logMat || 'spruce_log');
    const withTent = Boolean(meta.params.withTent);
    b.groundPad(-campR, -campR, campR, campR, 0);
    b.phase(1);
    b.circleFloor(0, 0, 0, Math.min(3, campR - 2), 'gravel');
    b.phase(2);
    b.set(0, 1, 0, 'campfire');
    // Log benches around the fire
    b.fill(-2, 1, 2, 2, 1, 2, logMat, { axis: 'x' });
    b.fill(-2, 1, -2, 2, 1, -2, logMat, { axis: 'x' });
    b.fill(-3, 1, -1, -3, 1, 1, logMat, { axis: 'z' });
    if (withTent) {
      b.phase(3);
      b.fill(-4, 1, -4, -1, 1, -3, 'oak_planks');
      b.fill(-4, 2, -4, -1, 2, -4, 'carpet_emerald');
      b.fill(-4, 1, -5, -1, 2, -5, 'white_terracotta');
    }
    b.phase(5);
    b.lanternPost(3, 0, -2, 2);
    b.set(3, 1, 1, 'barrel');
    b.set(3, 1, 2, 'chest', { facing: 'west' });
    b.tree(-campR + 1, 0, -campR + 1, 6, 'spruce_leaves', 'spruce');
    b.tree(campR - 1, 0, campR - 1, 5, 'oak_leaves', 'oak');
    return b;
  }

  if (arch === 'interior_diorama') {
    // Crisp open-front 2-wall cutaway interior design diorama (Living Room, Kitchen, Bedroom, Armory)
    const roomType = String(meta.params.roomType || 'living');
    const rw = 8;
    const rd = 7;
    b.phase(1);
    b.fill(0, 0, 0, rw, 0, rd, 'oak_planks', { role: 'floor' });
    b.phase(3);
    b.fill(0, 1, 0, rw, 4, 0, b.style.wall, { role: 'wall', exteriorWall: true });
    b.fill(0, 1, 0, 0, 4, rd, b.style.wallAlt, { role: 'wallAlt', exteriorWall: true });
    b.pillars(0, 1, 0, 0, 4, 0, b.style.pillar);
    b.pillars(rw, 1, 0, rw, 4, 0, b.style.pillar);
    b.window(3, 2, 0, 3, 2, 'x', true, 'south');
    b.phase(6);
    if (roomType === 'kitchen') {
      b.fill(1, 1, 1, 5, 1, 1, 'quartz_block');
      b.set(1, 1, 1, 'cauldron');
      b.set(2, 1, 1, 'furnace', { facing: 'south' });
      b.set(3, 1, 1, 'blast_furnace', { facing: 'south' });
      b.set(4, 1, 1, 'crafting_table');
      b.set(5, 1, 1, 'barrel');
      b.set(4, 2, 4, 'table');
      b.set(3, 2, 4, 'chair', { facing: 'east' });
      b.set(5, 2, 4, 'chair', { facing: 'west' });
      b.set(4, 4, 4, 'lantern', { half: 'top' });
    } else if (roomType === 'bedroom') {
      b.fill(2, 1, 1, 5, 1, 4, 'carpet_emerald');
      b.set(3, 1, 1, 'bed_emerald', { facing: 'north' });
      b.set(4, 1, 1, 'bed_emerald', { facing: 'north' });
      b.set(2, 1, 1, 'barrel');
      b.set(5, 1, 1, 'barrel');
      b.set(1, 1, 3, 'bookshelf');
      b.set(1, 2, 3, 'bookshelf');
      b.set(1, 3, 3, 'lantern');
      b.set(4, 2, 0, 'painting', { facing: 'south' });
    } else if (roomType === 'armory') {
      b.fill(1, 1, 1, rw - 1, 1, 1, 'deepslate_bricks');
      b.set(2, 1, 1, 'anvil');
      b.set(3, 1, 1, 'blast_furnace', { facing: 'south' });
      b.set(4, 1, 1, 'chest', { facing: 'south' });
      b.set(5, 1, 1, 'chest', { facing: 'south' });
      b.set(6, 1, 1, 'barrel');
      b.set(2, 3, 0, 'banner_red');
      b.set(5, 3, 0, 'banner_gold');
      b.set(1, 1, 4, 'enchanting_table');
      b.set(4, 4, 4, 'soul_lantern', { half: 'top' });
    } else {
      // Cozy Living Room with fireplace
      b.fill(3, 1, 0, 5, 4, 0, 'bricks');
      b.set(4, 1, 1, 'campfire');
      b.fill(2, 1, 3, 6, 1, 5, 'carpet_red');
      b.set(4, 1, 4, 'table');
      b.set(2, 1, 4, 'chair', { facing: 'east' });
      b.set(6, 1, 4, 'chair', { facing: 'west' });
      b.set(1, 1, 2, 'bookshelf');
      b.set(1, 2, 2, 'bookshelf');
      b.set(7, 1, 2, 'flower_red');
      b.set(4, 4, 4, 'lantern', { half: 'top' });
    }
    return b;
  }

  // Harbor Pier & Lighthouse (default decor)
  const lw = 5;
  const towerColor = String(meta.params.towerColor || 'red_terracotta');
  const towerTrim = String(meta.params.towerTrim || 'white_concrete');
  const pierLen = Number(meta.params.pierLen || 5);
  const segH = Number(meta.params.segH || 4);
  b.groundPad(-2, -2, lw + 5, lw + pierLen + 1, 0, 'water');
  b.fill(-2, 0, -2, lw + 2, 0, lw + 2, 'stone');
  b.phase(1);
  b.circleFloor(2, 1, 2, 3, 'stone_bricks', { role: 'foundation' });
  b.phase(2);
  b.fill(2, 1, 5, 4, 1, lw + pierLen, 'oak_planks', { role: 'floor' });
  b.pillars(2, 0, 6, 4, 1, lw + pierLen, 'oak_log');
  b.phase(3);
  b.cylinder(2, 2, 2, 2.5, segH, towerColor, true);
  b.cylinder(2, 2 + segH, 2, 2.2, segH, towerTrim, true);
  b.cylinder(2, 2 + segH * 2, 2, 2, 3, towerColor, true);
  b.phase(4);
  b.cylinder(2, 5 + segH * 2, 2, 1.5, 2, 'glowstone');
  b.conicalSpire(2, 7 + segH * 2, 2, 2.4, 4);
  b.phase(5);
  b.set(2, 2, lw + pierLen, 'lantern');
  b.set(4, 2, lw + pierLen, 'lantern');
  b.set(6, 0, 3, 'lily_pad');
  return b;
}
