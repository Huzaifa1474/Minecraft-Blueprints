import { BlueprintMeta } from '../types';
import { StyleSpec, VoxelBuilder, createRng } from '../builder';

const EXPANSION_STYLES: Record<string, Partial<StyleSpec>> = {
  oak_rustic: {
    foundation: 'cobblestone', wall: 'oak_planks', wallAlt: 'white_terracotta', trim: 'spruce_planks',
    pillar: 'oak_log', roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks', roofTrimStair: 'dark_oak_stairs', roofTrimSlab: 'dark_oak_slab',
    floor: 'oak_planks', accent: 'mossy_cobblestone', glass: 'glass_pane', fence: 'oak_fence',
    foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_emerald',
  },
  spruce_alpine: {
    foundation: 'deepslate_bricks', wall: 'spruce_planks', wallAlt: 'white_concrete', trim: 'dark_oak_planks',
    pillar: 'spruce_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab',
    floor: 'oak_planks', accent: 'cobblestone', glass: 'tinted_glass', fence: 'spruce_fence',
    foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_red',
  },
  cherry_zen: {
    foundation: 'stone_bricks', wall: 'white_concrete', wallAlt: 'cherry_planks', trim: 'crimson_planks',
    pillar: 'cherry_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab',
    roofTrim: 'cherry_planks', roofTrimStair: 'cherry_stairs', roofTrimSlab: 'cherry_slab',
    floor: 'bamboo_planks', accent: 'crimson_stem', glass: 'glass_pane', fence: 'cherry_fence',
    foliage: 'cherry_leaves', light: 'lantern', carpet: 'carpet_cream',
  },
  mediterranean: {
    foundation: 'cut_sandstone', wall: 'white_concrete', wallAlt: 'sandstone', trim: 'terracotta',
    pillar: 'quartz_pillar', roof: 'terracotta', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab',
    roofTrim: 'sandstone', roofTrimStair: 'sandstone_stairs', roofTrimSlab: 'sandstone_slab',
    floor: 'birch_planks', accent: 'copper_warm', glass: 'cyan_glass', fence: 'birch_fence',
    foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_gold',
  },
  gothic_slate: {
    foundation: 'deepslate_bricks', wall: 'quartz_block', wallAlt: 'light_gray_concrete', trim: 'deepslate_tiles',
    pillar: 'basalt_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab',
    roofTrim: 'quartz_block', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab',
    floor: 'spruce_planks', accent: 'blackstone_bricks', glass: 'tinted_glass', fence: 'iron_bars',
    foliage: 'spruce_leaves', light: 'soul_lantern', carpet: 'carpet_red',
  },
  gothic_noir: {
    foundation: 'blackstone_bricks', wall: 'gray_concrete', wallAlt: 'deepslate_bricks', trim: 'quartz_block',
    pillar: 'blackstone_bricks', roof: 'blackstone_bricks', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab',
    roofTrim: 'quartz_block', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab',
    floor: 'dark_oak_planks', accent: 'gold_block', glass: 'amber_glass', fence: 'iron_bars',
    foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_gold',
  },
  atlantean: {
    foundation: 'prismarine_bricks', wall: 'quartz_block', wallAlt: 'prismarine_bricks', trim: 'copper_block',
    pillar: 'quartz_pillar', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab',
    roofTrim: 'quartz_block', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab',
    floor: 'prismarine_bricks', accent: 'sea_lantern', glass: 'cyan_glass', fence: 'iron_bars',
    foliage: 'azalea_leaves', light: 'sea_lantern', carpet: 'carpet_blue', ground: 'sand',
  },
  adobe_pueblo: {
    foundation: 'mud_bricks', wall: 'sandstone', wallAlt: 'white_terracotta', trim: 'terracotta',
    pillar: 'stripped_spruce_log', roof: 'sandstone', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab',
    roofTrim: 'terracotta', roofTrimStair: 'mud_brick_stairs', roofTrimSlab: 'sandstone_slab',
    floor: 'birch_planks', accent: 'red_sandstone', glass: 'amber_glass', fence: 'spruce_fence',
    foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'sand',
  },
  bamboo_shrine: {
    foundation: 'cobbled_deepslate', wall: 'bamboo_planks', wallAlt: 'white_concrete', trim: 'crimson_planks',
    pillar: 'crimson_stem', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab',
    roofTrim: 'gold_block', roofTrimStair: 'crimson_stairs', roofTrimSlab: 'crimson_slab',
    floor: 'bamboo_planks', accent: 'red_terracotta', glass: 'glass_pane', fence: 'bamboo_fence',
    foliage: 'cherry_leaves', light: 'lantern', carpet: 'carpet_red',
  },
  ice_glacier: {
    foundation: 'cobbled_deepslate', wall: 'spruce_planks', wallAlt: 'snow_block', trim: 'dark_oak_planks',
    pillar: 'spruce_log', roof: 'cyan_glass', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab',
    roofTrim: 'snow_block', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab',
    floor: 'spruce_planks', accent: 'cyan_glass', glass: 'glass_pane', fence: 'spruce_fence',
    foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_blue', ground: 'snow_block',
  },
  venice_pastel: {
    foundation: 'stone_bricks', wall: 'white_terracotta', wallAlt: 'bricks', trim: 'quartz_block',
    pillar: 'quartz_pillar', roof: 'bricks', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab',
    roofTrim: 'quartz_block', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab',
    floor: 'oak_planks', accent: 'copper_warm', glass: 'glass_pane', fence: 'iron_bars',
    foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_red',
  },
};

export function generateExpansion(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const styleKey = String(meta.params.styleKey || 'oak_rustic');
  const b = new VoxelBuilder(EXPANSION_STYLES[styleKey] || EXPANSION_STYLES.oak_rustic);
  const arch = meta.archetype;
  const w = Number(meta.params.w || 10);
  const d = Number(meta.params.d || 9);
  const h = Number(meta.params.h || 5);
  const variant = Number(meta.params.variant || 0);

  // =========================================================================
  // 1. FANTASY CANOPY TREEHOUSE (MythicalSausage / Zaypixel style)
  // =========================================================================
  if (arch === 'treehouse_canopy') {
    const trunkH = Number(meta.params.trunkH || 6);
    const cabR = Math.max(3, Math.floor(w / 3));
    const leafMat = String(meta.params.leafMat || b.style.foliage);
    const trunkMat = String(meta.params.trunkMat || b.style.pillar);

    b.groundPad(-cabR - 3, -cabR - 3, cabR + 3, cabR + 3, 0, b.style.ground);
    // Step 1: Flared organic tree roots & thick sculpted trunk
    b.phase(1);
    b.cylinder(0, 1, 0, 2.2, 2, trunkMat);
    b.cylinder(0, 2, 0, 1.5, trunkH, trunkMat);
    // Flaring root buttresses
    for (const [dx, dz] of [[3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, -2]]) {
      b.set(dx, 1, dz, trunkMat);
      b.set(Math.sign(dx) * 2, 2, Math.sign(dz) * 2, trunkMat);
    }
    // Step 2: Elevated wooden treehouse deck + wraparound rope balcony
    b.phase(2);
    const deckY = trunkH + 1;
    b.circleFloor(0, deckY, 0, cabR + 1.5, b.style.floor, { role: 'floor' });
    // Side bridge pod on larger variants
    if (variant % 2 === 1) {
      b.fill(cabR + 1, deckY, -1, cabR + 4, deckY, 1, b.style.floor, { role: 'floor' });
      b.circleFloor(cabR + 5, deckY, 0, 2, b.style.floor, { role: 'floor' });
      b.fill(cabR + 5, 1, 0, cabR + 5, deckY - 1, 0, trunkMat);
    }
    // Ladder climbing up trunk
    for (let y = 1; y <= deckY; y++) b.set(0, y, 2, 'ladder', { facing: 'south' });
    // Step 3: Treehouse cabin nestled around the central trunk
    b.phase(3);
    b.hollowBox(-cabR, deckY + 1, -cabR, cabR, deckY + 4, cabR, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(-cabR, deckY + 1, -cabR, cabR, deckY + 4, cabR, trunkMat);
    b.doorway(0, deckY + 1, cabR, 'south');
    b.window(-cabR, deckY + 2, -1, 3, 2, 'z', true, 'west');
    b.window(cabR, deckY + 2, -1, 3, 2, 'z', true, 'east');
    b.window(-1, deckY + 2, -cabR, 3, 2, 'x', true, 'north');
    // Step 4: Towering multi-tiered lush leaf canopy crown + pitched roof peek
    b.phase(4);
    b.hipRoof(-cabR, deckY + 5, -cabR, cabR, cabR, 1);
    b.dome(0, deckY + 5, 0, cabR + 2.2, leafMat, true);
    b.circleFloor(0, deckY + 6, 0, cabR + 2.5, leafMat);
    // Step 5: Hanging chains, lanterns, balcony railings & woodland flowers
    b.phase(5);
    for (const [cx, cz] of [[-cabR - 1, cabR + 1], [cabR + 1, cabR + 1], [-cabR - 1, -cabR - 1], [cabR + 1, -cabR - 1]]) {
      b.set(cx, deckY + 1, cz, b.style.fence, { role: 'fence' });
      b.set(cx, deckY - 1, cz, 'chain');
      b.set(cx, deckY - 2, cz, b.style.light, { role: 'light', half: 'top' });
    }
    b.set(-3, 1, 3, 'flower_red');
    b.set(3, 1, 3, 'flower_gold');
    // Step 6: Cozy treetop interior
    b.furnishRoom(-cabR + 1, deckY, -cabR + 1, cabR - 1, cabR - 1, rng);
    return b;
  }

  // =========================================================================
  // 2. FLOATING SKY-ISLAND SANCTUARY (Viral YouTube Floating Island Base)
  // =========================================================================
  if (arch === 'floating_sky_island') {
    const r = Math.max(5, Math.floor(w / 2));
    const islandY = 7;
    const rockMat = variant % 2 === 0 ? 'stone' : 'cobbled_deepslate';
    // Step 1: Inverted jagged rocky island cone hanging in mid-air!
    b.phase(1);
    for (let dy = 0; dy <= 6; dy++) {
      const layerR = Math.max(0.8, r * (1 - dy / 6.6));
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          const dist = Math.sqrt(dx * dx + dz * dz);
          const jitter = Math.sin(dx * 1.7 + dz * 1.3 + meta.seed) * 0.6;
          if (dist <= layerR + jitter) {
            const mat = dy === 0 ? b.style.ground : dy === 1 ? 'dirt' : (dx + dy + dz) % 3 === 0 ? 'cobblestone' : rockMat;
            b.set(dx, islandY - dy, dz, mat);
          }
        }
      }
    }
    // Step 2: Cottage floor pad & garden walkway on top of floating island
    const hw = Math.max(3, Math.floor(r * 0.58));
    b.phase(2);
    b.fill(-hw, islandY + 1, -hw, hw, islandY + 1, hw - 1, b.style.floor, { role: 'floor' });
    // Step 3: Floating island cottage / shrine
    b.phase(3);
    b.hollowBox(-hw, islandY + 2, -hw, hw, islandY + 5, hw - 1, b.style.wallAlt, { role: 'wallAlt', exteriorWall: true });
    b.pillars(-hw, islandY + 1, -hw, hw, islandY + 5, hw - 1, b.style.pillar);
    b.doorway(0, islandY + 2, hw - 1, 'south');
    b.window(-hw, islandY + 3, -1, 2, 2, 'z', true, 'west');
    b.window(hw, islandY + 3, -1, 2, 2, 'z', true, 'east');
    // Step 4: Steep fairy-tale or pagoda roof
    b.phase(4);
    if (variant % 2 === 1) {
      b.pagodaRoof(-hw, islandY + 6, -hw, hw, hw - 1, 2);
    } else {
      b.gabledRoof(-hw, islandY + 6, -hw, hw, hw - 1, 'x', 1, true);
    }
    // Step 5: Cascading waterfall spilling off the floating island edge + custom tree + dangling chains!
    b.phase(5);
    for (let y = 0; y <= islandY; y++) b.set(r - 1, y, 1, 'water');
    b.set(r - 2, islandY, 1, 'water');
    b.tree(-r + 2, islandY, -1, 5, b.style.foliage, styleKey === 'cherry_zen' ? 'cherry' : 'oak');
    // Anchoring chains dangling beneath the island
    for (const [cx, cz] of [[-2, 2], [2, -2]]) {
      b.fill(cx, 1, cz, cx, 3, cz, 'chain');
      b.set(cx, 0, cz, b.style.light, { role: 'light', half: 'top' });
    }
    b.furnishRoom(-hw + 1, islandY + 1, -hw + 1, hw - 1, hw - 2, rng);
    return b;
  }

  // =========================================================================
  // 3. WATERWHEEL MILL HOUSE (BlueNerd / Folli Rustic River Mill)
  // =========================================================================
  if (arch === 'waterwheel_mill') {
    b.groundPad(-4, -2, w + 4, d + 3, 0);
    // Millstream channel running right along the east (+X) side of the mill!
    b.fill(w + 1, 0, -2, w + 3, 0, d + 3, 'water');
    b.phase(1);
    b.fill(0, 1, 0, w, 2, d, 'stone_bricks', { role: 'foundation' });
    b.clear(1, 2, 1, w - 1, 2, d - 1);
    b.phase(2);
    b.fill(1, 1, 1, w - 1, 1, d - 1, b.style.floor, { role: 'floor' });
    b.fill(1, 5, 1, w - 1, 5, d - 1, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, 3, 0, w, 8, d, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(0, 1, 0, w, 8, d, b.style.pillar);
    b.doorway(Math.floor(w / 2), 2, d, 'south');
    b.window(2, 6, d, 2, 2, 'x', true, 'south');
    b.window(w - 3, 6, d, 2, 2, 'x', true, 'south');
    b.gabledRoof(0, 9, 0, w, d, 'x', 1, true);
    // Signature giant vertical wooden WATERWHEEL turning in the millstream!
    b.phase(5);
    const wz = Math.floor(d / 2);
    const wx = w + 2;
    const wy = 4;
    b.set(w + 1, wy, wz, b.style.pillar, { axis: 'x', tip: 'Waterwheel drive axle shaft' });
    b.set(wx, wy, wz, b.style.pillar, { axis: 'x' });
    const rimOffsets: [number, number][] = [
      [0, 3], [1, 3], [-1, 3], [2, 2], [-2, 2],
      [3, 1], [3, 0], [3, -1], [-3, 1], [-3, 0], [-3, -1],
      [2, -2], [-2, -2], [1, -3], [0, -3], [-1, -3],
    ];
    for (const [dz, dy] of rimOffsets) {
      b.set(wx, wy + dy, wz + dz, b.style.trim, { role: 'trim', tip: 'Waterwheel paddle rim' });
    }
    // Spokes
    for (const [dz, dy] of [[0, 1], [0, 2], [0, -1], [0, -2], [1, 0], [2, 0], [-1, 0], [-2, 0]]) {
      b.set(wx, wy + dy, wz + dz, b.style.fence, { role: 'fence' });
    }
    // Elevated wooden aqueduct flume pouring water onto top of wheel!
    b.fill(wx, wy + 4, -2, wx, wy + 4, wz, b.style.trim);
    b.fill(wx, wy + 5, -2, wx, wy + 5, wz, 'water');
    for (let y = 1; y <= wy + 4; y++) b.set(wx, y, wz + 1, 'water');
    b.chimney(1, 2, 13, 1);
    b.set(-2, 1, 2, 'hay_block');
    b.set(-2, 1, 3, 'hay_block');
    b.furnishRoom(1, 1, 1, w - 1, d - 1, rng, { bed: false });
    b.furnishRoom(1, 5, 1, w - 1, d - 1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 4. FANTASY WINDMILL FARMHOUSE (Tapered Tower + Giant X-Frame Sails)
  // =========================================================================
  if (arch === 'windmill_farmhouse') {
    const r = Math.max(4, Math.floor(w / 2.2));
    const towerH = Number(meta.params.towerH || 13);
    b.groundPad(-r - 4, -r - 3, r + 4, r + 5, 0);
    // Wheat patch flanking the mill
    b.fill(-r - 3, 0, -2, -r - 1, 0, 3, 'farmland');
    b.fill(-r - 3, 1, -2, -r - 1, 1, 3, 'wheat');
    b.phase(1);
    b.circleFloor(0, 1, 0, r, 'stone_bricks', { role: 'foundation' });
    b.phase(2);
    b.circleFloor(0, 1, 0, r - 1, b.style.floor, { role: 'floor' });
    b.circleFloor(0, 6, 0, r - 1, b.style.floor, { role: 'floor' });
    // Step 3: Tapered circular windmill tower (stone base -> white/timber shaft)
    b.phase(3);
    b.cylinder(0, 2, 0, r, 4, 'stone_bricks', true, { exteriorWall: true });
    b.cylinder(0, 6, 0, r - 0.6, towerH - 5, b.style.wallAlt, true, { role: 'wallAlt', exteriorWall: true });
    b.doorway(0, 2, r, 'south');
    b.window(0, 7, r - 1, 1, 2, 'x', false);
    b.conicalSpire(0, towerH + 1, 0, r + 0.3, 6);
    // Step 5: Giant Diagonal X-Frame Canvas Windmill Sails on front (+Z) face!
    b.phase(5);
    const hubY = towerH - 2;
    const hubZ = r;
    b.set(0, hubY, hubZ, b.style.pillar, { axis: 'z', tip: 'Windmill rotor axle hub' });
    b.set(0, hubY, hubZ + 1, b.style.pillar, { axis: 'z' });
    const sailLen = Math.max(5, r + 2);
    const dirs: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (const [sx, sy] of dirs) {
      for (let i = 1; i <= sailLen; i++) {
        b.set(sx * i, hubY + sy * i, hubZ + 1, b.style.fence, { role: 'fence', tip: 'Windmill sail spar' });
        // White canvas sail lattice trailing beside each spar
        if (i >= 2) {
          b.set(sx * i, hubY + sy * (i - 1), hubZ + 1, 'white_concrete', { tip: 'Canvas windmill sail panel' });
          b.set(sx * (i - 1), hubY + sy * i, hubZ + 1, 'white_concrete', { tip: 'Canvas windmill sail panel' });
        }
      }
    }
    b.set(r + 2, 1, 1, 'hay_block');
    b.set(r + 2, 1, 2, 'hay_block');
    b.set(r + 2, 2, 1, 'hay_block');
    b.furnishRoom(-2, 1, -2, 2, 2, rng);
    return b;
  }

  // =========================================================================
  // 5. UNDERWATER GLASS DOME ATLANTEAN BASE
  // =========================================================================
  if (arch === 'underwater_glass_dome') {
    const r = Math.max(5, Math.floor(w / 2));
    b.groundPad(-r - 3, -r - 3, r + 3, r + 4, 0, 'sand');
    // Shallow translucent ocean basin surrounding the dome
    b.fill(-r - 3, 1, -r - 3, r + 3, 1, r + 4, 'water');
    b.phase(1);
    b.circleFloor(0, 1, 0, r + 1, 'prismarine_bricks', { role: 'foundation' });
    b.phase(2);
    b.circleFloor(0, 1, 0, r - 1, b.style.floor, { role: 'floor' });
    // Central glowing conduit / sea-lantern water fountain inside dome
    b.circleFloor(0, 1, 0, 2, 'quartz_block');
    b.set(0, 2, 0, 'sea_lantern');
    b.set(0, 3, 0, 'sea_lantern');
    // Step 3 & 4: Gleaming Hemispherical Panoramic Glass Dome + Structural Quartz Ribs!
    b.phase(3);
    b.dome(0, 2, 0, r, b.style.glass, true, { role: 'glass', exteriorWall: true });
    // Structural cardinal arches cradling the glass sphere
    for (let dy = 0; dy <= r; dy++) {
      const span = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)));
      b.set(span, 2 + dy, 0, b.style.wall, { role: 'wall', exteriorWall: true });
      b.set(-span, 2 + dy, 0, b.style.wall, { role: 'wall', exteriorWall: true });
      b.set(0, 2 + dy, span, b.style.wall, { role: 'wall', exteriorWall: true });
      b.set(0, 2 + dy, -span, b.style.wall, { role: 'wall', exteriorWall: true });
    }
    b.set(0, 2 + r, 0, 'sea_lantern');
    // Front Glass Airlock Entry Tunnel!
    b.phase(4);
    b.fill(-1, 1, r, 1, 1, r + 3, 'prismarine_bricks');
    b.fill(-1, 2, r, -1, 4, r + 3, b.style.glass);
    b.fill(1, 2, r, 1, 4, r + 3, b.style.glass);
    b.fill(-1, 4, r, 1, 4, r + 3, 'quartz_slab', { half: 'bottom' });
    b.clear(0, 2, r - 1, 0, 3, r + 2);
    b.doorway(0, 2, r + 3, 'south', false, false);
    // Step 5: Exterior sea-lantern buoys & interior potted greenery
    b.phase(5);
    b.set(-r - 2, 2, r + 2, 'sea_lantern');
    b.set(r + 2, 2, r + 2, 'sea_lantern');
    b.set(-2, 2, -2, 'azalea_leaves');
    b.set(2, 2, -2, 'azalea_leaves');
    b.furnishRoom(-r + 2, 1, -r + 2, r - 2, r - 2, rng, { carpet: false });
    return b;
  }

  // =========================================================================
  // 6. JAPANESE RYOKAN & ONSEN HOT-SPRING ESTATE
  // =========================================================================
  if (arch === 'japanese_ryokan_onsen') {
    const mw = Math.max(14, w);
    const md = Math.max(10, d);
    const cx = Math.floor(mw / 2);
    b.groundPad(-2, -2, mw + 2, md + 5, 0);
    // Step 1: Dark stone foundation & U-shaped courtyard framing hot-spring onsen
    b.phase(1);
    b.fill(0, 1, 0, mw, 1, 5, b.style.foundation, { role: 'foundation' });
    b.fill(0, 1, 5, 4, 1, md, b.style.foundation, { role: 'foundation' });
    b.fill(mw - 4, 1, 5, mw, 1, md, b.style.foundation, { role: 'foundation' });
    // Steaming outdoor Onsen hot spring pool right in the courtyard!
    b.fill(5, 0, 6, mw - 5, 0, md, 'cobbled_deepslate');
    b.fill(6, 1, 7, mw - 6, 1, md - 1, 'water');
    b.set(cx, 0, Math.floor((7 + md) / 2), 'campfire', { tip: 'Hidden campfire under water for rising onsen steam' });
    // Step 2: Bamboo tatami floors & courtyard engawa veranda
    b.phase(2);
    b.fill(1, 1, 1, mw - 1, 1, 4, b.style.floor, { role: 'floor' });
    b.fill(1, 1, 5, 3, 1, md - 1, b.style.floor, { role: 'floor' });
    b.fill(mw - 3, 1, 5, mw - 1, 1, md - 1, b.style.floor, { role: 'floor' });
    // Step 3: White shoji screen walls + dark/crimson timber posts
    b.phase(3);
    b.hollowBox(0, 2, 0, mw, 5, 5, b.style.wall, { role: 'wall', exteriorWall: true });
    b.hollowBox(0, 2, 5, 4, 5, md, b.style.wall, { role: 'wall', exteriorWall: true });
    b.hollowBox(mw - 4, 2, 5, mw, 5, md, b.style.wall, { role: 'wall', exteriorWall: true });
    b.clear(1, 2, 5, 3, 4, 5);
    b.clear(mw - 3, 2, 5, mw - 1, 4, 5);
    b.pillars(0, 1, 0, mw, 5, 5, b.style.pillar);
    b.pillars(0, 1, 5, 4, 5, md, b.style.pillar);
    b.pillars(mw - 4, 1, 5, mw, 5, md, b.style.pillar);
    b.fill(6, 2, 5, mw - 6, 4, 5, b.style.glass, { role: 'glass', exteriorWall: true });
    b.doorway(cx, 2, 5, 'south', true, false);
    // Step 4: Sweeping flared Japanese pagoda roofs over main hall & both wings!
    b.phase(4);
    b.pagodaRoof(0, 6, 0, mw, 5, 1);
    b.pagodaRoof(0, 6, 5, 4, md, 1);
    b.pagodaRoof(mw - 4, 6, 5, mw, md, 1);
    // Step 5: Iconic Red Torii Entry Gate + cherry tree + stone lanterns!
    b.phase(5);
    b.fill(cx - 2, 1, md + 3, cx - 2, 5, md + 3, 'crimson_stem');
    b.fill(cx + 2, 1, md + 3, cx + 2, 5, md + 3, 'crimson_stem');
    b.fill(cx - 3, 5, md + 3, cx + 3, 5, md + 3, 'crimson_planks');
    b.fill(cx - 4, 6, md + 3, cx + 4, 6, md + 3, 'deepslate_slab', { half: 'bottom' });
    b.set(cx - 2, 4, md + 2, 'lantern', { half: 'top' });
    b.set(cx + 2, 4, md + 2, 'lantern', { half: 'top' });
    b.tree(-2, 0, md, 5, 'cherry_leaves', 'cherry');
    b.furnishRoom(1, 1, 1, mw - 1, 4, rng);
    return b;
  }

  // =========================================================================
  // 7. LUXURY ALPINE SKI CHALET (Heavy Timber + Double-Height Glass Gable)
  // =========================================================================
  if (arch === 'alpine_ski_chalet') {
    const mw = Math.max(13, w);
    const md = Math.max(10, d);
    const cx = Math.floor(mw / 2);
    b.groundPad(-2, -2, mw + 2, md + 4, 0, meta.biome === 'Snowy' ? 'snow_block' : 'grass_block');
    b.phase(1);
    b.fill(0, 1, 0, mw, 2, md, 'deepslate_bricks', { role: 'foundation' });
    b.clear(1, 2, 1, mw - 1, 2, md - 1);
    b.phase(2);
    b.fill(1, 1, 1, mw - 1, 1, md - 1, b.style.floor, { role: 'floor' });
    // Cantilevered 2nd-floor panoramic ski balcony
    b.fill(-1, 5, 0, mw + 1, 5, md + 2, b.style.trim, { role: 'trim' });
    b.fill(1, 5, 1, mw - 1, 5, md - 1, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, 2, 0, mw, 4, md, b.style.wallAlt, { role: 'wallAlt', exteriorWall: true });
    b.hollowBox(0, 6, 0, mw, 9, md, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(0, 1, 0, mw, 9, md, b.style.pillar);
    // Double-height panoramic glass facade!
    b.fill(2, 2, md, mw - 2, 4, md, b.style.glass, { role: 'glass', exteriorWall: true });
    b.fill(2, 6, md, mw - 2, 8, md, b.style.glass, { role: 'glass', exteriorWall: true });
    b.doorway(cx, 2, md, 'south');
    b.doorway(cx, 6, md, 'south', false, false);
    // Sweeping wide overhanging Alpine Chalet gable roof (ridge along Z so giant triangle faces front!)
    b.phase(4);
    b.gabledRoof(-1, 10, -1, mw + 1, md + 1, 'z', 2, false);
    // Glaze the giant front triangular gable peak!
    for (let s = 0; s <= 3; s++) {
      b.fill(cx - 2 + s, 10 + s, md, cx + 2 - s, 10 + s, md, b.style.glass, { phase: 3, role: 'glass', exteriorWall: true });
    }
    b.phase(5);
    for (let x = -1; x <= mw + 1; x++) b.set(x, 6, md + 2, b.style.fence, { role: 'fence' });
    b.set(-1, 7, md + 2, 'lantern');
    b.set(mw + 1, 7, md + 2, 'lantern');
    b.chimney(mw - 1, 2, 16, 2);
    b.tree(-2, 0, 2, 6, 'spruce_leaves', 'spruce');
    b.furnishRoom(1, 1, 1, mw - 1, md - 1, rng, { bed: false });
    b.furnishRoom(1, 5, 1, mw - 1, md - 1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 8. MEDITERRANEAN COASTAL TERRACOTTA COURTYARD VILLA
  // =========================================================================
  if (arch === 'mediterranean_villa') {
    const mw = Math.max(14, w);
    const md = Math.max(10, d);
    b.groundPad(-2, -2, mw + 2, md + 5, 0, 'sand');
    b.phase(1);
    b.fill(0, 1, 0, mw, 1, md, 'cut_sandstone', { role: 'foundation' });
    // Turquoise plunge pool on front terrace
    b.fill(6, 0, md + 1, mw - 1, 0, md + 4, 'quartz_block');
    b.fill(7, 1, md + 1, mw - 2, 1, md + 3, 'water');
    b.phase(2);
    b.fill(1, 1, 1, mw - 1, 1, md - 1, b.style.floor, { role: 'floor' });
    b.fill(1, 5, 1, 6, 5, md - 1, b.style.floor, { role: 'floor' });
    b.phase(3);
    // Main villa ground floor + tall 3-story stucco bell/lookout tower on left!
    b.hollowBox(0, 2, 0, mw, 5, md, b.style.wall, { role: 'wall', exteriorWall: true });
    b.hollowBox(0, 6, 0, 6, 10, 6, b.style.wall, { role: 'wall', exteriorWall: true });
    // Arched loggia openings on right front
    b.clear(7, 2, md, mw - 2, 4, md);
    for (let x = 7; x <= mw - 1; x += 2) b.fill(x, 2, md, x, 4, md, 'quartz_pillar');
    b.doorway(3, 2, md, 'south');
    b.window(2, 7, 6, 3, 2, 'x', true, 'south');
    // Terracotta hip roofs!
    b.phase(4);
    b.hipRoof(0, 11, 0, 6, 6, 1);
    b.hipRoof(6, 6, 0, mw, md, 1);
    b.phase(5);
    b.set(7, 1, md + 3, 'sea_lantern');
    b.set(mw - 2, 1, md + 3, 'sea_lantern');
    b.fill(1, 1, md + 1, 5, 1, md + 1, 'azalea_leaves');
    b.tree(mw + 2, 0, 2, 5, 'azalea_leaves', 'oak');
    b.furnishRoom(1, 1, 1, mw - 1, md - 1, rng);
    b.furnishRoom(1, 5, 1, 5, 5, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 9. WIZARD ASTRONOMER OBSERVATORY SPIRE
  // =========================================================================
  if (arch === 'wizard_observatory') {
    const r = Math.max(4, Math.floor(w / 2.2));
    const midH = 4 + (variant % 4);
    const topH = 3 + ((variant >> 1) % 3);
    const domeMat = ['copper_block', 'amethyst_block', 'prismarine_bricks', 'deepslate_tiles'][variant % 4];
    const teleSign = variant % 2 === 0 ? 1 : -1;
    b.groundPad(-r - 3, -r - 3, r + 4, r + 3, 0);
    b.phase(1);
    b.circleFloor(0, 1, 0, r + 1, 'deepslate_bricks', { role: 'foundation' });
    b.phase(2);
    b.circleFloor(0, 1, 0, r - 1, b.style.floor, { role: 'floor' });
    b.circleFloor(0, 6, 0, r, b.style.floor, { role: 'floor' });
    b.circleFloor(0, 6 + midH, 0, r + 0.6, b.style.floor, { role: 'floor' });
    // Step 3: Stone base + wider cantilevered mid-air study + upper observatory drum
    b.phase(3);
    b.cylinder(0, 2, 0, r, 4, 'stone_bricks', true, { exteriorWall: true });
    b.cylinder(0, 6, 0, r + 0.5, midH, b.style.wallAlt, true, { exteriorWall: true });
    b.cylinder(0, 6 + midH, 0, r + 1, topH, b.style.wall, true, { exteriorWall: true });
    b.doorway(0, 2, r, 'south');
    b.window(0, 7, r, 2, 2, 'x', false);
    // Step 4: Observatory Dome with telescope slit & brass telescope barrel!
    const domeY = 6 + midH + topH;
    b.phase(4);
    b.dome(0, domeY, 0, r + 1, domeMat, true, { role: 'roof' });
    // Protruding brass/gold telescope barrel pointing skyward!
    for (let i = 0; i < 4; i++) {
      b.set(teleSign * Math.floor(i / 2), domeY + 1 + i, r + i, i === 3 ? 'gold_block' : 'copper_warm', { tip: 'Observatory telescope tube' });
    }
    b.phase(5);
    b.set(-r - 1, 7 + midH, 0, 'soul_lantern', { half: 'top' });
    b.set(r + 1, 7 + midH, 0, 'soul_lantern', { half: 'top' });
    b.set(0, 7 + midH, 0, 'amethyst_block');
    b.tree(teleSign * (r + 2), 0, -2, 6, b.style.foliage, 'spruce');
    b.furnishRoom(-2, 1, -2, 2, 2, rng);
    b.phase(6);
    b.set(0, 7, 0, 'enchanting_table');
    return b;
  }

  // =========================================================================
  // 10. SKULL / MONOLITH DRAGON-MOUTH CAVE FORTRESS
  // =========================================================================
  if (arch === 'skull_dragon_cave') {
    const hw = Math.max(7, Math.floor(w / 2));
    const mh = 14;
    const isNether = variant % 2 === 1;
    const rock = isNether ? 'blackstone_bricks' : 'stone';
    const skullMat = isNether ? 'bone_block' : 'diorite';
    const eyeGlow = isNether ? 'lava' : 'soul_lantern';
    const moatFluid = isNether ? 'lava' : 'water';

    b.groundPad(-hw - 2, -d, hw + 2, 5, 0, isNether ? 'blackstone_bricks' : 'stone');
    b.fill(-hw - 1, 0, 1, hw + 1, 0, 4, moatFluid);
    b.phase(1);
    // Mountain crag mass behind skull face
    b.fill(-hw, 1, -d + 1, hw, mh, -1, rock, { exteriorWall: true });
    // Sculpted giant white skull / monolith facade carved into cliff front!
    b.phase(3);
    b.fill(-5, 2, 0, 5, 11, 1, skullMat, { exteriorWall: true });
    b.fill(-4, 12, 0, 4, 13, 1, skullMat, { exteriorWall: true });
    // Deep recessed glowing eye sockets!
    b.clear(-4, 7, 0, -2, 9, 1);
    b.clear(2, 7, 0, 4, 9, 1);
    b.fill(-4, 7, -1, -2, 9, -1, eyeGlow);
    b.fill(2, 7, -1, 4, 9, -1, eyeGlow);
    // Open cavern jaw entrance + stone teeth!
    b.clear(-3, 2, -d + 3, 3, 5, 2);
    b.set(-2, 5, 1, skullMat);
    b.set(0, 5, 1, skullMat);
    b.set(2, 5, 1, skullMat);
    // Bridge crossing moat straight into the jaw!
    b.phase(2);
    b.fill(-2, 1, -d + 3, 2, 1, 5, b.style.floor, { role: 'floor' });
    b.fill(-hw + 2, 1, -d + 3, hw - 2, 1, -2, b.style.floor, { role: 'floor' });
    b.clear(-hw + 2, 2, -d + 3, hw - 2, 6, -2);
    b.phase(5);
    b.set(-2, 2, 4, 'soul_lantern');
    b.set(2, 2, 4, 'soul_lantern');
    b.furnishRoom(-hw + 3, 1, -d + 4, hw - 3, -3, rng);
    return b;
  }

  // =========================================================================
  // 11. WATERFALL GROTTO CLIFF MANSION (Disruptive Builds / xJulious style)
  // =========================================================================
  if (arch === 'waterfall_grotto_mansion') {
    const hw = Math.max(7, Math.floor(w / 2));
    const cliffH = 13;
    b.groundPad(-hw - 2, -d, hw + 2, 5, 0);
    // Plunge lagoon directly below central waterfall!
    b.fill(-hw, 0, 1, hw, 0, 4, 'water');
    b.phase(1);
    for (let y = 1; y <= cliffH; y++) {
      for (let x = -hw; x <= hw; x++) {
        for (let z = -d + 1; z <= 0; z++) {
          b.set(x, y, z, y === cliffH ? 'grass_block' : (x + y + z) % 4 === 0 ? 'andesite' : 'stone', {
            phase: y === 1 ? 1 : 3,
            exteriorWall: y > 1 && (z >= -1 || Math.abs(x) >= hw - 1 || y === cliffH),
          });
        }
      }
    }
    // Carve twin stacked panoramic glass chambers flanking a central curtain waterfall!
    b.clear(-hw + 2, 2, -d + 3, -2, 10, 1);
    b.clear(2, 2, -d + 3, hw - 2, 10, 1);
    b.clear(-2, 2, -d + 3, 2, 9, -2);
    b.phase(2);
    b.fill(-hw + 2, 1, -d + 3, hw - 2, 1, 0, b.style.floor, { role: 'floor' });
    b.fill(-hw + 2, 6, -d + 3, hw - 2, 6, 0, b.style.floor, { role: 'floor' });
    // Timber deck bridge over lagoon
    b.fill(-hw + 2, 1, 1, -2, 1, 2, b.style.floor, { role: 'floor' });
    b.fill(2, 1, 1, hw - 2, 1, 2, b.style.floor, { role: 'floor' });
    b.fill(-2, 1, 3, 2, 1, 3, b.style.roofSlab, { role: 'floor', half: 'bottom' });
    b.phase(3);
    // Glazed left & right mountain galleries!
    for (const [x1, x2] of [[-hw + 2, -2], [2, hw - 2]] as [number, number][]) {
      b.fill(x1, 2, 0, x2, 10, 0, b.style.glass, { role: 'glass', exteriorWall: true });
      b.pillars(x1, 1, 0, x2, 10, 0, b.style.pillar);
      b.fill(x1, 5, 0, x2, 5, 0, b.style.trim, { role: 'trim', exteriorWall: true });
      b.fill(x1, 10, 0, x2, 10, 0, b.style.trim, { role: 'trim', exteriorWall: true });
    }
    b.doorway(-3, 2, 0, 'south', false, false);
    b.doorway(3, 2, 0, 'south', false, false);
    // Signature Curtain Waterfall plunging straight down the center channel (x = -1..1)!
    b.phase(5);
    b.fill(-1, 1, 1, 1, cliffH, 1, 'water');
    b.set(-hw + 2, 2, 2, 'lantern');
    b.set(hw - 2, 2, 2, 'lantern');
    b.tree(-hw + 3, cliffH, -3, 5, 'oak_leaves', 'oak');
    b.tree(hw - 3, cliffH, -3, 5, 'spruce_leaves', 'spruce');
    b.furnishRoom(-hw + 2, 1, -d + 4, -2, -1, rng);
    b.furnishRoom(2, 6, -d + 4, hw - 2, -1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 12. TUNDRA ICE-SPIRE CRYSTAL CAVE BASE
  // =========================================================================
  if (arch === 'ice_spire_cave') {
    const hw = Math.max(6, Math.floor(w / 2));
    b.groundPad(-hw - 2, -d, hw + 2, 5, 0, 'snow_block');
    b.phase(1);
    b.fill(-hw, 1, -d + 1, hw, 10, 0, 'snow_block', { exteriorWall: true });
    // Jagged translucent cyan ice spires rising above the cave!
    b.phase(4);
    for (const [sx, sz, sh] of [[-hw + 2, -2, 7], [0, -3, 9], [hw - 2, -2, 6]]) {
      for (let y = 10; y <= 10 + sh; y++) {
        b.set(sx, y, sz, 'cyan_glass');
        if (y < 10 + sh - 2) {
          b.set(sx + 1, y, sz, 'cyan_glass');
          b.set(sx, y, sz + 1, 'cyan_glass');
        }
      }
    }
    b.clear(-hw + 2, 2, -d + 3, hw - 2, 7, 1);
    b.phase(2);
    b.fill(-hw + 2, 1, -d + 3, hw - 2, 1, 2, 'spruce_planks', { role: 'floor' });
    b.phase(3);
    // Warm cozy spruce & glowing lantern cave entrance framed inside blue ice!
    b.fill(-hw + 2, 2, 0, hw - 2, 7, 0, 'spruce_planks', { role: 'wall', exteriorWall: true });
    b.pillars(-hw + 2, 1, 0, hw - 2, 7, 0, 'spruce_log');
    b.fill(-hw + 3, 3, 0, hw - 3, 6, 0, 'amber_glass', { role: 'glass', exteriorWall: true });
    b.doorway(0, 2, 0, 'south');
    b.phase(5);
    b.set(-2, 2, 2, 'lantern');
    b.set(2, 2, 2, 'lantern');
    b.set(0, 7, 1, 'campfire');
    b.furnishRoom(-hw + 3, 1, -d + 4, hw - 3, -1, rng);
    return b;
  }

  // =========================================================================
  // 13. BAMBOO CLIFFSIDE HANGING TEMPLE SHRINE
  // =========================================================================
  if (arch === 'bamboo_cliff_shrine') {
    const mw = Math.max(10, w);
    b.groundPad(-2, -4, mw + 2, 6, 0);
    // Sheer cliff rock wall behind shrine
    b.phase(1);
    b.fill(-2, 1, -4, mw + 2, 13, 0, 'cobbled_deepslate', { exteriorWall: true });
    // Tall crimson stilts supporting the hanging temple 4 blocks off the ground!
    b.pillars(1, 0, 1, mw - 1, 4, 5, 'crimson_stem');
    b.phase(2);
    b.fill(0, 4, 0, mw, 4, 5, 'bamboo_planks', { role: 'floor' });
    b.fill(1, 8, 0, mw - 1, 8, 4, 'bamboo_planks', { role: 'floor' });
    b.phase(3);
    b.hollowBox(1, 5, 0, mw - 1, 7, 4, b.style.wallAlt, { role: 'wallAlt', exteriorWall: true });
    b.hollowBox(2, 9, 0, mw - 2, 11, 4, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(1, 4, 0, mw - 1, 8, 4, 'crimson_stem');
    b.doorway(Math.floor(mw / 2), 5, 4, 'south');
    b.phase(4);
    b.pagodaRoof(1, 8, 0, mw - 1, 4, 2);
    b.pagodaRoof(2, 12, 0, mw - 2, 4, 2);
    b.phase(5);
    for (let x = 0; x <= mw; x++) b.set(x, 5, 5, 'bamboo_fence', { role: 'fence' });
    b.set(0, 6, 5, 'lantern');
    b.set(mw, 6, 5, 'lantern');
    b.set(Math.floor(mw / 2), 10, 5, 'banner_red');
    b.furnishRoom(2, 4, 1, mw - 2, 3, rng);
    return b;
  }

  // =========================================================================
  // 14. VENICE WATERFRONT CANAL TOWNHOUSE (Stepped Gable + Boat Canal)
  // =========================================================================
  if (arch === 'venice_canal_house') {
    const mw = Math.max(8, w);
    const md = Math.max(9, d);
    b.groundPad(-2, -2, mw + 2, md + 5, 0, 'stone_bricks');
    // Venetian boat canal running right across the front!
    b.fill(-2, 0, md + 1, mw + 2, 0, md + 4, 'water');
    b.phase(1);
    b.fill(0, 1, 0, mw, 2, md, 'stone_bricks', { role: 'foundation' });
    b.clear(1, 2, 1, mw - 1, 2, md - 1);
    b.phase(2);
    b.fill(1, 1, 1, mw - 1, 1, md - 1, b.style.floor, { role: 'floor' });
    b.fill(1, 5, 1, mw - 1, 5, md - 1, b.style.floor, { role: 'floor' });
    b.fill(1, 9, 1, mw - 1, 9, md - 1, b.style.floor, { role: 'floor' });
    // Wooden gondola mooring dock projecting into canal
    b.fill(1, 1, md + 1, mw - 1, 1, md + 2, 'oak_slab', { half: 'bottom' });
    b.phase(3);
    b.hollowBox(0, 3, 0, mw, 12, md, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(0, 1, 0, mw, 12, md, b.style.pillar);
    b.doorway(Math.floor(mw / 2), 2, md, 'south');
    b.window(2, 6, md, 2, 2, 'x', true, 'south');
    b.window(mw - 3, 6, md, 2, 2, 'x', true, 'south');
    b.window(2, 10, md, mw - 4, 2, 'x', true, 'south');
    // Iconic Dutch/Venetian stepped front gable!
    b.phase(4);
    b.gabledRoof(0, 13, 0, mw, md, 'z', 0, false);
    b.phase(5);
    b.set(1, 2, md + 2, 'oak_fence');
    b.set(1, 3, md + 2, 'lantern');
    b.set(mw - 1, 2, md + 2, 'oak_fence');
    b.set(mw - 1, 3, md + 2, 'lantern');
    b.furnishRoom(1, 1, 1, mw - 1, md - 1, rng, { bed: false });
    b.furnishRoom(1, 5, 1, mw - 1, md - 1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 15. GOTHIC TWIN-SPIRE 2-COLOR GRAND MANSION
  // =========================================================================
  if (arch === 'gothic_twin_spire_mansion') {
    const mw = Math.max(16, w % 2 === 0 ? w : w + 1);
    const md = Math.max(10, d);
    const cx = mw / 2;
    b.groundPad(-2, -2, mw + 2, md + 5, 0);
    b.phase(1);
    b.fill(0, 1, 0, mw, 1, md, b.style.foundation, { role: 'foundation' });
    b.phase(2);
    b.fill(1, 1, 1, mw - 1, 1, md - 1, b.style.floor, { role: 'floor' });
    b.fill(0, 6, 0, mw, 6, md, b.style.trim, { role: 'trim' });
    b.fill(1, 6, 1, mw - 1, 6, md - 1, b.style.floor, { role: 'floor' });
    b.phase(3);
    // Grand 2-story gothic main hall
    b.hollowBox(2, 2, 0, mw - 2, 10, md, b.style.wall, { role: 'wall', exteriorWall: true });
    // Twin tall pointed Gothic Corner Spires framing the left & right facade!
    b.hollowBox(0, 2, md - 4, 4, 13, md + 1, b.style.wall, { role: 'wall', exteriorWall: true });
    b.hollowBox(mw - 4, 2, md - 4, mw, 13, md + 1, b.style.wall, { role: 'wall', exteriorWall: true });
    b.pillars(0, 1, md - 4, 4, 13, md + 1, b.style.trim);
    b.pillars(mw - 4, 1, md - 4, mw, 13, md + 1, b.style.trim);
    b.clear(4, 2, md - 3, 4, 9, md - 1);
    b.clear(mw - 4, 2, md - 3, mw - 4, 9, md - 1);
    // Tall gothic lancet stained-glass windows!
    b.window(cx - 2, 7, md, 5, 3, 'x', true, 'south');
    b.window(2, 7, md + 1, 1, 4, 'x', false);
    b.window(mw - 2, 7, md + 1, 1, 4, 'x', false);
    b.doorway(cx, 2, md, 'south');
    // Step 4: Steep gothic roof + Twin Pointed Spires!
    b.phase(4);
    b.gabledRoof(2, 11, 0, mw - 2, md, 'x', 1, true);
    b.conicalSpire(2, 14, md - 2, 3, 7);
    b.conicalSpire(mw - 2, 14, md - 2, 3, 7);
    b.phase(5);
    b.fill(0, 1, md + 4, mw, 1, md + 4, 'iron_bars');
    b.clear(cx - 1, 1, md + 4, cx + 1, 1, md + 4);
    b.set(cx - 2, 2, md + 4, b.style.light, { role: 'light' });
    b.set(cx + 2, 2, md + 4, b.style.light, { role: 'light' });
    b.furnishRoom(3, 1, 1, mw - 3, md - 1, rng, { bed: false });
    b.furnishRoom(3, 6, 1, mw - 3, md - 1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 16. COURTYARD HACIENDA / ADOBE PUEBLO 2-FLOOR MANSION
  // =========================================================================
  const mw = Math.max(15, w);
  const md = Math.max(11, d);
  const cx = Math.floor(mw / 2);
  b.groundPad(-2, -2, mw + 2, md + 4, 0, b.style.ground);
  b.phase(1);
  b.fill(0, 1, 0, mw, 1, md, b.style.foundation, { role: 'foundation' });
  b.phase(2);
  b.fill(1, 1, 1, mw - 1, 1, md - 1, b.style.floor, { role: 'floor' });
  // Central tiled open-air fountain courtyard
  b.fill(cx - 2, 1, cx - 2, cx + 2, 1, md - 2, 'water');
  b.set(cx, 1, md - 4, b.style.trim);
  b.set(cx, 2, md - 4, 'water');
  b.fill(0, 5, 0, mw, 5, 5, b.style.trim, { role: 'trim' });
  b.fill(1, 5, 1, mw - 1, 5, 4, b.style.floor, { role: 'floor' });
  b.phase(3);
  // U-shaped 1st floor + recessed 2nd floor Pueblo suite with exposed timber vigas!
  b.hollowBox(0, 2, 0, mw, 4, 5, b.style.wall, { role: 'wall', exteriorWall: true });
  b.hollowBox(0, 2, 5, 4, 4, md, b.style.wall, { role: 'wall', exteriorWall: true });
  b.hollowBox(mw - 4, 2, 5, mw, 4, md, b.style.wall, { role: 'wall', exteriorWall: true });
  b.clear(1, 2, 5, 3, 4, 5);
  b.clear(mw - 3, 2, 5, mw - 1, 4, 5);
  b.hollowBox(2, 6, 0, mw - 2, 9, 5, b.style.wallAlt, { role: 'wallAlt', exteriorWall: true });
  // Exposed timber log beams (vigas) projecting cleanly out of the adobe upper wall!
  for (let x = 3; x <= mw - 3; x += 2) {
    b.set(x, 9, 6, b.style.pillar, { axis: 'z', tip: 'Projecting adobe viga beam' });
  }
  b.doorway(cx, 2, 5, 'south', true, false);
  b.window(4, 7, 5, mw - 8, 2, 'x', true, 'south');
  b.phase(4);
  b.flatModernRoof(2, 10, 0, mw - 2, 5, 0, true);
  b.flatModernRoof(0, 5, 5, 4, md, 0, false);
  b.flatModernRoof(mw - 4, 5, 5, mw, md, 0, false);
  b.phase(5);
  // Front courtyard entrance archway wall
  b.fill(5, 2, md, mw - 5, 4, md, b.style.wall);
  b.clear(cx - 1, 2, md, cx + 1, 3, md);
  b.set(cx - 2, 4, md + 1, 'lantern', { half: 'top' });
  b.set(cx + 2, 4, md + 1, 'lantern', { half: 'top' });
  b.tree(-2, 0, md, 5, 'azalea_leaves', 'oak');
  b.furnishRoom(1, 1, 1, mw - 1, 4, rng, { bed: false });
  b.furnishRoom(3, 5, 1, mw - 3, 4, rng, { kitchen: false });
  return b;
}
