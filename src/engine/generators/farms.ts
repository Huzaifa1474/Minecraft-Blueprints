import { BlueprintMeta } from '../types';
import { StyleSpec, VoxelBuilder, createRng } from '../builder';

const FARM_STYLES: Record<string, Partial<StyleSpec>> = {
  rustic_farm: {
    foundation: 'cobblestone', wall: 'oak_planks', wallAlt: 'bricks', trim: 'spruce_planks',
    pillar: 'oak_log', roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks', roofTrimStair: 'dark_oak_stairs', roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks', accent: 'hay_block', fence: 'oak_fence', light: 'lantern',
  },
  redstone_lab: {
    foundation: 'deepslate_bricks', wall: 'iron_block', wallAlt: 'gray_concrete', trim: 'copper_warm',
    pillar: 'basalt_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab',
    roofTrim: 'copper_block', roofTrimStair: 'copper_stairs', roofTrimSlab: 'copper_slab',
    floor: 'andesite', accent: 'redstone_lamp', glass: 'glass_block', fence: 'iron_bars', light: 'sea_lantern',
  },
};

export function generateFarm(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const styleKey = String(meta.params.styleKey || 'rustic_farm');
  const b = new VoxelBuilder(FARM_STYLES[styleKey] || FARM_STYLES.rustic_farm);
  const arch = meta.archetype;
  const w = Number(meta.params.w || 9);
  const d = Number(meta.params.d || 9);

  if (arch === 'crop_tower') {
    const tiers = Number(meta.params.tiers || 3);
    b.groundPad(-2, -2, w + 2, d + 2, 0);
    b.phase(1);
    b.fill(0, 1, 0, w, 1, d, 'stone_bricks', { role: 'foundation' });
    b.phase(2);
    for (let t = 0; t < tiers; t++) {
      const y = 1 + t * 4;
      b.fill(1, y, 1, w - 1, y, d - 1, 'farmland');
      b.set(Math.floor(w / 2), y, Math.floor(d / 2), 'water');
      b.phase(3);
      b.pillars(0, y, 0, w, y + 3, d, b.style.pillar);
      b.hollowBox(0, y + 1, 0, w, y + 3, d, 'glass_block', { role: 'glass', exteriorWall: true });
      b.phase(5);
      b.fill(1, y + 1, 1, w - 1, y + 1, d - 1, t % 2 === 0 ? 'wheat' : 'carrot_crop');
      b.set(Math.floor(w / 2), y + 1, Math.floor(d / 2), 'water');
      b.set(Math.floor(w / 2), y + 3, Math.floor(d / 2), 'sea_lantern');
    }
    b.hipRoof(0, 1 + tiers * 4, 0, w, d, 1);
    // Collection hoppers & chests at front base
    b.phase(6);
    b.set(Math.floor(w / 2), 2, d + 1, 'chest', { facing: 'south' });
    b.set(Math.floor(w / 2), 2, d, 'hopper', { facing: 'south' });
    b.set(Math.floor(w / 2) + 1, 2, d + 1, 'barrel');
    return b;
  }

  if (arch === 'animal_barn') {
    // Classic red/timber gambrel barn with fenced paddock & hay loft
    b.style.wall = 'red_terracotta';
    b.style.wallAlt = 'white_concrete';
    b.groundPad(-2, -2, w + 5, d + 4, 0);
    b.phase(1);
    b.fill(0, 1, 0, w, 1, d, 'cobblestone', { role: 'foundation' });
    b.phase(2);
    b.fill(1, 1, 1, w - 1, 1, d - 1, 'oak_planks', { role: 'floor' });
    b.fill(1, 5, 1, w - 1, 5, Math.floor(d / 2), 'oak_planks', { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, 2, 0, w, 5, d, 'red_terracotta', { role: 'wall', exteriorWall: true });
    b.pillars(0, 1, 0, w, 5, d, 'white_concrete');
    b.doorway(Math.floor(w / 2), 2, d, 'south');
    b.doorway(Math.floor(w / 2) + 1, 2, d, 'south');
    b.gambrelRoof(0, 6, 0, w, d, 'x');
    // Paddock fence beside barn
    b.phase(5);
    b.hollowBox(w + 1, 1, 1, w + 4, 1, d - 1, 'oak_fence', { role: 'fence' });
    b.set(w + 2, 1, 2, 'hay_block');
    b.set(w + 3, 1, 2, 'hay_block');
    b.set(w + 2, 2, 2, 'hay_block');
    b.set(w + 3, 1, d - 2, 'water');
    b.set(2, 6, 2, 'hay_block');
    b.furnishRoom(1, 1, 1, w - 1, d - 1, rng, { bed: false, library: false, table: false });
    return b;
  }

  if (arch === 'enchanting_tower') {
    // Mystical library spire with 15 bookshelves surrounding an enchanting table
    const r = Number(meta.params.r || 4);
    const towerH = Number(meta.params.towerH || 7);
    const wallMat = String(meta.params.wallMat || 'stone_bricks');
    const lightMat = String(meta.params.lightMat || 'soul_lantern');
    const carpetMat = String(meta.params.carpetMat || 'carpet_blue');
    b.groundPad(-r - 2, -r - 2, r + 2, r + 2, 0);
    b.phase(1);
    b.circleFloor(0, 1, 0, r, 'deepslate_bricks', { role: 'foundation' });
    b.phase(2);
    b.circleFloor(0, 1, 0, r - 1, 'spruce_planks', { role: 'floor' });
    b.phase(3);
    b.cylinder(0, 2, 0, r, towerH, wallMat, true, { role: 'wallAlt', exteriorWall: true });
    b.doorway(0, 2, r, 'south');
    b.window(-r, 4, 0, 1, 3, 'z', false);
    b.window(r, 4, 0, 1, 3, 'z', false);
    b.conicalSpire(0, 2 + towerH, 0, r + 0.8, 8);
    // Exact 15-bookshelf enchanting layout!
    b.phase(6);
    b.set(0, 2, 0, 'enchanting_table');
    const shelfRing: [number, number][] = [
      [-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2],
      [-2, -1], [2, -1], [-2, 0], [2, 0],
      [-2, 1], [2, 1],
    ];
    for (const [sx, sz] of shelfRing) {
      b.set(sx, 2, sz, 'bookshelf');
      if (sz < 0) b.set(sx, 3, sz, 'bookshelf');
    }
    b.set(0, Math.min(towerH, 6), 0, lightMat, { half: 'top' });
    b.set(-1, 2, 2, carpetMat);
    b.set(1, 2, 2, carpetMat);
    return b;
  }

  if (arch === 'iron_farm') {
    // Elevated iron golem platform + villager pod + hopper collection bay
    b.groundPad(-2, -2, w + 2, d + 2, 0);
    b.phase(1);
    b.fill(0, 1, 0, w, 1, d, 'stone_bricks', { role: 'foundation' });
    b.pillars(1, 1, 1, w - 1, 6, d - 1, 'stone_bricks');
    b.phase(2);
    b.fill(1, 6, 1, w - 1, 6, d - 1, 'cobblestone', { role: 'floor' });
    b.phase(3);
    b.hollowBox(1, 7, 1, w - 1, 8, d - 1, 'stone_bricks', { role: 'wall', exteriorWall: true });
    b.fill(2, 7, 2, w - 2, 7, d - 2, 'water');
    // Kill chamber corner with lava sign bay
    b.phase(4);
    b.fill(w - 2, 7, d - 2, w - 2, 7, d - 2, 'lava');
    b.set(w - 2, 6, d - 2, 'hopper');
    b.phase(5);
    // Floating glass villager sleeping pod
    b.fill(Math.floor(w / 2) - 1, 10, Math.floor(d / 2) - 1, Math.floor(w / 2) + 1, 10, Math.floor(d / 2) + 1, 'iron_block');
    b.hollowBox(Math.floor(w / 2) - 1, 11, Math.floor(d / 2) - 1, Math.floor(w / 2) + 1, 12, Math.floor(d / 2) + 1, 'glass_block');
    b.phase(6);
    b.set(Math.floor(w / 2), 11, Math.floor(d / 2), 'bed_red');
    b.set(w - 2, 2, d - 2, 'chest', { facing: 'south' });
    b.set(w - 2, 3, d - 2, 'hopper');
    b.set(w - 2, 4, d - 2, 'hopper');
    b.set(w - 2, 5, d - 2, 'hopper');
    return b;
  }

  // Villager Trading Hall Arcade / Auto-Smelter Foundry (default farm)
  const stalls = Math.max(4, Math.floor(w / 2));
  const hallW = stalls * 2 + 1;
  b.groundPad(-2, -2, hallW + 2, d + 2, 0);
  b.phase(1);
  b.fill(0, 1, 0, hallW, 1, d, b.style.foundation, { role: 'foundation' });
  b.phase(2);
  b.fill(1, 1, 1, hallW - 1, 1, d - 1, b.style.floor, { role: 'floor' });
  b.phase(3);
  b.hollowBox(0, 2, 0, hallW, 5, d, b.style.wall, { role: 'wall', exteriorWall: true });
  // Open front market arcade with stall dividers
  b.clear(1, 2, d, hallW - 1, 4, d);
  for (let i = 0; i <= stalls; i++) {
    b.fill(i * 2, 2, d, i * 2, 4, d, b.style.pillar);
  }
  b.gabledRoof(0, 6, 0, hallW, d, 'x', 1, false);
  b.phase(6);
  for (let i = 0; i < stalls; i++) {
    const sx = i * 2 + 1;
    b.set(sx, 2, 1, 'bed_emerald');
    b.set(sx, 2, 3, 'barrel');
    b.set(sx, 2, d - 1, i % 2 === 0 ? 'crafting_table' : 'blast_furnace');
    b.set(sx, 4, d, 'lantern', { half: 'top' });
  }
  return b;
}
