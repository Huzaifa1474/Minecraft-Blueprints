import { BlueprintMeta } from '../types';
import { StyleSpec, VoxelBuilder, createRng } from '../builder';

const MEDIEVAL_STYLES: Record<string, Partial<StyleSpec>> = {
  tudor: {
    foundation: 'stone_bricks', wall: 'white_terracotta', wallAlt: 'stone_bricks', trim: 'dark_oak_planks',
    pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks', accent: 'cobblestone', fence: 'dark_oak_fence', carpet: 'carpet_red',
  },
  japanese: {
    foundation: 'cobbled_deepslate', wall: 'white_concrete', wallAlt: 'dark_oak_planks', trim: 'crimson_planks',
    pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab',
    roofTrim: 'crimson_planks', roofTrimStair: 'crimson_stairs', roofTrimSlab: 'crimson_slab',
    floor: 'bamboo_planks', accent: 'crimson_stem', fence: 'dark_oak_fence', foliage: 'cherry_leaves', carpet: 'carpet_red',
  },
  viking: {
    foundation: 'cobbled_deepslate', wall: 'spruce_planks', wallAlt: 'stripped_spruce_log', trim: 'dark_oak_planks',
    pillar: 'spruce_log', roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab',
    roofTrim: 'deepslate_tiles', roofTrimStair: 'deepslate_stairs', roofTrimSlab: 'deepslate_slab',
    floor: 'spruce_planks', accent: 'cobblestone', fence: 'spruce_fence', foliage: 'spruce_leaves', carpet: 'carpet_gold',
  },
  desert: {
    foundation: 'cut_sandstone', wall: 'sandstone', wallAlt: 'white_terracotta', trim: 'terracotta',
    pillar: 'red_sandstone', roof: 'terracotta', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab',
    roofTrim: 'sandstone', roofTrimStair: 'sandstone_stairs', roofTrimSlab: 'sandstone_slab',
    floor: 'birch_planks', accent: 'red_sandstone', fence: 'birch_fence', ground: 'sand', glass: 'amber_glass', carpet: 'carpet_blue',
  },
};

export function generateMedieval(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const styleKey = String(meta.params.styleKey || 'tudor');
  const b = new VoxelBuilder(MEDIEVAL_STYLES[styleKey] || MEDIEVAL_STYLES.tudor);
  const arch = meta.archetype;
  const w = Number(meta.params.w || 9);
  const d = Number(meta.params.d || 8);

  if (arch === 'japanese_pagoda') {
    const tiers = Number(meta.params.tiers || 3);
    const baseS = Math.max(7, w);
    b.groundPad(-4, -4, baseS + 4, baseS + 4, 0);
    // Zen stone podium
    b.phase(1);
    b.fill(-1, 1, -1, baseS + 1, 1, baseS + 1, b.style.foundation, { role: 'foundation' });
    b.fill(0, 2, 0, baseS, 2, baseS, b.style.accent, { role: 'accent' });

    let curY = 3;
    for (let t = 0; t < tiers; t++) {
      const inset = t;
      const x1 = inset;
      const z1 = inset;
      const x2 = baseS - inset;
      const z2 = baseS - inset;
      if (x2 - x1 < 3) break;
      const tierH = t === 0 ? 4 : 3;
      b.phase(2);
      b.fill(x1 + 1, curY - 1, z1 + 1, x2 - 1, curY - 1, z2 - 1, b.style.floor, { role: 'floor' });
      b.phase(3);
      b.hollowBox(x1, curY, z1, x2, curY + tierH - 1, z2, b.style.wall, { role: 'wall', exteriorWall: true });
      b.pillars(x1, curY, z1, x2, curY + tierH - 1, z2, 'crimson_stem');
      if (t === 0) {
        b.doorway(Math.floor(baseS / 2), curY, z2, 'south');
      } else {
        b.window(Math.floor(baseS / 2), curY + 1, z2, 1, 1, 'x', false);
        b.window(Math.floor(baseS / 2), curY + 1, z1, 1, 1, 'x', false);
      }
      b.pagodaRoof(x1, curY + tierH, z1, x2, z2, 2);
      curY += tierH + 2;
    }
    // Tall spire finial (sorin)
    b.phase(5);
    const cx = Math.floor(baseS / 2);
    for (let i = 0; i < 4; i++) b.set(cx, curY + i + 1, cx, i % 2 === 0 ? 'gold_block' : 'iron_bars');
    // Hanging lanterns on corners of lower eaves
    b.set(-1, 6, -1, 'lantern', { half: 'top' });
    b.set(baseS + 1, 6, -1, 'lantern', { half: 'top' });
    b.set(-1, 6, baseS + 1, 'lantern', { half: 'top' });
    b.set(baseS + 1, 6, baseS + 1, 'lantern', { half: 'top' });
    b.tree(-3, 0, baseS + 2, 5, 'cherry_leaves', 'cherry');
    b.fill(cx - 1, 0, baseS + 2, cx + 1, 0, baseS + 3, 'water');
    b.furnishRoom(1, 2, 1, baseS - 1, baseS - 1, rng, { kitchen: false });
    return b;
  }

  if (arch === 'viking_longhouse') {
    const lw = Math.max(12, w);
    const ld = Math.max(7, d);
    b.groundPad(-2, -2, lw + 2, ld + 2, 0);
    b.phase(1);
    b.fill(0, 1, 0, lw, 1, ld, b.style.foundation, { role: 'foundation' });
    b.phase(2);
    b.fill(1, 1, 1, lw - 1, 1, ld - 1, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, 2, 0, lw, 5, ld, b.style.wall, { role: 'wall', exteriorWall: true });
    // Ribbed A-frame timber rafters along the hall
    for (let x = 0; x <= lw; x += 3) {
      b.fill(x, 1, -1, x, 4, -1, b.style.pillar);
      b.fill(x, 1, ld + 1, x, 4, ld + 1, b.style.pillar);
    }
    b.doorway(0, 2, Math.floor(ld / 2), 'west');
    b.doorway(lw, 2, Math.floor(ld / 2), 'east');
    b.gabledRoof(0, 6, 0, lw, ld, 'x', 1, true);
    // Dragon prow finials on ridge ends
    b.phase(5);
    const midZ = Math.floor(ld / 2);
    b.set(-2, 10, midZ, 'gold_block');
    b.set(lw + 2, 10, midZ, 'gold_block');
    b.set(-1, 11, midZ, 'dark_oak_fence');
    b.set(lw + 1, 11, midZ, 'dark_oak_fence');
    // Central longhouse hearth
    b.phase(6);
    b.fill(3, 2, midZ, lw - 3, 2, midZ, 'campfire');
    b.furnishRoom(2, 1, 1, lw - 2, midZ - 1, rng, { carpet: false });
    b.tree(-2, 0, -1, 6, 'spruce_leaves', 'spruce');
    return b;
  }

  if (arch === 'desert_courtyard') {
    const s = Math.max(10, w);
    const domeMat = String(meta.params.domeMat || 'copper_block');
    const wallH = Number(meta.params.wallH || 6);
    b.groundPad(-2, -2, s + 2, s + 2, 0, 'sand');
    b.phase(1);
    b.fill(0, 1, 0, s, 1, s, b.style.foundation, { role: 'foundation' });
    b.phase(2);
    b.fill(1, 1, 1, s - 1, 1, s - 1, b.style.floor, { role: 'floor' });
    // Central open-air courtyard oasis fountain
    const cx = Math.floor(s / 2);
    b.fill(cx - 2, 1, cx - 2, cx + 2, 1, cx + 2, 'water');
    b.set(cx, 1, cx, 'prismarine_bricks');
    b.set(cx, 2, cx, 'water');
    // Perimeter walls with arched colonnade
    b.phase(3);
    b.hollowBox(0, 2, 0, s, wallH, s, b.style.wall, { role: 'wall', exteriorWall: true });
    b.hollowBox(0, wallH + 1, 0, s, wallH + 1, s, b.style.accent, { role: 'accent' });
    // Decorative crenellations on roofline
    b.phase(4);
    for (let i = 0; i <= s; i += 2) {
      const cap = b.style.roofTrimSlab || b.style.roofSlab;
      b.set(i, wallH + 2, 0, cap, { role: 'roofTrim', half: 'bottom' });
      b.set(i, wallH + 2, s, cap, { role: 'roofTrim', half: 'bottom' });
      b.set(0, wallH + 2, i, cap, { role: 'roofTrim', half: 'bottom' });
      b.set(s, wallH + 2, i, cap, { role: 'roofTrim', half: 'bottom' });
    }
    // Corner sandstone dome tower
    b.cylinder(1, wallH + 1, 1, 2, 3, b.style.wallAlt, true);
    b.dome(1, wallH + 4, 1, 2.2, domeMat, true);
    b.doorway(cx, 2, s, 'south');
    b.window(2, 3, s, 2, 2, 'x');
    b.window(s - 3, 3, s, 2, 2, 'x');
    b.phase(5);
    b.set(cx - 2, 2, cx - 2, 'lantern');
    b.set(cx + 2, 2, cx + 2, 'lantern');
    b.set(0, 2, s + 1, 'terracotta');
    b.set(s, 2, s + 1, 'terracotta');
    b.furnishRoom(1, 1, 1, cx - 3, s - 1, rng, { table: false });
    return b;
  }

  if (arch === 'castle_keep') {
    const s = Math.max(9, w);
    b.groundPad(-3, -3, s + 3, s + 3, 0);
    b.phase(1);
    b.fill(0, 1, 0, s, 1, s, 'stone_bricks', { role: 'foundation' });
    b.phase(2);
    b.fill(1, 1, 1, s - 1, 1, s - 1, 'cobblestone', { role: 'floor' });
    b.fill(1, 6, 1, s - 1, 6, s - 1, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, 2, 0, s, 9, s, 'stone_bricks', { role: 'wallAlt', exteriorWall: true });
    // 4 Corner round turrets!
    const corners: [number, number][] = [[0, 0], [s, 0], [0, s], [s, s]];
    for (const [cx, cz] of corners) {
      b.cylinder(cx, 1, cz, 2, 12, 'stone_bricks', true, { exteriorWall: true });
      b.conicalSpire(cx, 13, cz, 2.7, 5);
    }
    b.doorway(Math.floor(s / 2), 2, s, 'south');
    b.window(Math.floor(s / 2), 7, s, 1, 2, 'x');
    b.phase(4);
    b.fill(0, 10, 0, s, 10, s, 'deepslate_tiles', { role: 'roof' });
    for (let i = 2; i <= s - 2; i += 2) {
      b.set(i, 11, 0, 'stone_bricks');
      b.set(i, 11, s, 'stone_bricks');
      b.set(0, 11, i, 'stone_bricks');
      b.set(s, 11, i, 'stone_bricks');
    }
    b.phase(5);
    b.set(Math.floor(s / 2) - 1, 5, s + 1, 'banner_red');
    b.set(Math.floor(s / 2) + 1, 5, s + 1, 'banner_red');
    b.furnishRoom(2, 1, 2, s - 2, s - 2, rng);
    return b;
  }

  // Overhanging timber-framed medieval townhouse (jettied second floor!)
  const overhang = meta.params.jettied !== false ? 1 : 0;
  b.groundPad(-2, -2, w + 3, d + 3, 0);
  b.phase(1);
  b.fill(0, 1, 0, w, 1, d, b.style.foundation, { role: 'foundation' });
  b.phase(2);
  b.fill(1, 1, 1, w - 1, 1, d - 1, b.style.floor, { role: 'floor' });
  b.fill(-overhang, 5, -overhang, w + overhang, 5, d + overhang, b.style.trim, { role: 'trim' });
  b.phase(3);
  // Heavy stone lower floor
  b.hollowBox(0, 2, 0, w, 4, d, b.style.wallAlt, { role: 'wallAlt', exteriorWall: true });
  b.pillars(0, 1, 0, w, 4, d, b.style.pillar);
  // Jettied timber-frame upper floor
  b.hollowBox(-overhang, 6, -overhang, w + overhang, 9, d + overhang, b.style.wall, { role: 'wall', exteriorWall: true });
  b.pillars(-overhang, 5, -overhang, w + overhang, 9, d + overhang, b.style.pillar);
  b.doorway(Math.floor(w / 2), 2, d, 'south');
  b.window(2, 3, d, 1, 2, 'x');
  b.window(w - 2, 3, d, 1, 2, 'x');
  b.window(2, 7, d + overhang, 2, 2, 'x', true, 'south');
  b.window(w - 3, 7, d + overhang, 2, 2, 'x', true, 'south');
  b.gabledRoof(-overhang, 10, -overhang, w + overhang, d + overhang, 'x', 1, true);
  b.phase(5);
  b.chimney(w - 1, 2, 15, 1);
  b.set(Math.floor(w / 2) + 2, 4, d + 1, 'lantern', { half: 'top' });
  b.set(1, 2, d + 1, 'barrel');
  b.set(2, 2, d + 1, 'barrel');
  b.furnishRoom(1, 1, 1, w - 1, d - 1, rng, { bed: false });
  b.furnishRoom(0, 5, 0, w, d, rng, { kitchen: false });
  return b;
}
