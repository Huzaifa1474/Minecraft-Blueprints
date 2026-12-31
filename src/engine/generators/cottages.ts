import { BlueprintMeta } from '../types';
import { StyleSpec, VoxelBuilder, createRng } from '../builder';

const COTTAGE_STYLES: Record<string, Partial<StyleSpec>> = {
  fairy: {
    foundation: 'mossy_cobblestone', wall: 'white_terracotta', wallAlt: 'birch_planks', trim: 'spruce_planks',
    pillar: 'dark_oak_log', roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks', roofTrimStair: 'dark_oak_stairs', roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks', accent: 'cobblestone', fence: 'spruce_fence', foliage: 'azalea_leaves', carpet: 'carpet_emerald',
  },
  cherry: {
    foundation: 'diorite', wall: 'cherry_planks', wallAlt: 'quartz_block', trim: 'cherry_log',
    pillar: 'cherry_log', roof: 'cherry_planks', roofStair: 'cherry_stairs', roofSlab: 'cherry_slab',
    roofTrim: 'quartz_block', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab',
    floor: 'birch_planks', accent: 'diorite', fence: 'cherry_fence', foliage: 'cherry_leaves', carpet: 'carpet_cream',
  },
  swamp: {
    foundation: 'mossy_cobblestone', wall: 'dark_oak_planks', wallAlt: 'spruce_planks', trim: 'spruce_log',
    pillar: 'oak_log', roof: 'warped_planks', roofStair: 'warped_stairs', roofSlab: 'dark_oak_slab',
    roofTrim: 'crimson_planks', roofTrimStair: 'crimson_stairs', roofTrimSlab: 'crimson_slab',
    floor: 'spruce_planks', accent: 'mossy_cobblestone', fence: 'dark_oak_fence', light: 'soul_lantern', carpet: 'carpet_blue',
  },
  warm: {
    foundation: 'cobblestone', wall: 'oak_planks', wallAlt: 'white_terracotta', trim: 'bricks',
    pillar: 'oak_log', roof: 'bricks', roofStair: 'brick_stairs', roofSlab: 'oak_slab',
    roofTrim: 'dark_oak_planks', roofTrimStair: 'dark_oak_stairs', roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks', accent: 'bricks', fence: 'oak_fence', carpet: 'carpet_gold',
  },
};

export function generateCottage(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const styleKey = String(meta.params.styleKey || 'fairy');
  const b = new VoxelBuilder(COTTAGE_STYLES[styleKey] || COTTAGE_STYLES.fairy);
  const arch = meta.archetype;
  const r = Number(meta.params.r || 4);
  const w = Number(meta.params.w || 9);
  const d = Number(meta.params.d || 7);
  const h = Number(meta.params.h || 4);

  if (arch === 'mushroom_house') {
    const cx = 0;
    const cz = 0;
    const capBlock = meta.params.capColor === 'brown' ? 'mushroom_brown' : 'mushroom_red';
    b.groundPad(-r - 3, -r - 3, r + 3, r + 3, 0, 'moss_block');
    b.phase(1);
    b.circleFloor(cx, 1, cz, Math.max(3, r - 1), b.style.foundation, { role: 'foundation' });
    b.phase(2);
    b.circleFloor(cx, 1, cz, Math.max(2, r - 2), b.style.floor, { role: 'floor' });
    b.circleFloor(cx, 5, cz, Math.max(2, r - 2), b.style.floor, { role: 'floor' });
    // Sculpted mushroom stem walls
    b.phase(3);
    const stemR = Math.max(3, r - 1.2);
    b.cylinder(cx, 2, cz, stemR, 5, 'mushroom_stem', true, { exteriorWall: true });
    b.doorway(cx, 2, cz + Math.floor(stemR), 'south');
    b.window(cx - 2, 3, cz + Math.floor(stemR) - 1, 1, 2, 'x', false);
    b.window(cx + 2, 3, cz + Math.floor(stemR) - 1, 1, 2, 'x', false);
    b.window(cx - Math.floor(stemR), 5, cz, 1, 1, 'z', false);
    b.window(cx + Math.floor(stemR), 5, cz, 1, 1, 'z', false);
    // Giant organic mushroom cap dome
    b.phase(4);
    b.dome(cx, 6, cz, r + 1.2, capBlock, true);
    // White gill underside rim
    b.cylinder(cx, 6, cz, r + 0.5, 1, 'mushroom_stem', true);
    // Decorative cap spots + secondary baby mushroom
    b.phase(5);
    b.cylinder(cx + r + 1, 1, cz + 2, 1, 2, 'mushroom_stem');
    b.dome(cx + r + 1, 3, cz + 2, 1.8, capBlock, false);
    b.set(-r - 1, 1, 2, 'flower_red');
    b.set(-r, 1, 3, 'flower_gold');
    b.set(r - 1, 1, r + 1, 'azalea_leaves');
    b.lanternPost(2, 0, Math.floor(stemR) + 2, 2);
    b.furnishRoom(cx - 2, 1, cz - 2, cx + 2, cz + 1, rng);
    b.furnishRoom(cx - 1, 5, cz - 1, cx + 1, cz + 1, rng, { kitchen: false, storage: false, bed: true });
    return b;
  }

  if (arch === 'hobbit_hole') {
    const hw = Math.max(8, w);
    const hd = Math.max(7, d);
    const cx = Math.floor(hw / 2);
    b.groundPad(-2, -2, hw + 2, hd + 3, 0);
    // Turf-covered hillside dome over the house
    b.phase(1);
    b.fill(0, 1, 0, hw, 1, hd, b.style.foundation, { role: 'foundation' });
    b.phase(2);
    b.fill(1, 1, 1, hw - 1, 1, hd - 1, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, 2, 0, hw, 5, hd - 1, b.style.wallAlt, { role: 'wallAlt', exteriorWall: true });
    // Iconic circular green/timber framed hobbit door facade
    b.fill(0, 1, hd - 1, hw, 5, hd - 1, b.style.wall, { role: 'wall', exteriorWall: true });
    b.circleFloor(cx, 3, hd, 2.2, b.style.pillar);
    b.clear(cx - 1, 2, hd, cx + 1, 4, hd);
    b.doorway(cx, 2, hd - 1, 'south');
    b.window(1, 3, hd - 1, 2, 2, 'x', true, 'south');
    b.window(hw - 2, 3, hd - 1, 2, 2, 'x', true, 'south');
    // Turf hill roof
    b.phase(4);
    for (let layer = 0; layer <= 3; layer++) {
      b.fill(-1 + layer, 5 + layer, -1 + layer, hw + 1 - layer, 5 + layer, hd - layer, 'grass_block');
    }
    b.fill(1, 6, 1, hw - 1, 6, hd - 2, 'moss_block');
    // Chimney poking out of grassy hill
    b.phase(5);
    b.chimney(hw - 2, 5, 11, 2);
    b.fill(-1, 1, hd + 1, hw + 1, 1, hd + 1, b.style.fence, { role: 'fence' });
    b.del(cx, 1, hd + 1);
    b.fill(cx, 0, hd, cx, 0, hd + 3, b.style.path, { role: 'path' });
    b.set(2, 9, 3, 'flower_red');
    b.set(cx, 9, 2, 'flower_gold');
    b.set(hw - 3, 9, 4, 'flower_blue');
    b.tree(-2, 0, 2, 5, b.style.foliage, 'oak');
    b.bush(hw + 1, 1, hd, b.style.foliage);
    b.furnishRoom(1, 1, 1, hw - 1, hd - 2, rng);
    return b;
  }

  if (arch === 'witch_hut') {
    const sw = Math.max(6, Math.min(9, w));
    const sd = Math.max(6, Math.min(9, d));
    const spireH = Number(meta.params.spireH || 8);
    const stiltH = Number(meta.params.stiltH || 3);
    b.groundPad(-3, -3, sw + 3, sd + 4, 0, 'water');
    b.fill(-3, 0, -3, sw + 3, 0, -1, 'moss_block');
    b.phase(1);
    b.pillars(0, 0, 0, sw, stiltH, sd, b.style.pillar);
    b.phase(2);
    b.fill(0, stiltH, 0, sw, stiltH, sd + 2, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, stiltH + 1, 0, sw, stiltH + 4, sd, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(0, stiltH, 0, sw, stiltH + 5, sd, b.style.pillar);
    b.doorway(Math.floor(sw / 2), stiltH + 1, sd, 'south');
    b.window(1, stiltH + 2, sd, 1, 2, 'x');
    b.window(sw - 1, stiltH + 2, sd, 1, 2, 'x');
    b.window(0, stiltH + 2, 2, 2, 2, 'z', true, 'west');
    b.window(sw, stiltH + 2, 2, 2, 2, 'z', true, 'east');
    // Crooked witch-hat spire roof
    b.phase(4);
    b.conicalSpire(Math.floor(sw / 2), stiltH + 5, Math.floor(sd / 2), Math.max(sw, sd) * 0.65 + 1.2, spireH);
    // Porch with cauldron & soul lanterns
    b.phase(5);
    b.fill(0, stiltH + 1, sd + 2, sw, stiltH + 1, sd + 2, b.style.fence, { role: 'fence' });
    b.set(0, stiltH + 2, sd + 2, 'soul_lantern');
    b.set(sw, stiltH + 2, sd + 2, 'soul_lantern');
    b.set(sw - 1, stiltH + 1, sd + 1, 'cauldron');
    b.set(-2, 0, 2, 'lily_pad');
    b.set(sw + 2, 0, 3, 'lily_pad');
    b.tree(-2, 0, -2, 6, 'spruce_leaves', 'spruce');
    b.furnishRoom(1, stiltH, 1, sw - 1, sd - 1, rng, { kitchen: false });
    b.set(2, stiltH + 1, 2, 'cauldron');
    b.set(sw - 1, stiltH + 1, 1, 'enchanting_table');
    return b;
  }

  if (arch === 'greenhouse_cottage') {
    // Cozy cottage with attached glass botanical conservatory wing
    b.groundPad(-2, -2, w + 6, d + 2, 0);
    b.phase(1);
    b.fill(0, 1, 0, w, 1, d, b.style.foundation, { role: 'foundation' });
    b.fill(w + 1, 1, 1, w + 4, 1, d - 1, b.style.foundation, { role: 'foundation' });
    b.phase(2);
    b.fill(1, 1, 1, w - 1, 1, d - 1, b.style.floor, { role: 'floor' });
    b.fill(w + 1, 1, 2, w + 3, 1, d - 2, 'farmland');
    b.phase(3);
    b.hollowBox(0, 2, 0, w, h + 1, d, b.style.wallAlt, { role: 'wallAlt', exteriorWall: true });
    b.pillars(0, 1, 0, w, h + 1, d, b.style.pillar);
    // Glass greenhouse wing
    b.hollowBox(w + 1, 2, 1, w + 4, 4, d - 1, 'glass_block', { role: 'glass', exteriorWall: true });
    b.clear(w, 2, 2, w, 4, d - 2);
    b.pillars(w + 4, 1, 1, w + 4, 4, d - 1, b.style.pillar);
    b.fill(w + 1, 5, 1, w + 4, 5, d - 1, 'glass_block', { phase: 4, role: 'glass' });
    b.doorway(Math.floor(w / 2), 2, d, 'south');
    b.window(1, 3, d, 2, 2, 'x');
    b.window(w - 2, 3, d, 1, 2, 'x');
    b.gabledRoof(0, h + 2, 0, w, d, 'x', 1, true);
    b.phase(5);
    b.fill(w + 1, 2, 2, w + 3, 2, d - 2, 'wheat');
    b.set(w + 2, 1, Math.floor(d / 2), 'water');
    b.set(w + 3, 2, 2, 'flower_red');
    b.set(w + 3, 2, d - 2, 'flower_blue');
    b.chimney(1, 2, h + 6, 1);
    b.bush(-1, 1, 2, b.style.foliage);
    b.lanternPost(Math.floor(w / 2) + 2, 0, d + 1, 2);
    b.furnishRoom(1, 1, 1, w - 1, d - 1, rng);
    return b;
  }

  if (arch === 'apothecary_tower') {
    // Whimsical tall cottage with flared side tower & wrap-around terrace
    b.groundPad(-2, -2, w + 4, d + 3, 0);
    b.phase(1);
    b.fill(0, 1, 0, w, 1, d, b.style.foundation, { role: 'foundation' });
    b.circleFloor(w + 1, 1, 2, 2.5, b.style.foundation, { role: 'foundation' });
    b.phase(2);
    b.fill(1, 1, 1, w - 1, 1, d - 1, b.style.floor, { role: 'floor' });
    b.fill(0, 1, d + 1, w, 1, d + 2, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, 2, 0, w, h + 1, d, b.style.wallAlt, { role: 'wallAlt', exteriorWall: true });
    b.pillars(0, 1, 0, w, h + 1, d, b.style.pillar);
    b.cylinder(w + 1, 2, 2, 2.5, h + 4, b.style.wall, true, { exteriorWall: true });
    b.doorway(Math.floor(w / 2), 2, d, 'south');
    b.window(1, 3, d, 2, 2, 'x');
    b.window(w + 3, h + 3, 2, 1, 2, 'z', false);
    b.gabledRoof(0, h + 2, 0, w, d, 'x', 1, true);
    b.conicalSpire(w + 1, h + 6, 2, 3.2, 6);
    b.phase(5);
    b.porch(0, 1, d + 1, w, d + 2, 'south');
    b.chimney(1, 2, h + 7, 1);
    b.tree(-2, 0, d, 5, b.style.foliage, styleKey === 'cherry' ? 'cherry' : 'oak');
    b.furnishRoom(1, 1, 1, w - 1, d - 1, rng);
    b.set(w + 1, 2, 2, 'enchanting_table');
    return b;
  }

  // Wrap-around porch fairy-tale cottage with twin dormers & stone chimney
  const wrapPorch = meta.params.wrapPorch !== false;
  const px = wrapPorch ? -2 : 0;
  const pz = wrapPorch ? d + 2 : d;
  b.groundPad(px - 2, -2, w + 3, pz + 2, 0);
  b.phase(1);
  b.fill(0, 1, 0, w, 1, d, b.style.foundation, { role: 'foundation' });
  if (wrapPorch) {
    b.fill(-2, 1, 2, 0, 1, d + 2, b.style.foundation, { role: 'foundation' });
    b.fill(0, 1, d + 1, w, 1, d + 2, b.style.foundation, { role: 'foundation' });
  }
  b.phase(2);
  b.fill(1, 1, 1, w - 1, 1, d - 1, b.style.floor, { role: 'floor' });
  b.fill(1, h + 1, 1, w - 1, h + 1, d - 1, b.style.floor, { role: 'floor' });
  b.phase(3);
  b.hollowBox(0, 2, 0, w, h + 1, d, b.style.wallAlt, { role: 'wallAlt', exteriorWall: true });
  b.pillars(0, 1, 0, w, h + 1, d, b.style.pillar);
  const doorX = Math.floor(w / 2);
  b.doorway(doorX, 2, d, 'south');
  b.window(1, 3, d, 2, 2, 'x', true, 'south');
  b.window(w - 2, 3, d, 2, 2, 'x', true, 'south');
  b.window(2, 3, 0, Math.max(2, w - 4), 2, 'x', true, 'north');
  b.window(w, 3, 2, Math.max(2, d - 3), 2, 'z', true, 'east');

  // Steep roof
  if (meta.params.roofType === 'gambrel') {
    b.gambrelRoof(0, h + 2, 0, w, d, 'x');
  } else {
    b.gabledRoof(0, h + 2, 0, w, d, 'x', 1, true);
  }
  // Cute front dormer window poking out of roof
  const dmX = doorX;
  b.phase(3);
  b.fill(dmX - 1, h + 3, d - 2, dmX + 1, h + 5, d - 1, b.style.wall, { role: 'wall', exteriorWall: true });
  b.set(dmX, h + 4, d - 1, b.style.glass, { role: 'glass', exteriorWall: true });
  b.phase(4);
  b.fill(dmX - 1, h + 6, d - 2, dmX + 1, h + 6, d, b.style.roofSlab, { role: 'roof', half: 'bottom' });

  b.phase(5);
  if (wrapPorch) {
    b.porch(-2, 1, 2, 0, d + 2, 'south');
    b.porch(0, 1, d + 1, w, d + 2, 'south');
  }
  b.chimney(w - 1, 2, h + 7, 1);
  b.tree(-3, 0, 0, 5, b.style.foliage, styleKey === 'cherry' ? 'cherry' : 'oak');
  b.set(w + 2, 1, 3, 'flower_red');
  b.set(w + 2, 1, 4, 'flower_gold');
  b.lanternPost(doorX + 2, 0, pz + 1, 2);

  b.furnishRoom(1, 1, 1, w - 1, d - 1, rng);
  return b;
}
