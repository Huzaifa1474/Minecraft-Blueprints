import { BlockFacing, BlueprintMeta } from '../types';
import { VoxelBuilder, createRng } from '../builder';

// ============================================================================
// BRICTORA PACK 1 — 15 STRICT 1-OF-1 ARCHITECTURAL GENERATORS
// Zero repeated templates: 1 generator function === 1 bespoke 3D structure.
// All coordinates within |x|<=36, |z|<=36, -2<=y<=44; all Phases 1..6 populated.
// ============================================================================

// ----------------------------------------------------------------------------
// 1. BRICTORA TRIANGLE MOUNTAIN LOGCABIN (bric1_triangle_logcabin)
// Pure steep A-frame wedge anchored into a rocky mountain slope with
// cantilevered spruce front scenic deck, ground-reaching deepslate roof & loft.
// ----------------------------------------------------------------------------
function buildTriangleLogcabin(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'cobbled_deepslate',
    foundationStair: 'deepslate_stairs',
    foundationSlab: 'deepslate_slab',
    wall: 'spruce_planks',
    wallAlt: 'stripped_spruce_log',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'spruce_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    accent: 'deepslate_bricks',
    glass: 'tinted_glass',
    fence: 'spruce_fence',
    path: 'gravel',
    foliage: 'spruce_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  });

  // Phase 1: Rocky mountain slope terrain rising toward rear (-Z) & stone deck piers
  b.phase(1);
  for (let x = -13; x <= 13; x++) {
    for (let z = -13; z <= 13; z++) {
      const slopeH = Math.max(0, Math.round((4 - z) * 0.45 + Math.cos(x * 0.35) * 1.1));
      const maxH = z < -5 ? Math.min(10, slopeH + 2) : Math.min(4, slopeH);
      for (let y = 0; y <= maxH; y++) {
        // Keep interior cabin wedge cavity clear above y = 3
        if (x >= -7 && x <= 7 && z >= -9 && z <= 5 && y >= 3) continue;
        const isTop = y === maxH;
        const rockMat = isTop
          ? z > 5
            ? rng.chance(0.35) ? 'moss_block' : 'grass_block'
            : rng.pick(['stone', 'andesite', 'mossy_cobblestone', 'grass_block'])
          : rng.pick(['stone', 'andesite', 'cobblestone', 'cobbled_deepslate']);
        b.set(x, y, z, rockMat, { role: y > 0 ? 'foundation' : undefined });
      }
    }
  }
  // Masonry footing plinth under cabin & stout front deck support piers
  b.fill(-8, 1, -9, 8, 2, 5, 'cobbled_deepslate', { role: 'foundation' });
  for (const px of [-7, -2, 2, 7]) {
    for (let y = 1; y <= 2; y++) {
      b.set(px, y, 10, 'deepslate_bricks', { role: 'foundation' });
      b.set(px, y, 7, 'deepslate_bricks', { role: 'foundation' });
    }
  }
  // Stepped mountain trail climbing up from front-right
  for (let i = 0; i < 6; i++) {
    b.fill(9, 0, 12 - i, 11, Math.min(3, Math.floor(i / 2)), 12 - i, 'gravel', { role: 'path' });
  }

  // Phase 2: Main spruce floor, cantilevered front scenic deck, diagonal struts & upper loft
  b.phase(2);
  b.fill(-7, 3, -9, 7, 3, 5, 'spruce_planks', { role: 'floor' });
  // Cantilevered scenic front deck projecting out to z = 11
  b.fill(-7, 3, 6, 7, 3, 10, 'stripped_spruce_log', { axis: 'x', role: 'floor' });
  b.fill(-8, 3, 11, 8, 3, 11, 'spruce_slab', { half: 'top', role: 'trim' });
  // Heavy diagonal spruce underside braces supporting cantilever
  for (const bx of [-7, -2, 2, 7]) {
    b.set(bx, 1, 8, 'spruce_log', { axis: 'z', role: 'pillar' });
    b.set(bx, 2, 9, 'spruce_log', { axis: 'z', role: 'pillar' });
    b.set(bx, 2, 10, 'spruce_stairs', { facing: 'north', half: 'top', role: 'trim' });
  }
  // Deck access stairs on east side
  for (let step = 0; step < 3; step++) {
    b.set(8 + step, 3 - step, 8, 'spruce_stairs', { facing: 'west', half: 'bottom', role: 'floor' });
    b.set(8 + step, 3 - step, 9, 'spruce_stairs', { facing: 'west', half: 'bottom', role: 'floor' });
  }
  // Interior bookshelf loft deck (y = 8, rear half z = -8..-2) & stair climb
  b.fill(-4, 8, -8, 4, 8, -2, 'spruce_planks', { role: 'floor' });
  for (let s = 0; s < 5; s++) {
    b.set(-5 + Math.floor(s / 3), 4 + s, 2 - s, 'spruce_stairs', { facing: 'south', half: 'bottom', role: 'floor' });
  }

  // Phase 3: Triangular cathedral glass front gable & mountain-anchored rear log wall
  b.phase(3);
  for (let dy = 0; dy <= 11; dy++) {
    const y = 4 + dy;
    const halfSpan = Math.max(0, 7 - Math.floor((dy + 1) / 2));
    for (let x = -halfSpan; x <= halfSpan; x++) {
      // Rear gable wall anchored into mountain rock (z = -9)
      const rearMat = Math.abs(x) === halfSpan || dy === 4
        ? 'spruce_log'
        : dy < 3
        ? 'cobbled_deepslate'
        : 'stripped_spruce_log';
      b.set(x, y, -9, rearMat, {
        axis: rearMat === 'stripped_spruce_log' ? 'x' : 'y',
        role: rearMat === 'cobbled_deepslate' ? 'foundation' : 'wall',
        exteriorWall: true,
      });

      // Front scenic cathedral glass triangle (z = 5)
      const isMullion = x === 0 || Math.abs(x) === 4 || dy === 4 || Math.abs(x) === halfSpan;
      const isDoor = Math.abs(x) <= 0 && dy <= 1;
      if (!isDoor) {
        b.set(x, y, 5, isMullion ? (dy === 4 ? 'stripped_spruce_log' : 'spruce_log') : 'tinted_glass', {
          axis: dy === 4 ? 'x' : 'y',
          role: isMullion ? 'pillar' : 'glass',
          exteriorWall: true,
        });
      }
    }
  }
  b.doorway(0, 4, 5, 'south', true, false);
  // Loft interior guardrail overlooking cathedral window
  for (let x = -3; x <= 3; x++) {
    if (x !== -3) b.set(x, 9, -2, 'spruce_fence', { role: 'fence' });
  }

  // Phase 4: Pure steep 2:1 pitch A-frame roof sweeping all the way to ground/slope level!
  b.phase(4);
  for (let step = 0; step <= 8; step++) {
    const xL = -9 + step;
    const xR = 9 - step;
    const yBase = 2 + step * 2;
    for (let z = -10; z <= 7; z++) {
      const isBarge = z === -10 || z === 7 || z === 6;
      const blockMat = isBarge ? 'dark_oak_planks' : 'deepslate_tiles';
      const stairMat = isBarge ? 'dark_oak_stairs' : 'deepslate_stairs';
      const role = isBarge ? 'roofTrim' : 'roof';

      if (xL === xR) {
        // Ridge beam crest at x = 0
        b.set(0, yBase, z, 'dark_oak_planks', { role: 'roofTrim' });
        b.set(0, yBase + 1, z, isBarge ? 'spruce_slab' : 'deepslate_slab', { half: 'bottom', role: 'roofTrim' });
      } else {
        b.set(xL, yBase, z, blockMat, { role });
        b.set(xL, yBase + 1, z, stairMat, { facing: 'east', half: 'bottom', role });
        b.set(xR, yBase, z, blockMat, { role });
        b.set(xR, yBase + 1, z, stairMat, { facing: 'west', half: 'bottom', role });
      }
    }
  }
  // Protruding ridge purlin log tips at front & back peaks
  b.set(0, 17, 8, 'spruce_log', { axis: 'z', role: 'pillar' });
  b.set(0, 16, 8, 'chain');
  b.set(0, 15, 8, 'lantern', { half: 'top', role: 'light' });

  // Phase 5: Deck railings, mountain chimney, firewood rack & alpine spruce pines
  b.phase(5);
  for (let x = -7; x <= 7; x++) {
    b.set(x, 4, 10, 'spruce_fence', { role: 'fence' });
  }
  for (let z = 6; z <= 10; z++) {
    b.set(-7, 4, z, 'spruce_fence', { role: 'fence' });
    if (z !== 8 && z !== 9) b.set(7, 4, z, 'spruce_fence', { role: 'fence' });
  }
  for (const cx of [-7, 7]) {
    b.set(cx, 5, 10, 'lantern', { half: 'bottom', role: 'light' });
  }
  // Tall deepslate chimney emerging through east roof slope
  for (let y = 4; y <= 17; y++) {
    b.set(4, y, -6, 'deepslate_bricks', { role: 'accent' });
  }
  b.set(4, 18, -6, 'campfire');
  // Firewood log pile tucked under front deck overhang
  for (let x = -5; x <= -3; x++) {
    b.set(x, 1, 9, 'spruce_log', { axis: 'z' });
    if (x !== -3) b.set(x, 2, 9, 'spruce_log', { axis: 'z' });
  }
  // Framing taiga pines flanking the mountain slope
  b.tree(-11, 2, 3, 6, 'spruce_leaves', 'spruce');
  b.tree(11, 3, -2, 7, 'spruce_leaves', 'spruce');

  // Phase 6: Cozy A-frame hearth interior & upper bookshelf loft
  b.phase(6);
  // Stone hearth on east wall
  b.fill(3, 4, -7, 5, 6, -5, 'deepslate_bricks');
  b.set(3, 4, -6, 'campfire');
  // Main living & kitchen floor
  b.fill(-2, 4, -1, 2, 4, 2, 'carpet_red');
  b.set(0, 4, 0, 'table');
  b.set(-1, 4, 0, 'chair', { facing: 'east' });
  b.set(1, 4, 0, 'chair', { facing: 'west' });
  b.set(-5, 4, -7, 'crafting_table');
  b.set(-4, 4, -7, 'furnace', { facing: 'south' });
  b.set(-3, 4, -7, 'blast_furnace', { facing: 'south' });
  b.set(-5, 4, -5, 'barrel');
  b.set(-5, 4, -4, 'chest', { facing: 'east' });
  // Scenic deck chairs
  b.set(-4, 4, 8, 'chair', { facing: 'south' });
  b.set(4, 4, 8, 'chair', { facing: 'south' });
  // Upper bookshelf loft & bedroom
  for (let x = -3; x <= 3; x++) {
    if (x !== 0) b.set(x, 9, -8, 'bookshelf');
    if (Math.abs(x) >= 2) b.set(x, 10, -8, 'bookshelf');
  }
  b.set(0, 9, -7, 'enchanting_table');
  b.set(2, 9, -5, 'bed_red', { facing: 'north' });
  b.set(-2, 9, -5, 'carpet_gold');
  b.set(0, 13, 0, 'chain');
  b.set(0, 12, 0, 'lantern', { half: 'top', role: 'light' });

  return b;
}

// ----------------------------------------------------------------------------
// 2. BRICTORA DUAL-TRUNK JUNGLE TREEHOUSE (bric1_jungle_treehouse_base)
// Two towering sculpted jungle trunks joined by bamboo aerial bridges,
// hanging canopy crop terrace, suspended enchanting pod & trunk Nether portal.
// ----------------------------------------------------------------------------
function buildJungleTreehouseBase(meta: BlueprintMeta): VoxelBuilder {
  const b = new VoxelBuilder({
    foundation: 'mossy_cobblestone',
    wall: 'bamboo_planks',
    wallAlt: 'oak_planks',
    trim: 'stripped_oak_log',
    trimSlab: 'bamboo_slab',
    pillar: 'dark_oak_log',
    roof: 'bamboo_planks',
    roofStair: 'bamboo_stairs',
    roofSlab: 'bamboo_slab',
    roofTrim: 'oak_planks',
    roofTrimStair: 'oak_stairs',
    roofTrimSlab: 'oak_slab',
    floor: 'bamboo_planks',
    accent: 'bamboo_block',
    glass: 'glass_pane',
    fence: 'bamboo_fence',
    path: 'moss_block',
    foliage: 'azalea_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'grass_block',
  });

  // Phase 1: Rainforest floor, winding stream, two sculpted mega-trunks & trunk-concealed Nether portal!
  b.phase(1);
  for (let x = -17; x <= 17; x++) {
    for (let z = -13; z <= 13; z++) {
      const riverCenter = Math.round(Math.sin(z * 0.25) * 2.5);
      const inRiver = Math.abs(x - riverCenter) <= 2;
      if (inRiver) {
        b.set(x, -1, z, 'sand');
        b.set(x, 0, z, 'water');
      } else {
        const mat = (x * 7 + z * 11) % 3 === 0 ? 'moss_block' : 'grass_block';
        b.set(x, 0, z, mat);
      }
    }
  }

  // Sculpted West Mega-Trunk centered at (-9, -1), hollow base for concealed Nether Portal!
  for (let y = 1; y <= 24; y++) {
    const rad = y <= 3 ? 4.4 - y * 0.35 : y <= 8 ? 3.1 : 2.3;
    b.cylinder(-9, y, -1, rad, 1, 'dark_oak_log', y <= 7, { axis: 'y', role: 'pillar' });
  }
  // Flared organic buttress roots on West & East trunks
  const roots: [number, number, number, number][] = [
    [-14, -1, -13, -1], [-9, -6, -9, -5], [-9, 4, -9, 3], [-5, -1, -6, -1],
    [14, 2, 13, 2], [9, -3, 9, -2], [9, 7, 9, 6], [5, 2, 6, 2],
  ];
  for (const [rx1, rz1, rx2, rz2] of roots) {
    b.set(rx1, 1, rz1, 'dark_oak_log', { axis: 'y', role: 'pillar' });
    b.set(rx2, 2, rz2, 'dark_oak_log', { axis: 'y', role: 'pillar' });
    b.set(rx2, 1, rz2, 'mossy_cobblestone', { role: 'foundation' });
  }
  // Sculpted East Mega-Trunk centered at (9, 2)
  for (let y = 1; y <= 22; y++) {
    const rad = y <= 3 ? 4.0 - y * 0.3 : 2.2;
    b.cylinder(9, y, 2, rad, 1, 'dark_oak_log', false, { axis: 'y', role: 'pillar' });
  }

  // Trunk-concealed Nether Portal inside hollow base of West Mega-Trunk!
  b.clear(-9, 1, 1, -9, 4, 3); // South root archway peek into portal hollow
  b.fill(-11, 1, -1, -7, 6, -1, 'obsidian', { role: 'accent' });
  b.fill(-10, 2, -1, -8, 5, -1, 'amethyst_block', { tip: 'Glowing purple Nether portal core' });
  b.set(-9, 1, 2, 'mossy_cobblestone');

  // Phase 2: Elevated bamboo treehouse decks, aerial bamboo bridge, crop terrace & suspended pod floor
  b.phase(2);
  // West Main Canopy Cabin Deck (y = 11)
  b.fill(-14, 11, -6, -4, 11, 4, 'bamboo_planks', { role: 'floor' });
  // East Workshop Canopy Deck (y = 13)
  b.fill(5, 13, -3, 14, 13, 7, 'bamboo_planks', { role: 'floor' });
  // Swaying Bamboo Aerial Suspension Bridge joining West (y = 11) & East (y = 13)
  b.suspensionBridge(-4, 11, 0, 5, 13, 1, {
    deckSlab: 'bamboo_slab',
    postMat: 'bamboo_fence',
    sag: 1.3,
    width: 3,
  });
  // Upper Hanging Canopy Crop Terrace on West Trunk (y = 17)
  b.fill(-14, 17, -5, -5, 17, 3, 'oak_planks', { role: 'floor' });
  b.fill(-13, 17, -4, -10, 17, 2, 'farmland');
  b.set(-12, 17, -1, 'water');
  // Central Chain-Suspended Enchanting Pod Platform at (0, y = 6, -4)
  b.circleFloor(0, 6, -4, 3.2, 'bamboo_planks', { role: 'floor' });
  // High spreading bough bridging trunks overhead to hang the pod from!
  for (let x = -9; x <= 9; x++) {
    const by = 18 + Math.round(Math.sin(((x + 9) / 18) * Math.PI) * 2);
    b.fill(x, by, -4, x, by + 1, -3, 'dark_oak_log', { axis: 'x', role: 'pillar' });
  }

  // Phase 3: Tropical bamboo cabin walls, lattice windows, trunk ladders & suspended pod walls
  b.phase(3);
  // West Main Cabin Enclosure (y = 12..15)
  b.hollowBox(-13, 12, -5, -5, 15, 3, 'bamboo_planks', { role: 'wall', exteriorWall: true });
  b.pillars(-13, 12, -5, -5, 15, 3, 'bamboo_block', { role: 'pillar' });
  b.window(-11, 13, 3, 3, 2, 'x', true, 'south');
  b.window(-13, 13, -3, 3, 2, 'z', true, 'west');
  b.doorway(-5, 12, 0, 'east', true, false); // opens directly onto aerial bridge!
  // Clear trunk interior pass-through & vertical climb ladder from ground to crop terrace
  for (let y = 1; y <= 17; y++) {
    b.set(-7, y, -2, 'dark_oak_log', { axis: 'y' });
    b.set(-6, y, -2, 'ladder', { facing: 'east' });
  }

  // East Canopy Pavilion (open-air tropical workshop with bamboo posts & half-walls, y = 14..16)
  b.pillars(6, 14, -2, 13, 16, 6, 'bamboo_block', { role: 'pillar' });
  for (let x = 6; x <= 13; x++) {
    b.set(x, 14, -2, 'bamboo_fence', { role: 'fence' });
    b.set(x, 14, 6, 'bamboo_fence', { role: 'fence' });
  }
  for (let z = -2; z <= 6; z++) {
    b.set(13, 14, z, 'bamboo_fence', { role: 'fence' });
  }

  // Suspended Enchanting Pod Lattice Cage (y = 7..9 around (0, -4))
  for (const [dx, dz] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    for (let y = 7; y <= 9; y++) {
      b.set(dx, y, -4 + dz, Math.abs(dx) === 2 ? 'bamboo_block' : 'glass_pane', {
        role: Math.abs(dx) === 2 ? 'pillar' : 'glass',
      });
    }
  }
  // Secondary rope catwalk from West trunk down to Suspended Pod
  b.suspensionBridge(-6, 11, -4, -3, 6, -4, { deckSlab: 'oak_slab', postMat: 'oak_fence', sag: 0.6, width: 1 });

  // Phase 4: Massive layered rainforest crowns & thatched bamboo tropical roofs
  b.phase(4);
  b.hipRoof(-13, 16, -5, -5, 3, 1);
  b.clear(-13, 17, -4, -6, 19, 2); // Keep West crop terrace open to sunlight, framed by eave!
  b.hipRoof(6, 17, -2, 13, 6, 1);
  b.dome(0, 10, -4, 3.3, 'azalea_leaves', true, { role: 'foliage' });
  // Towering sculpted jungle tree crowns over both trunks
  b.dome(-9, 21, -1, 7.5, 'oak_leaves', false, { role: 'foliage' });
  b.circleFloor(-9, 21, -1, 8.5, 'azalea_leaves', { role: 'foliage' });
  b.dome(9, 19, 2, 7.0, 'oak_leaves', false, { role: 'foliage' });
  b.circleFloor(9, 19, 2, 8.0, 'azalea_leaves', { role: 'foliage' });

  // Phase 5: Suspension chains, hanging jungle vines, glowing shroomlights & crops
  b.phase(5);
  // 4 Heavy iron chains suspending the central Enchanting Pod from the high bough!
  for (const [cx, cz] of [[-2, -6], [2, -6], [-2, -2], [2, -2]]) {
    for (let y = 10; y <= 19; y++) {
      if (!b.has(cx, y, cz)) b.set(cx, y, cz, 'chain');
    }
  }
  // Crop terrace perimeter fence & crops
  b.hollowBox(-14, 18, -5, -5, 18, 3, 'bamboo_fence', { role: 'fence' });
  for (let x = -13; x <= -10; x++) {
    for (let z = -4; z <= 2; z++) {
      if (x === -12 && z === -1) continue;
      b.set(x, 18, z, (x + z) % 2 === 0 ? 'wheat' : 'carrot_crop');
    }
  }
  // Hanging jungle vines & glowing shroomlight pods under tree crowns
  const vineSpots: [number, number, number, number][] = [
    [-16, 20, -2, 5], [-3, 21, 5, 4], [-11, 20, 6, 5],
    [15, 18, 3, 5], [4, 18, 7, 4], [11, 18, -4, 5], [-8, 5, 3, 3],
  ];
  for (const [vx, vy, vz, len] of vineSpots) {
    b.set(vx, vy + 1, vz, 'glowstone', { role: 'light' });
    for (let d = 0; d < len; d++) {
      b.set(vx, vy - d, vz, d % 2 === 0 ? 'azalea_leaves' : 'oak_leaves', { role: 'foliage' });
    }
  }
  // Riverbank reeds & lily pads
  b.set(0, 1, 4, 'lily_pad');
  b.set(1, 1, -2, 'lily_pad');
  b.set(3, 1, 6, 'sugar_cane');
  b.set(3, 2, 6, 'sugar_cane');

  // Phase 6: Furnished West canopy cabin, East workshop & Suspended Enchanting Pod
  b.phase(6);
  // Suspended Pod Arcane Core
  b.set(0, 7, -4, 'enchanting_table');
  for (const [bx, bz] of [[-2, -4], [2, -4], [0, -6], [-1, -6], [1, -6]]) {
    b.set(bx, 7, bz, 'bookshelf');
  }
  b.set(0, 9, -4, 'lantern', { half: 'top', role: 'light' });
  // West Main Cabin Living Quarters
  b.set(-12, 12, -4, 'bed_emerald', { facing: 'north' });
  b.set(-11, 12, -4, 'barrel');
  b.fill(-10, 12, -1, -8, 12, 1, 'carpet_gold');
  b.set(-12, 12, 1, 'chest', { facing: 'east' });
  b.set(-12, 12, 2, 'chest', { facing: 'east' });
  b.set(-8, 15, 0, 'lantern', { half: 'top', role: 'light' });
  // East Canopy Workshop
  b.set(7, 14, 4, 'crafting_table');
  b.set(8, 14, 5, 'furnace', { facing: 'north' });
  b.set(10, 14, 5, 'anvil');
  b.set(11, 14, 5, 'cauldron');
  b.set(8, 14, 0, 'table');
  b.set(7, 14, 0, 'chair', { facing: 'east' });
  b.set(10, 16, 2, 'lantern', { half: 'top', role: 'light' });

  return b;
}

// ----------------------------------------------------------------------------
// 3. BRICTORA SPOTTED FAIRY MUSHROOM HOUSE (bric1_fantasy_mushroom_house)
// Bulbous red & white-spotted toadstool dome cap with embedded glowing
// sea_lantern/glowstone shroomlights over a tapering cream birch/diorite stem.
// ----------------------------------------------------------------------------
function buildFantasyMushroomHouse(meta: BlueprintMeta): VoxelBuilder {
  const b = new VoxelBuilder({
    foundation: 'mossy_cobblestone',
    wall: 'mushroom_stem',
    wallAlt: 'diorite',
    trim: 'birch_planks',
    trimSlab: 'birch_slab',
    pillar: 'stripped_oak_log',
    roof: 'mushroom_red',
    roofStair: 'crimson_stairs',
    roofSlab: 'crimson_slab',
    roofTrim: 'white_concrete',
    floor: 'birch_planks',
    accent: 'bricks',
    glass: 'glass_pane',
    fence: 'birch_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'glowstone',
    door: 'wooden_door',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  });

  // Phase 1: Enchanted mossy fairy glade pad & cobblestone stepping path
  b.phase(1);
  for (let x = -12; x <= 12; x++) {
    for (let z = -12; z <= 12; z++) {
      const d = Math.sqrt(x * x + z * z);
      if (d <= 12.2) {
        const mat = d < 7 ? 'moss_block' : (x + z) % 3 === 0 ? 'moss_block' : 'grass_block';
        b.set(x, 0, z, mat);
      }
    }
  }
  b.cylinder(0, 1, 0, 5.2, 1, 'mossy_cobblestone', true, { role: 'foundation' });
  for (let z = 6; z <= 11; z++) {
    b.set(0, 0, z, 'cobblestone', { role: 'path' });
    b.set(z % 2 === 0 ? 1 : -1, 0, z, 'gravel', { role: 'path' });
  }

  // Phase 2: Ground floor & mid-stem fairy loft floor
  b.phase(2);
  b.circleFloor(0, 1, 0, 4.4, 'birch_planks', { role: 'floor' });
  b.circleFloor(0, 6, 0, 3.3, 'birch_planks', { role: 'floor' });
  b.set(0, 1, 5, 'birch_stairs', { facing: 'north', half: 'bottom', role: 'floor' });

  // Phase 3: Gently tapering organic cream birch/calcite/mushroom-stem cottage walls (y = 2..9)
  b.phase(3);
  const stemRadii = [4.7, 4.5, 4.2, 3.9, 3.7, 3.7, 4.0, 4.5]; // y = 2..9 waist-and-flare curve!
  for (let i = 0; i < stemRadii.length; i++) {
    const y = 2 + i;
    const r = stemRadii[i];
    const rOuterSq = r * r;
    const rInnerSq = (r - 1.05) * (r - 1.05);
    for (let x = -5; x <= 5; x++) {
      for (let z = -5; z <= 5; z++) {
        const dSq = x * x + z * z;
        if (dSq <= rOuterSq + 0.25 && dSq >= rInnerSq) {
          const mat = (x + y + z) % 4 === 0 ? 'diorite' : (y === 2 || y === 9) ? 'birch_planks' : 'mushroom_stem';
          b.set(x, y, z, mat, { role: mat === 'diorite' ? 'wallAlt' : 'wall', exteriorWall: true });
        }
      }
    }
  }
  // Arched fairy oak doorway on South face & ladder shaft on North interior wall
  b.clear(-1, 2, 3, 1, 3, 5);
  b.set(-1, 2, 4, 'stripped_oak_log', { axis: 'y', role: 'pillar' });
  b.set(1, 2, 4, 'stripped_oak_log', { axis: 'y', role: 'pillar' });
  b.set(-1, 3, 4, 'stripped_oak_log', { axis: 'y', role: 'pillar' });
  b.set(1, 3, 4, 'stripped_oak_log', { axis: 'y', role: 'pillar' });
  b.set(0, 4, 4, 'oak_stairs', { facing: 'south', half: 'top', role: 'trim' });
  b.doorway(0, 2, 4, 'south', true, false);
  // Charming shuttered windows (East, West & Upper Loft South)
  for (const wx of [-4, 4]) {
    b.set(wx, 3, 0, 'glass_pane', { role: 'glass', exteriorWall: true });
    b.set(wx, 4, 0, 'glass_pane', { role: 'glass', exteriorWall: true });
  }
  b.set(0, 7, 3, 'glass_pane', { role: 'glass', exteriorWall: true });
  b.set(0, 8, 3, 'glass_pane', { role: 'glass', exteriorWall: true });
  for (let y = 2; y <= 6; y++) {
    b.set(0, y, -2, 'ladder', { facing: 'south' });
  }
  b.del(0, 6, -2);
  b.set(0, 6, -2, 'ladder', { facing: 'south' });

  // Phase 4: Bulbous spotted red toadstool dome cap with gills & embedded shroomlights!
  b.phase(4);
  // Cream gill underside ribs radiating under cap rim at y = 9..10
  for (let a = 0; a < 12; a++) {
    const ang = (a / 12) * Math.PI * 2;
    for (let rad = 3.8; rad <= 7.2; rad += 0.8) {
      const gx = Math.round(Math.cos(ang) * rad);
      const gz = Math.round(Math.sin(ang) * rad);
      b.setIfEmpty(gx, 9, gz, 'birch_slab', { half: 'top', role: 'trim' });
    }
  }

  // Sculpted bulbous toadstool cap profile (y = 9..18)
  const capLayers: [number, number, number][] = [
    [9, 7.6, 8.6],   // flared drooping brim skirt
    [10, 7.2, 8.8],  // widest bulbous belly
    [11, 6.4, 8.6],
    [12, 5.5, 8.1],
    [13, 4.4, 7.3],
    [14, 3.2, 6.3],
    [15, 1.8, 5.1],
    [16, 0.0, 3.7],
    [17, 0.0, 2.1],
  ];
  const whiteSpots: [number, number, number][] = [
    [0, 12, 7], [-6, 11, 4], [6, 11, 3], [-5, 12, -5], [5, 12, -4],
    [0, 14, -6], [-4, 15, 2], [3, 15, 3], [0, 17, 0],
  ];
  const isWhiteSpot = (x: number, y: number, z: number) =>
    whiteSpots.some(([sx, sy, sz]) => (x - sx) * (x - sx) + (y - sy) * (y - sy) + (z - sz) * (z - sz) <= 2.4);

  for (const [y, rIn, rOut] of capLayers) {
    const inSq = rIn * rIn;
    const outSq = rOut * rOut;
    for (let x = -9; x <= 9; x++) {
      for (let z = -9; z <= 9; z++) {
        const dSq = x * x + z * z;
        if (dSq <= outSq + 0.3 && dSq >= inSq) {
          const spot = isWhiteSpot(x, y, z);
          const capMat = spot
            ? (x + y) % 2 === 0 ? 'white_concrete' : 'bone_block'
            : (x * 3 + z * 5 + y) % 5 === 0 ? 'red_terracotta' : 'mushroom_red';
          b.set(x, y, z, capMat, { role: spot ? 'roofTrim' : 'roof' });
        }
      }
    }
  }
  // Embedded glowing shroomlights & sea lanterns tucked beneath the cap brim!
  for (const [lx, lz, lMat] of [
    [-5, 5, 'glowstone'], [5, 5, 'sea_lantern'], [-5, -5, 'sea_lantern'],
    [5, -5, 'glowstone'], [0, 7, 'glowstone'], [-7, 0, 'glowstone'], [7, 0, 'sea_lantern'],
  ] as [number, number, string][]) {
    b.set(lx, 9, lz, lMat, { role: 'light', tip: 'Embedded glowing shroomlight under toadstool brim' });
  }

  // Phase 5: Crooked brick fairy chimney, miniature mushrooms, flowers & hanging lanterns
  b.phase(5);
  for (let y = 10; y <= 18; y++) {
    const cx = 3 + (y >= 16 ? 1 : 0);
    b.set(cx, y, -2, 'bricks', { role: 'accent' });
  }
  b.set(4, 19, -2, 'campfire');
  // Hanging chain lanterns from cap rim
  for (const [hx, hz] of [[-4, 6], [4, 6]]) {
    b.set(hx, 8, hz, 'chain');
    b.set(hx, 7, hz, 'lantern', { half: 'top', role: 'light' });
  }
  // Mini fairy-ring toadstools & blooms around lawn
  for (const [mx, mz, cap] of [[-8, 5, 'mushroom_red'], [8, 4, 'mushroom_brown'], [-7, -6, 'mushroom_red'], [7, -5, 'mushroom_red']] as [number, number, string][]) {
    b.set(mx, 1, mz, 'mushroom_stem');
    b.set(mx, 2, mz, cap);
  }
  for (const [fx, fz, fl] of [[-3, 7, 'flower_red'], [3, 7, 'flower_blue'], [-5, 4, 'flower_gold'], [5, 3, 'azalea_leaves'], [-6, -2, 'grass_tuft']] as [number, number, string][]) {
    b.set(fx, 1, fz, fl);
  }

  // Phase 6: Cozy fairy cottage interior on ground floor & cap loft
  b.phase(6);
  b.fill(-1, 2, -1, 1, 2, 1, 'carpet_red');
  b.set(0, 2, 0, 'carpet_cream');
  b.set(-2, 2, 0, 'crafting_table');
  b.set(-2, 2, -1, 'furnace', { facing: 'east' });
  b.set(2, 2, -1, 'cauldron');
  b.set(2, 2, 0, 'barrel');
  b.set(2, 2, 1, 'chest', { facing: 'west' });
  // Loft bedroom tucked inside the toadstool cap!
  b.set(-2, 7, 0, 'bed_red', { facing: 'north' });
  b.set(2, 7, 0, 'bookshelf');
  b.set(2, 8, 0, 'bookshelf');
  b.set(0, 7, 0, 'table');
  b.set(0, 7, 1, 'chair', { facing: 'north' });
  b.set(0, 11, 0, 'lantern', { half: 'top', role: 'light' });

  return b;
}

// ----------------------------------------------------------------------------
// 4. BRICTORA UNDERHILL HOBBIT KNOLL (bric1_underhill_hobbit_house)
// Contoured grassy hillock burrow with curved timber-and-stone retaining
// facade, circular oak doorway, and twin round porthole windows.
// ----------------------------------------------------------------------------
function buildUnderhillHobbitHouse(meta: BlueprintMeta): VoxelBuilder {
  const b = new VoxelBuilder({
    foundation: 'stone_bricks',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'diorite',
    wallAlt: 'white_terracotta',
    trim: 'oak_planks',
    trimSlab: 'oak_slab',
    pillar: 'oak_log',
    roof: 'grass_block',
    roofStair: 'oak_stairs',
    roofSlab: 'oak_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'oak_planks',
    accent: 'bricks',
    glass: 'amber_glass',
    fence: 'oak_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'grass_block',
  });

  // Phase 1: Meadow forecourt & curved stone retaining wing walls holding back the hillock
  b.phase(1);
  b.groundPad(-14, -13, 14, 12, 0, 'grass_block');
  // Earth bank core around the sides & rear of the underground burrow
  for (let x = -13; x <= 13; x++) {
    for (let z = -12; z <= 3; z++) {
      const inBurrow = x >= -9 && x <= 9 && z >= -9 && z <= 2;
      if (!inBurrow) {
        const edgeH = Math.max(1, Math.round(5 - Math.hypot(x * 0.75, (z + 4) * 0.9) * 0.35));
        for (let y = 1; y <= edgeH; y++) {
          b.set(x, y, z, y === edgeH ? 'grass_block' : 'dirt', { role: 'foundation' });
        }
      }
    }
  }
  // Curved stone retaining wing walls flaring outward on East & West
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const wx = dir * (9 + i);
      const wz = 3 + Math.floor(i * 0.7);
      const wh = 4 - Math.floor(i * 0.6);
      for (let y = 1; y <= wh; y++) {
        b.set(wx, y, wz, (i + y) % 3 === 0 ? 'mossy_cobblestone' : 'stone_bricks', { role: 'foundation' });
      }
      b.set(wx, wh + 1, wz, 'stone_brick_slab', { half: 'bottom', role: 'foundation' });
    }
  }
  // Winding cobblestone & gravel garden path to front stoop
  for (let z = 4; z <= 12; z++) {
    const px = Math.round(Math.sin((z - 4) * 0.45) * 1.5);
    for (let dx = -1; dx <= 1; dx++) {
      b.set(px + dx, 0, z, dx === 0 ? 'cobblestone' : 'gravel', { role: 'path' });
    }
  }

  // Phase 2: Warm oak burrow floors, vaulted hall steps & front stone threshold stoop
  b.phase(2);
  b.fill(-9, 1, -9, 9, 1, 2, 'oak_planks', { role: 'floor' });
  for (const bx of [-4, 0, 4]) {
    b.fill(bx, 1, -9, bx, 1, 2, 'stripped_oak_log', { axis: 'z', role: 'floor' });
  }
  b.fill(-3, 1, 3, 3, 1, 4, 'stone_brick_slab', { half: 'bottom', role: 'foundation' });

  // Phase 3: Curved timber-and-stone facade, circular oak doorway & twin porthole windows!
  b.phase(3);
  // Interior burrow perimeter walls
  b.hollowBox(-9, 2, -9, 9, 5, 2, 'spruce_planks', { role: 'wall' });
  // Curved front retaining facade (center bows slightly forward at z = 3, wings at z = 2)
  for (let x = -9; x <= 9; x++) {
    const fz = Math.abs(x) <= 3 ? 3 : 2;
    for (let y = 1; y <= 5; y++) {
      const mat = y === 1 ? 'stone_bricks' : (x + y) % 3 === 0 ? 'white_terracotta' : 'diorite';
      b.set(x, y, fz, mat, { role: y === 1 ? 'foundation' : 'wall', exteriorWall: true });
    }
    if (Math.abs(x) === 3 || Math.abs(x) === 9) {
      for (let y = 1; y <= 5; y++) {
        b.set(x, y, fz, 'oak_log', { axis: 'y', role: 'pillar', exteriorWall: true });
      }
    }
  }
  // Clear central vestibule behind protruding bow
  b.clear(-2, 2, 2, 2, 4, 2);

  // Signature Circular Oak Doorway at (x = -2..2, y = 1..5, z = 3)
  b.set(-2, 2, 3, 'oak_planks', { role: 'trim' });
  b.set(-2, 3, 3, 'oak_planks', { role: 'trim' });
  b.set(2, 2, 3, 'oak_planks', { role: 'trim' });
  b.set(2, 3, 3, 'oak_planks', { role: 'trim' });
  b.set(-1, 4, 3, 'oak_stairs', { facing: 'west', half: 'top', role: 'trim' });
  b.set(1, 4, 3, 'oak_stairs', { facing: 'east', half: 'top', role: 'trim' });
  b.set(0, 4, 3, 'oak_slab', { half: 'top', role: 'trim' });
  b.clear(-1, 2, 3, 1, 3, 3);
  b.fill(-1, 2, 3, 1, 3, 3, 'oak_planks', { role: 'trim' });
  b.doorway(0, 2, 3, 'south', true, false);

  // Twin Round Porthole Windows at x = -6 and x = 6 (z = 2, y = 2..4)
  for (const wx of [-6, 6]) {
    b.set(wx, 3, 2, 'amber_glass', { role: 'glass', exteriorWall: true });
    b.set(wx - 1, 3, 2, 'spruce_stairs', { facing: 'west', half: 'bottom', role: 'trim' });
    b.set(wx + 1, 3, 2, 'spruce_stairs', { facing: 'east', half: 'bottom', role: 'trim' });
    b.set(wx, 4, 2, 'spruce_stairs', { facing: 'south', half: 'top', role: 'trim' });
    b.set(wx, 2, 2, 'spruce_stairs', { facing: 'south', half: 'bottom', role: 'trim' });
    b.set(wx, 2, 3, 'trapdoor', { half: 'top', tip: 'Porthole planter shelf' });
  }

  // Interior curved oak rib arches & room partitions
  for (const rz of [-2, -6]) {
    for (let y = 2; y <= 5; y++) {
      b.set(-3, y, rz, 'oak_log', { axis: 'y', role: 'pillar' });
      b.set(3, y, rz, 'oak_log', { axis: 'y', role: 'pillar' });
    }
    for (let x = -2; x <= 2; x++) {
      b.set(x, 5, rz, 'stripped_oak_log', { axis: 'x', role: 'pillar' });
    }
  }

  // Phase 4: Contoured rolling grassy hillock dome blanketing the entire burrow!
  b.phase(4);
  for (let x = -13; x <= 13; x++) {
    for (let z = -12; z <= 3; z++) {
      const nx = x / 12.5;
      const nz = (z + 4.5) / 8.5;
      const dSq = nx * nx + nz * nz;
      if (dSq <= 1.08) {
        const domeTop = 6 + Math.round((1 - dSq) * 5.2);
        const startY = x >= -9 && x <= 9 && z >= -9 && z <= 2 ? 6 : 4;
        for (let y = startY; y <= domeTop; y++) {
          const turfMat = y === domeTop
            ? (x * 5 + z * 3) % 4 === 0 ? 'moss_block' : 'grass_block'
            : 'dirt';
          b.set(x, y, z, turfMat, { role: y === domeTop ? 'roof' : 'foundation' });
        }
      }
    }
  }
  // Timber eave trim overhanging the curved front facade
  for (let x = -9; x <= 9; x++) {
    const ez = Math.abs(x) <= 3 ? 4 : 3;
    b.set(x, 6, ez, 'spruce_slab', { half: 'bottom', role: 'roofTrim' });
  }

  // Phase 5: Hillcrest oak tree, smoking brick chimney, picket fence & Shire kitchen garden
  b.phase(5);
  b.tree(-3, 10, -4, 5, 'oak_leaves', 'oak');
  for (let y = 6; y <= 13; y++) {
    b.set(5, y, -5, 'bricks', { role: 'accent' });
  }
  b.set(5, 14, -5, 'campfire');
  // Front meadow picket fence & lantern gateposts
  for (let x = -12; x <= 12; x++) {
    if (Math.abs(x - 1) <= 2) continue;
    b.set(x, 1, 11, 'oak_fence', { role: 'fence' });
  }
  b.lanternPost(-2, 0, 11, 2);
  b.lanternPost(4, 0, 11, 2);
  // Shire vegetable garden patch on West forecourt
  b.fill(-10, 0, 6, -6, 0, 9, 'farmland');
  b.set(-8, 0, 7, 'water');
  for (let x = -10; x <= -6; x++) {
    for (let z = 6; z <= 9; z++) {
      if (x === -8 && z === 7) continue;
      b.set(x, 1, z, (x + z) % 2 === 0 ? 'carrot_crop' : 'wheat');
    }
  }
  for (const [fx, fz, fl] of [[5, 6, 'flower_gold'], [7, 7, 'flower_red'], [8, 5, 'flower_blue'], [-6, 3, 'flower_red'], [6, 3, 'flower_gold']] as [number, number, string][]) {
    b.set(fx, 1, fz, fl);
  }

  // Phase 6: Bag-End inspired central hall, hearth parlor, bedroom & wine pantry
  b.phase(6);
  // Central entry hall emerald runner
  for (let z = -7; z <= 1; z++) {
    b.set(0, 2, z, z % 2 === 0 ? 'carpet_emerald' : 'carpet_gold');
  }
  // East Hearth Parlor & Kitchen
  b.fill(4, 2, -6, 6, 4, -4, 'bricks');
  b.set(5, 2, -4, 'campfire');
  b.set(6, 2, -1, 'table');
  b.set(5, 2, -1, 'chair', { facing: 'east' });
  b.set(7, 2, -1, 'chair', { facing: 'west' });
  b.set(8, 2, -7, 'furnace', { facing: 'west' });
  b.set(8, 2, -6, 'crafting_table');
  b.set(8, 2, -3, 'barrel');
  b.set(8, 3, -3, 'barrel');
  // West Study & Bedroom
  b.set(-8, 2, -8, 'bed_emerald', { facing: 'north' });
  b.set(-7, 2, -8, 'chest', { facing: 'south' });
  for (let z = -5; z <= -2; z++) {
    b.set(-8, 2, z, 'bookshelf');
    b.set(-8, 3, z, 'bookshelf');
  }
  b.set(0, 3, -8, 'painting', { facing: 'south' });
  for (const lx of [-6, 0, 6]) {
    b.set(lx, 5, -3, 'lantern', { half: 'top', role: 'light' });
  }

  return b;
}

// ----------------------------------------------------------------------------
// 5. BRICTORA HANGING CLIFF-STRUT BASE (bric1_hanging_cliff_house)
// Vertical stone cliff face with a suspended cantilevered dark-oak & spruce
// house jutting out on diagonal timber underside braces beneath a steep gable.
// ----------------------------------------------------------------------------
function buildHangingCliffHouse(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'stone',
    wall: 'diorite',
    wallAlt: 'spruce_planks',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'dark_oak_planks',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'spruce_planks',
    accent: 'cobbled_deepslate',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    path: 'cobblestone',
    foliage: 'spruce_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'cobbled_deepslate',
  });

  // Phase 1: Sheer vertical craggy mountain cliff wall (z = -11..-3, y = 0..25) & gorge base
  b.phase(1);
  b.fill(-12, 0, -11, 12, 0, 9, 'cobbled_deepslate', { role: 'foundation' });
  for (let x = -12; x <= 12; x++) {
    for (let y = 1; y <= 25; y++) {
      // Natural craggy cliff profile jutting slightly at ledges
      const cragZ = -3 + Math.round(Math.sin(x * 0.4 + y * 0.25) * 0.9 - (y > 22 ? (y - 22) * 0.5 : 0));
      for (let z = -11; z <= cragZ; z++) {
        // Leave excavated inner cliff cave chamber hollow at y = 11..15, x = -5..5, z = -9..-3
        if (x >= -5 && x <= 5 && y >= 11 && y <= 15 && z >= -9) continue;
        // Leave vertical access shaft hollow at x = 0, z = -8, y = 11..25
        if (Math.abs(x) <= 0 && z === -8 && y >= 11) continue;
        const mat = y >= 24 && z >= cragZ - 1
          ? 'grass_block'
          : rng.pick(['stone', 'stone', 'andesite', 'cobblestone', 'cobbled_deepslate', 'tuff_bricks']);
        b.set(x, y, z, mat, { role: 'foundation' });
      }
    }
  }

  // Phase 2: Suspended cantilevered house deck (y = 11), heavy diagonal underside struts & cargo catwalk!
  b.phase(2);
  // Inner cave floor & projecting exterior cantilevered platform
  b.fill(-6, 11, -9, 6, 11, 6, 'spruce_planks', { role: 'floor' });
  b.fill(-7, 11, 7, 7, 11, 7, 'dark_oak_slab', { half: 'top', role: 'trim' });
  // Massive diagonal dark-oak timber underside struts braced deep into the sheer rock at y = 3!
  for (const sx of [-6, -2, 2, 6]) {
    b.fill(sx, 11, -3, sx, 11, 6, 'dark_oak_log', { axis: 'z', role: 'pillar' });
    for (let step = 0; step <= 7; step++) {
      const bz = -2 + step;
      const by = 4 + step;
      b.set(sx, by, bz, 'dark_oak_log', { axis: 'z', role: 'pillar' });
      b.set(sx, by - 1, bz, 'dark_oak_stairs', { facing: 'north', half: 'top', role: 'trim', tip: 'Diagonal cliff strut brace' });
    }
    // Stone anchor socket in cliff face
    b.set(sx, 3, -3, 'deepslate_bricks', { role: 'foundation' });
  }
  // Cross-bracing tie beam & suspended lower cargo catwalk at y = 7
  b.fill(-6, 7, -1, 6, 7, 2, 'spruce_slab', { half: 'top', role: 'floor' });
  // Upper interior loft deck at y = 15
  b.fill(-5, 15, -3, 5, 15, 2, 'spruce_planks', { role: 'floor' });

  // Phase 3: Half-timbered cantilevered lodge walls, wrap-around windows & cliff shaft ladder
  b.phase(3);
  b.texturedWallBox(-6, 12, -3, 6, 15, 5, 'diorite', ['spruce_planks'], 'dark_oak_log', rng, {
    phase: 3,
    recessed: false,
  });
  // Open archway joining cantilevered cabin seamlessly into rear cliff cave room!
  b.clear(-4, 12, -3, 4, 14, -3);
  // Front balcony doorway & panoramic mountain windows
  b.doorway(0, 12, 5, 'south', true, false);
  b.recessedWindow(-4, 13, 5, 2, 2, 'x', 'south', { withPlanter: false });
  b.recessedWindow(3, 13, 5, 2, 2, 'x', 'south', { withPlanter: false });
  b.recessedWindow(-6, 13, 0, 3, 2, 'z', 'west', { withPlanter: false });
  b.recessedWindow(6, 13, 0, 3, 2, 'z', 'east', { withPlanter: false });
  // Gable triangle infill on South front face (z = 5, y = 16..20)
  for (let dy = 0; dy <= 4; dy++) {
    const span = 5 - dy;
    for (let x = -span; x <= span; x++) {
      b.set(x, 16 + dy, 5, x === 0 && dy <= 2 ? 'glass_pane' : 'diorite', {
        role: x === 0 && dy <= 2 ? 'glass' : 'wall',
        exteriorWall: true,
      });
    }
  }
  // Vertical cliff-access ladder shaft from inner cave up to cliff-top trail (y = 12..25)
  for (let y = 12; y <= 25; y++) {
    b.set(0, y, -8, 'ladder', { facing: 'south' });
  }
  b.set(0, 26, -8, 'trapdoor', { half: 'bottom', tip: 'Cliff-top secret hatch' });
  // Ladder dropping down to lower hanging cargo catwalk
  for (let y = 8; y <= 11; y++) {
    b.set(-5, y, 0, 'ladder', { facing: 'east' });
  }

  // Phase 4: Steep overhanging deepslate-tile gable roof projecting out from the cliff wall
  b.phase(4);
  b.gabledRoof(-6, 16, -3, 6, 5, 'z', 1, false);

  // Phase 5: Tension anchor chains, hanging crane hoist, cliff waterfall & pine outcrop
  b.phase(5);
  // Wrap-around front lookout balcony railing (z = 6..7) & lower catwalk railing
  for (let x = -6; x <= 6; x++) {
    b.set(x, 12, 6, 'dark_oak_fence', { role: 'fence' });
    b.set(x, 8, 2, 'spruce_fence', { role: 'fence' });
  }
  // Diagonal-style vertical tension chains anchoring front roof beams up to cliff ledges & cargo hoist below
  for (const cx of [-6, 6]) {
    for (let y = 17; y <= 22; y++) {
      b.set(cx, y, -2, 'chain');
    }
    b.set(cx, 23, -2, 'deepslate_bricks');
    b.set(cx, 10, 6, 'chain');
    b.set(cx, 9, 6, 'lantern', { half: 'top', role: 'light' });
  }
  // Cargo crane jib projecting from gable peak
  for (let z = 6; z <= 8; z++) {
    b.set(0, 21, z, 'dark_oak_log', { axis: 'z', role: 'pillar' });
  }
  b.set(0, 20, 8, 'chain');
  b.set(0, 19, 8, 'chain');
  b.set(0, 18, 8, 'lantern', { half: 'top', role: 'light' });
  // Smoking stone chimney hugging East cliff corner
  for (let y = 12; y <= 22; y++) {
    b.set(5, y, -2, 'cobbled_deepslate', { role: 'accent' });
  }
  b.set(5, 23, -2, 'campfire');
  // Cliffside waterfall plunging down West rock groove into gorge basin
  for (let y = 1; y <= 24; y++) {
    b.set(-10, y, -2, 'water');
  }
  b.fill(-11, 0, -2, -9, 0, 2, 'water');
  // Clinging alpine pine on East cliff ledge
  b.tree(10, 15, -3, 5, 'spruce_leaves', 'spruce');

  // Phase 6: Inner cave forge/vault & cantilevered mountain lodge interior
  b.phase(6);
  // Cave chamber forge & storage (z = -8..-4)
  b.set(-4, 12, -8, 'blast_furnace', { facing: 'south' });
  b.set(-3, 12, -8, 'furnace', { facing: 'south' });
  b.set(-2, 12, -8, 'anvil');
  b.set(3, 12, -8, 'chest', { facing: 'south' });
  b.set(4, 12, -8, 'chest', { facing: 'south' });
  b.set(4, 13, -8, 'barrel');
  b.set(0, 12, -5, 'enchanting_table');
  b.set(-2, 12, -5, 'bookshelf');
  b.set(2, 12, -5, 'bookshelf');
  // Cantilevered lodge living & loft bedroom
  b.fill(-2, 12, 0, 2, 12, 3, 'carpet_red');
  b.set(0, 12, 1, 'table');
  b.set(-1, 12, 1, 'chair', { facing: 'east' });
  b.set(1, 12, 1, 'chair', { facing: 'west' });
  b.set(-4, 12, 2, 'crafting_table');
  b.set(3, 16, -1, 'bed_red', { facing: 'north' });
  b.set(0, 14, -6, 'lantern', { half: 'top', role: 'light' });
  b.set(0, 19, 1, 'lantern', { half: 'top', role: 'light' });
  // Cargo barrels on lower suspended catwalk
  b.set(3, 8, 0, 'barrel');
  b.set(4, 8, 0, 'barrel');

  return b;
}

// ----------------------------------------------------------------------------
// 6. BRICTORA CARVED QUARTZ CLIFF MANSION (bric1_modern_cliff_mansion)
// Multi-tiered rectilinear Smooth Quartz & White Concrete cantilevered mansion
// carved deep into a sheer stone mountain wall with glass balconies & crop ledges.
// ----------------------------------------------------------------------------
function buildModernCliffMansion(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'stone',
    wall: 'white_concrete',
    wallAlt: 'quartz_block',
    trim: 'gray_concrete',
    trimSlab: 'quartz_slab',
    pillar: 'quartz_pillar',
    roof: 'white_concrete',
    roofStair: 'quartz_stairs',
    roofSlab: 'quartz_slab',
    roofTrim: 'quartz_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'quartz_block',
    accent: 'basalt_pillar',
    glass: 'tinted_glass',
    fence: 'glass_pane',
    path: 'deepslate_tiles',
    foliage: 'azalea_leaves',
    light: 'sea_lantern',
    door: 'iron_door',
    carpet: 'carpet_cream',
    bed: 'bed_emerald',
    ground: 'deepslate_tiles',
  });

  // Phase 1: Sheer monumental mountain wall carved with 3 rectilinear architectural pockets
  b.phase(1);
  b.fill(-16, 0, -12, 16, 0, 11, 'cobbled_deepslate', { role: 'foundation' });
  // Lower reflection pool basin at cliff base
  b.fill(-10, 0, 5, 12, 1, 10, 'deepslate_tiles', { role: 'path' });
  b.fill(-8, 0, 6, 10, 0, 9, 'sea_lantern', { role: 'light' });
  b.fill(-8, 1, 6, 10, 1, 9, 'water');

  for (let x = -16; x <= 16; x++) {
    for (let y = 1; y <= 25; y++) {
      const cliffFront = -1 + Math.round(Math.cos(x * 0.25 + y * 0.2) * 1.1);
      for (let z = -12; z <= cliffFront; z++) {
        // Excavate 3 cantilevered mansion pockets & 2 cliffside crop pockets
        const inTier1 = x >= -10 && x <= 7 && y >= 4 && y <= 9 && z >= -7;
        const inTier2 = x >= -6 && x <= 11 && y >= 10 && y <= 15 && z >= -9;
        const inTier3 = x >= -9 && x <= 5 && y >= 16 && y <= 21 && z >= -9;
        const inCropE = x >= 9 && x <= 15 && y >= 5 && y <= 8 && z >= -4;
        const inCropW = x >= -15 && x <= -11 && y >= 11 && y <= 14 && z >= -4;
        if (inTier1 || inTier2 || inTier3 || inCropE || inCropW) continue;

        const mat = y >= 24
          ? rng.chance(0.4) ? 'moss_block' : 'grass_block'
          : rng.pick(['stone', 'stone', 'andesite', 'cobbled_deepslate', 'tuff_bricks']);
        b.set(x, y, z, mat, { role: 'foundation' });
      }
    }
  }

  // Phase 2: Three asymmetrical cantilevered Smooth Quartz trays, infinity pool & carved crop ledges
  b.phase(2);
  // Tier 1 Tray (y = 4, x = -10..8, z = -7..8) + cantilevered glass-edge infinity pool!
  b.fill(-10, 4, -7, 8, 4, 8, 'quartz_block', { role: 'floor' });
  b.fill(-1, 4, 4, 7, 5, 8, 'white_concrete', { role: 'wallAlt' });
  b.fill(0, 5, 5, 6, 5, 7, 'water');
  b.fill(0, 5, 8, 6, 5, 8, 'cyan_glass', { role: 'glass', tip: 'Frameless cantilevered infinity pool edge' });
  // Tier 2 Grand Cantilever Tray (y = 10, x = -7..12, z = -9..7)
  b.fill(-7, 10, -9, 12, 10, 7, 'white_concrete', { role: 'floor' });
  b.fill(-6, 10, -8, 10, 10, 4, 'spruce_planks', { role: 'floor' });
  // Tier 3 Penthouse Tray (y = 16, x = -9..5, z = -9..5)
  b.fill(-9, 16, -9, 5, 16, 5, 'quartz_block', { role: 'floor' });

  // Carved Side Crop Ledges recessed directly into the mountain rock!
  // East Lower Crop Ledge (y = 5, x = 9..15, z = -4..2)
  b.fill(9, 5, -4, 15, 5, 2, 'quartz_block', { role: 'wallAlt' });
  b.fill(10, 5, -3, 14, 5, 1, 'farmland');
  b.set(12, 5, -1, 'water');
  // West Upper Crop Ledge (y = 11, x = -15..-10, z = -4..2)
  b.fill(-15, 11, -4, -10, 11, 2, 'quartz_block', { role: 'wallAlt' });
  b.fill(-14, 11, -3, -11, 11, 1, 'farmland');
  b.set(-12, 11, -1, 'water');

  // Floating interior quartz staircases linking Tier 1 -> Tier 2 -> Tier 3
  for (let s = 0; s < 6; s++) {
    b.set(-3 + s, 5 + s, -6, 'quartz_stairs', { facing: 'east', half: 'bottom', role: 'floor' });
    b.set(2 - s, 11 + s, -7, 'quartz_stairs', { facing: 'west', half: 'bottom', role: 'floor' });
  }
  // Exterior arrival stair climbing from reflection plaza up to Tier 1 terrace
  for (let s = 0; s < 4; s++) {
    b.fill(-9, 1 + s, 10 - s, -7, 1 + s, 10 - s, 'quartz_stairs', { facing: 'north', half: 'bottom', role: 'floor' });
  }

  // Phase 3: Floor-to-ceiling tinted glazing, bold quartz & basalt structural fins
  b.phase(3);
  // Tier 1 Glazed Lounge (x = -10..-2, z = -7..4, y = 5..9)
  for (let y = 5; y <= 9; y++) {
    for (let x = -10; x <= -2; x++) {
      b.set(x, y, 4, x === -10 || x === -6 || x === -2 ? 'quartz_pillar' : 'tinted_glass', {
        role: x === -10 || x === -6 || x === -2 ? 'pillar' : 'glass',
        exteriorWall: true,
      });
    }
    for (let z = -6; z <= 3; z++) {
      b.set(-10, y, z, z === -2 ? 'quartz_pillar' : 'tinted_glass', { role: z === -2 ? 'pillar' : 'glass', exteriorWall: true });
      b.set(-2, y, z, 'tinted_glass', { role: 'glass', exteriorWall: true });
    }
  }
  b.doorway(-4, 5, 4, 'south', false, false);

  // Tier 2 Panoramic Glass Box (x = -6..10, z = -8..4, y = 11..15)
  for (let y = 11; y <= 15; y++) {
    for (let x = -6; x <= 10; x++) {
      const isFin = x === -6 || x === -1 || x === 5 || x === 10;
      b.set(x, y, 4, isFin ? 'quartz_pillar' : 'tinted_glass', { role: isFin ? 'pillar' : 'glass', exteriorWall: true });
    }
    for (let z = -8; z <= 3; z++) {
      b.set(10, y, z, z % 4 === 0 ? 'basalt_pillar' : 'tinted_glass', { role: z % 4 === 0 ? 'pillar' : 'glass', exteriorWall: true });
      b.set(-6, y, z, z === -4 ? 'quartz_pillar' : 'tinted_glass', { role: z === -4 ? 'pillar' : 'glass', exteriorWall: true });
    }
  }
  b.doorway(2, 11, 4, 'south', false, false);
  b.doorway(10, 11, 0, 'east', false, false);

  // Tier 3 Penthouse Volume (x = -9..3, z = -8..2, y = 17..20)
  for (let y = 17; y <= 20; y++) {
    for (let x = -9; x <= 3; x++) {
      const isCol = x === -9 || x === -3 || x === 3;
      b.set(x, y, 2, isCol ? 'white_concrete' : 'cyan_glass', { role: isCol ? 'wall' : 'glass', exteriorWall: true });
    }
    for (let z = -8; z <= 1; z++) {
      b.set(-9, y, z, 'white_concrete', { role: 'wall', exteriorWall: true });
      b.set(3, y, z, 'cyan_glass', { role: 'glass', exteriorWall: true });
    }
  }
  b.doorway(0, 17, 2, 'south', false, false);

  // Bold vertical architectural fin column anchoring all 3 cantilevered slabs
  b.fill(-6, 1, 4, -5, 21, 4, 'gray_concrete', { role: 'trim' });

  // Phase 4: Crisp cantilevered flat roof plane, overhang eyebrows & penthouse skylight
  b.phase(4);
  b.flatModernRoof(-9, 21, -9, 4, 4, 1, true);
  // Recessed sea-lantern soffit strips along cantilevered slab brows
  for (let x = -8; x <= 11; x += 3) {
    b.set(x, 10, 7, 'sea_lantern', { role: 'light' });
  }
  for (let x = -8; x <= 4; x += 3) {
    b.set(x, 21, 5, 'sea_lantern', { role: 'light' });
  }

  // Phase 5: Cyan glass balcony railings, cascading infinity waterfall & lush crop ledges
  b.phase(5);
  // Tier 1, 2 & 3 glass guardrails
  for (let x = -10; x <= -1; x++) b.setIfEmpty(x, 5, 8, 'cyan_glass', { role: 'glass' });
  for (let x = -7; x <= 12; x++) b.setIfEmpty(x, 11, 7, 'cyan_glass', { role: 'glass' });
  for (let z = -4; z <= 7; z++) b.setIfEmpty(12, 11, z, 'cyan_glass', { role: 'glass' });
  for (let x = -9; x <= 5; x++) b.setIfEmpty(x, 17, 5, 'cyan_glass', { role: 'glass' });
  for (let z = -4; z <= 5; z++) b.setIfEmpty(5, 17, z, 'cyan_glass', { role: 'glass' });

  // Infinity pool overflow waterfall spilling down into ground reflection pool!
  for (let y = 2; y <= 4; y++) {
    b.set(2, y, 8, 'water');
    b.set(4, y, 8, 'water');
  }
  // Natural mountain waterfall cascading beside East rock cliff
  for (let y = 2; y <= 24; y++) {
    b.set(14, y, -6, 'water');
  }

  // Crops & glass parapets on both carved cliffside crop ledges
  for (let x = 10; x <= 14; x++) {
    b.set(x, 6, 2, 'glass_pane', { role: 'glass' });
    for (let z = -3; z <= 1; z++) {
      if (x === 12 && z === -1) continue;
      b.set(x, 6, z, (x + z) % 2 === 0 ? 'wheat' : 'sugar_cane');
    }
  }
  for (let x = -14; x <= -11; x++) {
    b.set(x, 12, 2, 'glass_pane', { role: 'glass' });
    for (let z = -3; z <= 1; z++) {
      if (x === -12 && z === -1) continue;
      b.set(x, 12, z, 'wheat');
    }
  }
  b.bush(-9, 1, 10, 'azalea_leaves');
  b.bush(11, 1, 10, 'azalea_leaves');

  // Phase 6: Minimalist luxury interiors across all 3 cliff-carved levels
  b.phase(6);
  // Tier 1 Lounge & Workshop
  b.fill(-8, 5, -2, -5, 5, 1, 'carpet_cream');
  b.set(-7, 5, 0, 'table');
  b.set(-8, 5, 0, 'chair', { facing: 'east' });
  b.set(-9, 5, -5, 'crafting_table');
  b.set(-8, 5, -5, 'furnace', { facing: 'south' });
  b.set(-7, 5, -5, 'chest', { facing: 'south' });
  // Tier 2 Grand Dining, Library & Enchanting Atrium
  b.fill(0, 11, -2, 5, 11, 1, 'carpet_blue');
  b.set(2, 11, 0, 'table');
  b.set(1, 11, 0, 'chair', { facing: 'east' });
  b.set(3, 11, 0, 'chair', { facing: 'west' });
  for (let x = 4; x <= 8; x++) {
    b.set(x, 11, -7, 'bookshelf');
    b.set(x, 12, -7, 'bookshelf');
  }
  b.set(6, 11, -5, 'enchanting_table');
  b.set(0, 12, -8, 'painting', { facing: 'south' });
  // Tier 3 Penthouse Master Suite
  b.set(-6, 17, -6, 'bed_emerald', { facing: 'north' });
  b.set(-5, 17, -6, 'barrel');
  b.fill(-7, 17, -3, -3, 17, -1, 'carpet_cream');
  b.set(9, 11, 5, 'chair', { facing: 'south' });

  return b;
}

// ----------------------------------------------------------------------------
// 7. BRICTORA CONCENTRIC RING ISLAND VILLA (bric1_modern_ring_island)
// Futuristic circular ring-shaped Smooth Quartz & tinted-glass multi-deck
// modernist villa centered on a sandy tropical island with water & boat dock.
// ----------------------------------------------------------------------------
function buildModernRingIsland(meta: BlueprintMeta): VoxelBuilder {
  const b = new VoxelBuilder({
    foundation: 'sandstone',
    wall: 'white_concrete',
    wallAlt: 'quartz_block',
    trim: 'gray_concrete',
    trimSlab: 'quartz_slab',
    pillar: 'quartz_pillar',
    roof: 'white_concrete',
    roofStair: 'quartz_stairs',
    roofSlab: 'quartz_slab',
    roofTrim: 'quartz_block',
    floor: 'quartz_block',
    accent: 'prismarine_bricks',
    glass: 'tinted_glass',
    fence: 'cyan_glass',
    path: 'birch_planks',
    foliage: 'azalea_leaves',
    light: 'sea_lantern',
    door: 'iron_door',
    carpet: 'carpet_blue',
    bed: 'bed_emerald',
    ground: 'sand',
  });

  // Phase 1: Circular turquoise ocean lagoon, coral reef seabed, sandy island & central oasis pool
  b.phase(1);
  for (let x = -18; x <= 18; x++) {
    for (let z = -18; z <= 18; z++) {
      const d = Math.hypot(x, z);
      if (d > 18.4) continue;
      // Coral-dotted seabed & ocean water
      const bedMat = (x * 7 + z * 13) % 19 === 0
        ? 'sea_lantern'
        : (x + z) % 5 === 0
        ? 'prismarine_bricks'
        : 'sand';
      b.set(x, -1, z, bedMat);
      b.set(x, 0, z, 'water');

      // Sculpted circular sandy tropical island (radius 13.2) with central oasis lagoon (radius 3.2)
      if (d <= 13.2 && d >= 3.2) {
        const islandMat = d <= 5.8 ? 'grass_block' : 'sand';
        b.set(x, 0, z, 'sandstone', { role: 'foundation' });
        b.set(x, 1, z, islandMat);
      } else if (d < 3.2) {
        b.set(x, -1, z, d < 1.2 ? 'sea_lantern' : 'prismarine_bricks');
        b.set(x, 0, z, 'water');
        b.set(x, 1, z, 'water');
      }
    }
  }

  // Phase 2: Concentric Ring Villa floor decks (y = 2 & y = 7), cross-oasis bridge & private boat dock!
  b.phase(2);
  for (let x = -13; x <= 13; x++) {
    for (let z = -13; z <= 13; z++) {
      const d = Math.hypot(x, z);
      // Lower Concentric Ring Deck (inner r = 5.6, outer r = 11.4)
      if (d >= 5.6 && d <= 11.4) {
        const floorMat = d >= 10.4 || d <= 6.4 ? 'quartz_block' : 'birch_planks';
        b.set(x, 2, z, floorMat, { role: 'floor' });
      }
      // Upper Concentric Ring Terrace & Floor (inner r = 6.0, outer r = 12.2)
      if (d >= 6.0 && d <= 12.2) {
        b.set(x, 7, z, d >= 11.2 ? 'quartz_slab' : 'white_concrete', {
          half: d >= 11.2 ? 'top' : undefined,
          role: 'floor',
        });
      }
    }
  }
  // Floating cross-axis quartz walkways over the central circular oasis pool
  for (let i = -5; i <= 5; i++) {
    b.set(i, 2, 0, 'quartz_slab', { half: 'bottom', role: 'path' });
    b.set(0, 2, i, 'quartz_slab', { half: 'bottom', role: 'path' });
  }
  // Curved interior staircase climbing from Lower Ring (y = 2) to Upper Ring (y = 7)
  for (let s = 0; s < 5; s++) {
    b.set(-8, 3 + s, -2 + s, 'quartz_stairs', { facing: 'south', half: 'bottom', role: 'floor' });
  }
  // Private Timber & Quartz Boat Dock jutting South into the ocean lagoon (z = 12..18)
  b.fill(-2, 2, 11, 2, 2, 18, 'spruce_planks', { role: 'floor' });
  for (const dz of [14, 18]) {
    for (const dx of [-2, 2]) {
      b.set(dx, 0, dz, 'dark_oak_planks', { role: 'foundation' });
      b.set(dx, 1, dz, 'dark_oak_planks', { role: 'foundation' });
    }
  }

  // Phase 3: Curved 360-degree glass curtain walls (Lower Ring) & North Crescent Penthouse (Upper Ring)
  b.phase(3);
  for (let x = -12; x <= 12; x++) {
    for (let z = -12; z <= 12; z++) {
      const d = Math.hypot(x, z);
      const isRadialCol = (Math.abs(x) <= 0 && Math.abs(z) >= 6) || (Math.abs(z) <= 0 && Math.abs(x) >= 6) || Math.abs(Math.abs(x) - Math.abs(z)) <= 0;

      // Lower Ring Inner & Outer Curved Curtain Walls (r ~ 6.2 and r ~ 10.6, y = 3..6)
      const onInner = d >= 5.8 && d <= 6.7;
      const onOuter = d >= 10.0 && d <= 10.9;
      if (onInner || onOuter) {
        // Leave South dock portal & courtyard cross-bridge portals open
        const isPortal = (Math.abs(x) <= 1 && z > 0) || (onInner && (Math.abs(x) <= 1 || Math.abs(z) <= 1));
        if (!isPortal) {
          for (let y = 3; y <= 6; y++) {
            const mat = isRadialCol ? 'quartz_pillar' : onInner ? 'cyan_glass' : 'tinted_glass';
            b.set(x, y, z, mat, { role: isRadialCol ? 'pillar' : 'glass', exteriorWall: onOuter });
          }
        }
      }

      // Upper Crescent Penthouse on North Half (z <= 1, y = 8..11)
      if (z <= 1 && ((d >= 6.3 && d <= 7.2) || (d >= 10.2 && d <= 11.1))) {
        if (!(Math.abs(x) <= 1 && z >= 0)) {
          for (let y = 8; y <= 11; y++) {
            const mat = isRadialCol ? 'white_concrete' : 'cyan_glass';
            b.set(x, y, z, mat, { role: isRadialCol ? 'wall' : 'glass', exteriorWall: true });
          }
        }
      }
    }
  }
  // Close crescent end walls at z = 1 on East & West upper ring arms
  for (let x = 7; x <= 10; x++) {
    for (let y = 8; y <= 11; y++) {
      b.set(x, y, 1, x === 7 || x === 10 ? 'white_concrete' : 'tinted_glass', { exteriorWall: true });
      b.set(-x, y, 1, x === 7 || x === 10 ? 'white_concrete' : 'tinted_glass', { exteriorWall: true });
    }
  }

  // Phase 4: Futuristic floating halo roof canopy over Upper Crescent & solar ring fin
  b.phase(4);
  for (let x = -13; x <= 13; x++) {
    for (let z = -13; z <= 13; z++) {
      const d = Math.hypot(x, z);
      // Full 360 thin architectural halo ring connecting the upper penthouse to south sun pergola!
      if (z <= 2 && d >= 5.8 && d <= 12.0) {
        b.set(x, 12, z, d >= 11.1 || d <= 6.5 ? 'quartz_slab' : 'white_concrete', {
          half: 'bottom',
          role: 'roof',
        });
      } else if (z > 2 && d >= 8.2 && d <= 9.6) {
        // Sleek floating circular halo arch continuing around the South open sun-deck!
        b.set(x, 12, z, 'quartz_slab', { half: 'bottom', role: 'roofTrim' });
      }
    }
  }
  for (const sx of [-9, 9]) {
    for (let y = 8; y <= 11; y++) {
      b.set(sx, y, 4, 'quartz_pillar', { role: 'pillar' });
    }
  }

  // Phase 5: Upper ring glass balustrade, moored luxury speedboat, tropical palms & glowing lagoon ring
  b.phase(5);
  for (let x = -12; x <= 12; x++) {
    for (let z = 1; z <= 12; z++) {
      const d = Math.hypot(x, z);
      if ((d >= 11.0 && d <= 11.9) || (d >= 6.0 && d <= 6.8)) {
        b.setIfEmpty(x, 8, z, 'cyan_glass', { role: 'glass' });
      }
    }
  }
  // Custom Moored Speedboat docked alongside the South Pier (x = 4..6, z = 13..17, y = 1)
  b.fill(4, 1, 14, 6, 1, 17, 'white_concrete');
  b.set(5, 1, 13, 'quartz_stairs', { facing: 'south', half: 'bottom' });
  b.fill(4, 2, 14, 6, 2, 15, 'cyan_glass');
  b.set(5, 1, 15, 'dark_oak_slab', { half: 'bottom' });
  b.set(5, 2, 17, 'sea_lantern');
  // Dock mooring bollards & lanterns
  b.set(-2, 3, 18, 'spruce_fence');
  b.set(-2, 4, 18, 'lantern', { half: 'bottom', role: 'light' });
  b.set(2, 3, 18, 'spruce_fence');
  b.set(2, 4, 18, 'lantern', { half: 'bottom', role: 'light' });

  // Sculpted curved tropical palm trees on island beach quadrants
  for (const [px, pz, leanX] of [[-10, 8, -1], [10, -8, 1]] as [number, number, number][]) {
    for (let i = 1; i <= 5; i++) {
      const tx = px + (i >= 3 ? leanX : 0);
      b.set(tx, 1 + i, pz, 'stripped_oak_log', { axis: 'y' });
    }
    const topX = px + leanX;
    for (const [fx, fz] of [[0, 0], [1, 0], [2, 0], [-1, 0], [-2, 0], [0, 1], [0, 2], [0, -1], [0, -2]]) {
      const drop = Math.abs(fx) + Math.abs(fz) === 2 ? 0 : 1;
      b.set(topX + fx, 6 + drop, pz + fz, 'azalea_leaves', { role: 'foliage' });
    }
  }
  // Central oasis fountain jet
  b.set(0, 2, 0, 'sea_lantern', { role: 'light' });
  b.set(0, 3, 0, 'water');

  // Phase 6: Curved luxury villa zones around Lower Ring & Upper Crescent Penthouse
  b.phase(6);
  // East Ring Dining & Lounge
  b.fill(7, 3, -1, 9, 3, 1, 'carpet_blue');
  b.set(8, 3, 0, 'table');
  b.set(8, 3, -1, 'chair', { facing: 'south' });
  b.set(8, 3, 1, 'chair', { facing: 'north' });
  // West Ring Tech & Enchanting Studio
  b.set(-8, 3, 3, 'enchanting_table');
  b.set(-9, 3, 4, 'bookshelf');
  b.set(-7, 3, 4, 'bookshelf');
  b.set(-9, 3, -4, 'crafting_table');
  b.set(-8, 3, -5, 'furnace', { facing: 'south' });
  b.set(-7, 3, -5, 'chest', { facing: 'south' });
  // North Upper Crescent Master Suite
  b.set(0, 8, -9, 'bed_emerald', { facing: 'north' });
  b.set(1, 8, -9, 'barrel');
  b.fill(-2, 8, -8, 2, 8, -7, 'carpet_cream');
  // South Upper Ring Sun Loungers
  b.set(-3, 8, 8, 'chair', { facing: 'south' });
  b.set(-3, 8, 9, 'carpet_gold');
  b.set(3, 8, 8, 'chair', { facing: 'south' });
  b.set(3, 8, 9, 'carpet_gold');

  return b;
}

// ----------------------------------------------------------------------------
// 8. BRICTORA AUTUMN UNDERPASS SPIRE COTTAGE (bric1_autumn_carriage_cottage)
// Asymmetric L-cluster uniting two distinct calcite & half-timbered cottage
// wings over an arched stone carriageway underpass, burnt-orange roofs & spire.
// ----------------------------------------------------------------------------
function buildAutumnCarriageCottage(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'mossy_cobblestone',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'diorite',
    wallAlt: 'white_terracotta',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'acacia_planks',
    roofStair: 'brick_stairs',
    roofSlab: 'dark_oak_slab',
    roofTrim: 'dark_oak_planks',
    roofTrimStair: 'dark_oak_stairs',
    roofTrimSlab: 'dark_oak_slab',
    floor: 'spruce_planks',
    accent: 'bricks',
    glass: 'amber_glass',
    fence: 'dark_oak_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_gold',
    bed: 'bed_red',
    ground: 'grass_block',
  });

  // Phase 1: Forest lawn, cobblestone carriageway road running N-S & twin wing foundations
  b.phase(1);
  b.groundPad(-15, -13, 14, 13, 0, 'grass_block');
  // Country carriageway road passing straight through x = -2..2 from z = -13..13!
  for (let z = -13; z <= 13; z++) {
    for (let x = -3; x <= 3; x++) {
      const roadMat = Math.abs(x) === 3
        ? 'stone_brick_slab'
        : (x * 5 + z * 7) % 3 === 0
        ? 'gravel'
        : (x + z) % 4 === 0
        ? 'mossy_cobblestone'
        : 'cobblestone';
      b.set(x, 0, z, roadMat, { half: Math.abs(x) === 3 ? 'bottom' : undefined, role: 'path' });
    }
  }
  // West Manor Wing foundation (x = -13..-4, z = -6..6)
  b.fill(-13, 1, -6, -4, 1, 6, 'stone_bricks', { role: 'foundation' });
  // East Artisan Wing foundation (x = 4..12, z = -8..2) — asymmetric L-offset!
  b.fill(4, 1, -8, 12, 1, 2, 'mossy_cobblestone', { role: 'foundation' });
  // Corner Turret circular plinth at (-4, 7)
  b.cylinder(-4, 1, 7, 2.8, 2, 'stone_bricks', false, { role: 'foundation' });

  // Phase 2: Vaulted stone carriageway underpass arch & contiguous 2nd-story bridge floor
  b.phase(2);
  // Ground & second-story floors in West & East wings
  b.fill(-12, 1, -5, -5, 1, 5, 'spruce_planks', { role: 'floor' });
  b.fill(-12, 6, -5, -4, 6, 5, 'spruce_planks', { role: 'floor' });
  b.fill(5, 1, -7, 11, 1, 1, 'spruce_planks', { role: 'floor' });
  b.fill(4, 6, -7, 11, 6, 1, 'spruce_planks', { role: 'floor' });

  // Arched Stone Carriageway Underpass spanning x = -3..3 across z = -4..2 (y = 1..5)!
  for (let z = -4; z <= 2; z++) {
    for (let y = 1; y <= 4; y++) {
      b.set(-3, y, z, y % 2 === 0 ? 'stone_bricks' : 'mossy_cobblestone', { role: 'foundation' });
      b.set(3, y, z, y % 2 === 0 ? 'stone_bricks' : 'mossy_cobblestone', { role: 'foundation' });
    }
    // Vaulted stone arch springers leaving full 5-wide, 4.5-tall horse-and-carriage clearance!
    b.set(-2, 4, z, 'stone_brick_stairs', { facing: 'west', half: 'top', role: 'foundation' });
    b.set(2, 4, z, 'stone_brick_stairs', { facing: 'east', half: 'top', role: 'foundation' });
    b.set(-2, 5, z, 'stone_bricks', { role: 'foundation' });
    b.set(2, 5, z, 'stone_bricks', { role: 'foundation' });
    b.set(-1, 5, z, 'stone_brick_stairs', { facing: 'west', half: 'top', role: 'foundation' });
    b.set(1, 5, z, 'stone_brick_stairs', { facing: 'east', half: 'top', role: 'foundation' });
    b.set(0, 5, z, 'stone_bricks', { role: 'foundation' });
  }
  // Contiguous Over-Road Bridge Hall Floor at y = 6 uniting West & East wings!
  b.fill(-4, 6, -4, 4, 6, 2, 'spruce_planks', { role: 'floor' });
  // Interior stairs in West wing & Turret landings
  for (let s = 0; s < 5; s++) {
    b.set(-11, 2 + s, -3 + s, 'spruce_stairs', { facing: 'south', half: 'bottom', role: 'floor' });
  }
  b.circleFloor(-4, 6, 7, 2.2, 'spruce_planks', { role: 'floor' });
  b.circleFloor(-4, 11, 7, 2.2, 'spruce_planks', { role: 'floor' });

  // Phase 3: Calcite & half-timbered cottage wings, bridge gallery & tall corner turret
  b.phase(3);
  // West Wing lower & jettied upper walls
  b.texturedWallBox(-13, 2, -6, -4, 5, 6, 'stone_bricks', ['mossy_cobblestone', 'cracked_stone_bricks'], 'dark_oak_log', rng);
  b.texturedWallBox(-13, 7, -6, -4, 10, 6, 'diorite', ['white_terracotta'], 'dark_oak_log', rng);
  // East Wing lower & upper half-timbered walls
  b.texturedWallBox(4, 2, -8, 12, 5, 2, 'diorite', ['white_terracotta'], 'dark_oak_log', rng);
  b.texturedWallBox(4, 7, -8, 12, 9, 2, 'diorite', ['white_terracotta'], 'dark_oak_log', rng);
  // Over-Road Bridge Hall Walls (x = -3..3, z = -4..2, y = 7..10)
  for (let x = -3; x <= 3; x++) {
    for (let y = 7; y <= 10; y++) {
      const isTimber = x === -3 || x === 0 || x === 3 || y === 10;
      const mat = isTimber ? 'dark_oak_log' : y === 8 || y === 9 ? 'amber_glass' : 'diorite';
      b.set(x, y, 2, mat, { axis: y === 10 ? 'x' : 'y', role: isTimber ? 'pillar' : mat === 'amber_glass' ? 'glass' : 'wall', exteriorWall: true });
      b.set(x, y, -4, mat, { axis: y === 10 ? 'x' : 'y', role: isTimber ? 'pillar' : mat === 'amber_glass' ? 'glass' : 'wall', exteriorWall: true });
    }
  }
  // Open contiguous upper corridor connecting West Wing <-> Bridge Hall <-> East Wing!
  b.clear(-4, 7, -3, -4, 9, 1);
  b.clear(4, 7, -3, 4, 9, 1);

  // Tall Circular Calcite & Timber Corner Turret at (-4, 7), rising y = 3..15!
  b.cylinder(-4, 3, 7, 2.8, 13, 'diorite', true, { role: 'wall', exteriorWall: true });
  for (const ty of [6, 11, 15]) {
    b.cylinder(-4, ty, 7, 2.9, 1, 'dark_oak_planks', true, { role: 'trim' });
  }
  b.clear(-4, 7, 5, -4, 9, 6); // Interior passage from West upper floor into Turret
  b.set(-4, 9, 9, 'amber_glass', { role: 'glass', exteriorWall: true });
  b.set(-4, 13, 9, 'amber_glass', { role: 'glass', exteriorWall: true });
  b.set(-6, 13, 7, 'amber_glass', { role: 'glass', exteriorWall: true });

  // Ground doorways opening directly onto the sheltered carriageway & front lawns!
  b.doorway(-4, 2, -1, 'east', true, false);
  b.doorway(4, 2, -1, 'west', true, false);
  b.doorway(8, 2, 2, 'south', true, true);
  b.recessedWindow(-10, 3, 6, 2, 2, 'x', 'south', { flowerBlock: 'flower_gold' });
  b.recessedWindow(-10, 8, 6, 2, 2, 'x', 'south', { flowerBlock: 'flower_red' });
  b.recessedWindow(7, 8, 2, 2, 2, 'x', 'south', { flowerBlock: 'flower_gold' });

  // Phase 4: Burnt-orange acacia/terracotta autumn roofs & tall witch-hat turret spire!
  b.phase(4);
  // Helper for rich mottled burnt-orange autumn gable roofs
  const autumnGable = (x1: number, yEave: number, z1: number, x2: number, z2: number, axis: 'x' | 'z') => {
    b.gabledRoof(x1, yEave, z1, x2, z2, axis, 1, true);
    // Enrich roof planes with burnt-orange terracotta, red terracotta & warm copper shingles
    const minX = x1, maxX = x2, minZ = z1, maxZ = z2;
    for (let x = minX; x <= maxX; x++) {
      for (let z = minZ; z <= maxZ; z++) {
        for (let y = yEave; y <= yEave + 7; y++) {
          const cur = b.get(x, y, z);
          if (cur && cur.blockId === 'acacia_planks') {
            const autumnMat = rng.pick(['acacia_planks', 'terracotta', 'red_terracotta', 'copper_warm']);
            b.set(x, y, z, autumnMat, { role: 'roof' });
          } else if (cur && cur.blockId === 'brick_stairs' && rng.chance(0.35)) {
            b.set(x, y, z, 'mud_brick_stairs', { facing: cur.facing, half: cur.half, role: 'roof' });
          }
        }
      }
    }
  };
  autumnGable(-13, 11, -6, -4, 6, 'z');
  autumnGable(-4, 11, -4, 4, 2, 'x');
  autumnGable(4, 10, -8, 12, 2, 'z');

  // Tall Pointed Witch-Hat Conical Spire crowning the Corner Turret (y = 16..25)!
  for (let dy = 0; dy <= 9; dy++) {
    const r = 3.6 * Math.pow(1 - dy / 9.6, 1.15);
    if (r < 0.65) {
      b.set(-4, 16 + dy, 7, 'dark_oak_fence', { role: 'fence' });
      b.set(-4, 17 + dy, 7, 'iron_bars', { tip: 'Wrought-iron spire weathervane finial' });
      break;
    }
    const spireMat = dy === 0
      ? 'dark_oak_planks'
      : dy % 3 === 0
      ? 'red_terracotta'
      : dy % 2 === 0
      ? 'acacia_planks'
      : 'terracotta';
    b.cylinder(-4, 16 + dy, 7, r, 1, spireMat, dy < 7, { role: dy === 0 ? 'roofTrim' : 'roof' });
  }

  // Phase 5: Underpass lanterns, smoking chimney, autumn harvest haystacks & golden trees
  b.phase(5);
  // Hanging carriageway lanterns illuminating the arched stone underpass
  b.set(0, 4, 1, 'lantern', { half: 'top', role: 'light' });
  b.set(0, 4, -3, 'lantern', { half: 'top', role: 'light' });
  // Tall brick chimney on West Wing
  for (let y = 2; y <= 18; y++) {
    b.set(-13, y, -2, 'bricks', { role: 'accent' });
  }
  b.set(-13, 19, -2, 'campfire');
  // Autumn birch & oak trees + roadside harvest hay bales
  b.tree(10, 0, 8, 6, 'azalea_leaves', 'oak');
  b.tree(-11, 0, 10, 5, 'oak_leaves', 'oak');
  b.set(5, 1, 5, 'hay_block');
  b.set(6, 1, 5, 'hay_block');
  b.set(5, 2, 5, 'hay_block');
  b.set(6, 1, 6, 'flower_gold');
  b.lanternPost(-4, 0, 11, 3);
  b.lanternPost(4, 0, 9, 3);

  // Phase 6: Furnished West manor, Over-Road Bridge Library, East Bakery/Smithy & Turret
  b.phase(6);
  // West Manor ground parlor & upstairs bedroom
  b.furnishRoom(-11, 1, -4, -6, 4, rng, { bed: false });
  b.furnishRoom(-11, 6, -4, -6, 4, rng, { kitchen: false });
  // Over-Road Bridge Gallery Library & Enchanting Table!
  b.fill(-2, 7, -2, 2, 7, 0, 'carpet_red');
  b.set(0, 7, -1, 'enchanting_table');
  b.set(-2, 7, -3, 'bookshelf');
  b.set(2, 7, -3, 'bookshelf');
  b.set(0, 10, -1, 'lantern', { half: 'top', role: 'light' });
  // East Artisan Wing Bakery & Forge
  b.set(10, 2, -6, 'blast_furnace', { facing: 'west' });
  b.set(10, 2, -5, 'furnace', { facing: 'west' });
  b.set(10, 2, -4, 'crafting_table');
  b.set(10, 2, -2, 'cauldron');
  b.set(6, 2, -6, 'barrel');
  b.set(7, 2, -6, 'chest', { facing: 'south' });
  b.furnishRoom(6, 6, -6, 10, 0, rng, { kitchen: false, library: false });
  // Turret lookout chest
  b.set(-4, 12, 7, 'chest', { facing: 'south' });
  b.set(-4, 14, 7, 'lantern', { half: 'top', role: 'light' });

  return b;
}

// ----------------------------------------------------------------------------
// 9. BRICTORA ROMAN SUNKEN-BASIN CITADEL (bric1_roman_colonnade_citadel)
// Classical square-terraced sandstone & smooth-quartz colonnaded courtyard
// fortress enclosing a sunken stepped turquoise water basin & aqueduct arches.
// ----------------------------------------------------------------------------
function buildRomanColonnadeCitadel(meta: BlueprintMeta): VoxelBuilder {
  const b = new VoxelBuilder({
    foundation: 'cut_sandstone',
    foundationStair: 'sandstone_stairs',
    foundationSlab: 'sandstone_slab',
    wall: 'sandstone',
    wallAlt: 'diorite',
    trim: 'quartz_block',
    trimSlab: 'quartz_slab',
    pillar: 'quartz_pillar',
    roof: 'red_terracotta',
    roofStair: 'brick_stairs',
    roofSlab: 'sandstone_slab',
    roofTrim: 'cut_sandstone',
    roofTrimStair: 'sandstone_stairs',
    roofTrimSlab: 'sandstone_slab',
    floor: 'quartz_block',
    accent: 'gold_block',
    glass: 'amber_glass',
    fence: 'stone_wall',
    path: 'cut_sandstone',
    foliage: 'spruce_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  });

  // Phase 1: Classical square-terraced podium & sunken stepped turquoise thermal basin!
  b.phase(1);
  b.groundPad(-17, -17, 17, 17, 0, 'grass_block');
  // Outer citadel masonry podium (x = -15..15, z = -15..14, y = 1..2)
  b.fill(-15, 1, -15, 15, 2, 14, 'cut_sandstone', { role: 'foundation' });

  // Sunken Stepped Turquoise Water Basin in center courtyard (x = -7..7, z = -6..6)
  b.clear(-7, 1, -6, 7, 2, 6);
  for (let x = -7; x <= 7; x++) {
    for (let z = -6; z <= 6; z++) {
      const cheb = Math.max(Math.abs(x), Math.abs(z) + 1);
      if (cheb === 7) {
        // Outer stepped stone rim descending from y = 2
        b.set(x, 1, z, 'quartz_block', { role: 'trim' });
        const face: BlockFacing = x === -7 ? 'west' : x === 7 ? 'east' : z === -6 ? 'north' : 'south';
        b.set(x, 2, z, 'sandstone_stairs', { facing: face, half: 'bottom', role: 'foundation' });
      } else {
        // Turquoise prismarine & sea-lantern basin floor filled with crystal water
        const bedMat = (Math.abs(x) <= 2 && Math.abs(z) <= 2 && (x + z) % 2 === 0)
          ? 'sea_lantern'
          : (x + z) % 2 === 0
          ? 'prismarine_bricks'
          : 'quartz_block';
        b.set(x, -1, z, bedMat);
        b.set(x, 0, z, 'water');
        b.set(x, 1, z, 'water');
      }
    }
  }

  // Phase 2: Checkerboard peristyle colonnade decks, upper stoa terraces & grand South stairs
  b.phase(2);
  for (let x = -14; x <= 14; x++) {
    for (let z = -14; z <= 13; z++) {
      if (x >= -7 && x <= 7 && z >= -6 && z <= 6) continue;
      const tile = (x + z) % 2 === 0 ? 'quartz_block' : 'cut_sandstone';
      b.set(x, 2, z, tile, { role: 'floor' });
    }
  }
  // Upper floor deck in North Praetorium Hall & East/West Stoas (y = 8)
  b.fill(-14, 8, -14, 14, 8, -8, 'quartz_block', { role: 'floor' });
  b.fill(-14, 8, -7, -9, 8, 8, 'sandstone', { role: 'floor' });
  b.fill(9, 8, -7, 14, 8, 8, 'sandstone', { role: 'floor' });
  // Monumental South Entrance Stairway climbing from meadow (y = 0) to peristyle court (y = 2)
  for (let x = -3; x <= 3; x++) {
    b.set(x, 1, 16, 'sandstone_stairs', { facing: 'north', half: 'bottom', role: 'foundation' });
    b.set(x, 2, 15, 'sandstone_stairs', { facing: 'north', half: 'bottom', role: 'foundation' });
  }

  // Phase 3: Peristyle Smooth-Quartz Colonnades, Praetorium Hall, Corner Bastions & Aqueduct Arches!
  b.phase(3);
  // 4-Sided Classical Quartz-Pillar Peristyle Colonnade framing the sunken basin (y = 3..7)
  const colX = [-8, -5, -2, 2, 5, 8];
  const colZ = [-7, -4, -1, 2, 5, 7];
  for (const cx of colX) {
    for (const cz of [-7, 7]) {
      for (let y = 3; y <= 6; y++) b.set(cx, y, cz, 'quartz_pillar', { axis: 'y', role: 'pillar' });
      b.set(cx, 7, cz, 'quartz_stairs', { facing: cz < 0 ? 'south' : 'north', half: 'top', role: 'trim' });
    }
  }
  for (const cz of colZ) {
    for (const cx of [-8, 8]) {
      for (let y = 3; y <= 6; y++) b.set(cx, y, cz, 'quartz_pillar', { axis: 'y', role: 'pillar' });
      b.set(cx, 7, cz, 'quartz_stairs', { facing: cx < 0 ? 'east' : 'west', half: 'top', role: 'trim' });
    }
  }
  // Classical sandstone & quartz entablature architrave beam above colonnade at y = 7..8
  b.hollowBox(-8, 7, -7, 8, 7, 7, 'quartz_block', { role: 'trim' });
  b.hollowBox(-8, 8, -7, 8, 8, 7, 'cut_sandstone', { role: 'trim' });

  // Outer Citadel Perimeter Walls & South Triumphal Entry Gateway
  b.hollowBox(-15, 3, -15, 15, 7, 14, 'sandstone', { role: 'wall', exteriorWall: true });
  b.clear(-2, 3, 14, 2, 6, 14); // Grand open South triumphal portal
  b.set(-2, 6, 14, 'sandstone_stairs', { facing: 'west', half: 'top', role: 'trim' });
  b.set(2, 6, 14, 'sandstone_stairs', { facing: 'east', half: 'top', role: 'trim' });

  // North Imperial Praetorium Upper Temple Cella (x = -9..9, z = -14..-8, y = 9..13)
  b.hollowBox(-9, 9, -14, 9, 13, -8, 'diorite', { role: 'wallAlt', exteriorWall: true });
  for (const px of [-9, -6, -3, 0, 3, 6, 9]) {
    for (let y = 9; y <= 13; y++) {
      b.set(px, y, -8, 'quartz_pillar', { axis: 'y', role: 'pillar', exteriorWall: true });
    }
  }
  for (const wx of [-7, -4, 4, 7]) {
    b.set(wx, 10, -14, 'amber_glass', { role: 'glass', exteriorWall: true });
    b.set(wx, 11, -14, 'amber_glass', { role: 'glass', exteriorWall: true });
  }
  b.doorway(0, 9, -8, 'south', true, false);

  // 4 Classical Corner Bastion Towers (y = 3..12)
  for (const [tx1, tz1, tx2, tz2] of [
    [-15, -15, -11, -11], [11, -15, 15, -11],
    [-15, 10, -11, 14], [11, 10, 15, 14],
  ]) {
    b.hollowBox(tx1, 3, tz1, tx2, 12, tz2, 'cut_sandstone', { role: 'wall', exteriorWall: true });
    b.pillars(tx1, 3, tz1, tx2, 12, tz2, 'quartz_pillar', { role: 'pillar' });
  }

  // Elevated Roman Aqueduct Arches arriving from West (-17..-8 along z = 0, y = 9..12) & pouring into basin!
  for (let x = -17; x <= -8; x++) {
    const isPier = (x + 17) % 3 === 0;
    if (isPier) {
      for (let y = 8; y <= 11; y++) {
        b.set(x, y, -1, 'cut_sandstone', { role: 'foundation' });
        b.set(x, y, 1, 'cut_sandstone', { role: 'foundation' });
      }
    } else {
      b.set(x, 11, -1, 'sandstone_stairs', { facing: (x + 17) % 3 === 1 ? 'west' : 'east', half: 'top', role: 'foundation' });
      b.set(x, 11, 1, 'sandstone_stairs', { facing: (x + 17) % 3 === 1 ? 'west' : 'east', half: 'top', role: 'foundation' });
    }
    // Stone water trough channel at y = 12
    b.set(x, 11, 0, 'cut_sandstone', { role: 'foundation' });
    b.set(x, 12, -1, 'sandstone_slab', { half: 'bottom', role: 'trim' });
    b.set(x, 12, 1, 'sandstone_slab', { half: 'bottom', role: 'trim' });
    b.set(x, 12, 0, 'water');
  }
  // Cascading aqueduct waterfall plunging straight into the sunken turquoise basin!
  for (let y = 2; y <= 12; y++) {
    b.set(-7, y, 0, 'water');
  }

  // Phase 4: Classical terracotta temple pediment, stoa roofs & bastion pyramid caps
  b.phase(4);
  // North Praetorium triangular classical pediment & terracotta gable roof
  b.gabledRoof(-9, 14, -14, 9, -8, 'z', 1, false);
  // Gold solar emblem inside front classical pediment tympanum
  b.set(0, 15, -8, 'gold_block', { role: 'accent' });
  b.set(-1, 15, -8, 'quartz_block', { role: 'trim' });
  b.set(1, 15, -8, 'quartz_block', { role: 'trim' });
  // East & West Stoa Gallery Terracotta Roofs
  b.hipRoof(-15, 9, -10, -10, 9, 0);
  b.hipRoof(10, 9, -10, 15, 9, 0);
  // 4 Corner Bastion Pyramid Roofs
  b.hipRoof(-15, 13, -15, -11, -11, 1);
  b.hipRoof(11, 13, -15, 15, -11, 1);
  b.hipRoof(-15, 13, 10, -11, 14, 1);
  b.hipRoof(11, 13, 10, 15, 14, 1);

  // Phase 5: Central basin obelisk fountain, legion banners, bronze braziers & cypress trees
  b.phase(5);
  // Central Golden Obelisk Fountain rising from the sunken turquoise basin
  b.fill(-1, 0, -1, 1, 1, 1, 'quartz_block', { role: 'trim' });
  for (let y = 2; y <= 5; y++) b.set(0, y, 0, 'quartz_pillar', { axis: 'y', role: 'pillar' });
  b.set(0, 6, 0, 'gold_block', { role: 'accent' });
  b.set(0, 7, 0, 'water');
  // Roman Legion Crimson & Gold Banners + Flaming Bronze Braziers
  for (const bx of [-5, 5]) {
    b.set(bx, 6, -7, 'banner_red');
    b.set(bx, 6, 7, 'banner_gold');
    b.set(bx, 3, 15, 'cut_sandstone');
    b.set(bx, 4, 15, 'campfire');
  }
  // Slender Mediterranean Cypress Trees flanking South Forecourt
  for (const cx of [-11, 11]) {
    b.set(cx, 1, 16, 'oak_log', { axis: 'y' });
    b.set(cx, 2, 16, 'oak_log', { axis: 'y' });
    for (let y = 3; y <= 8; y++) {
      b.set(cx, y, 16, 'spruce_leaves', { role: 'foliage' });
      if (y >= 4 && y <= 6) {
        b.set(cx - 1, y, 16, 'spruce_leaves', { role: 'foliage' });
        b.set(cx + 1, y, 16, 'spruce_leaves', { role: 'foliage' });
      }
    }
  }

  // Phase 6: Imperial Praetorium Senate Hall, Stoa Scroll Library & Armory
  b.phase(6);
  // Upper Praetorium Throne & Senate Hall
  for (let z = -13; z <= -9; z++) b.set(0, 9, z, 'carpet_red');
  b.fill(-2, 9, -13, 2, 9, -12, 'carpet_gold');
  b.set(0, 9, -13, 'gold_block');
  b.set(0, 10, -13, 'chair', { facing: 'south' });
  b.set(-4, 9, -11, 'table');
  b.set(4, 9, -11, 'table');
  b.set(0, 13, -11, 'lantern', { half: 'top', role: 'light' });
  // Lower North Scroll Library & Enchanting Sanctum
  for (let x = -5; x <= 5; x += 2) {
    b.set(x, 3, -13, 'bookshelf');
    b.set(x, 4, -13, 'bookshelf');
  }
  b.set(0, 3, -11, 'enchanting_table');
  // East & West Lower Stoa Armory, Forge & Quarters
  b.set(13, 3, -3, 'anvil');
  b.set(13, 3, -1, 'blast_furnace', { facing: 'west' });
  b.set(13, 3, 1, 'chest', { facing: 'west' });
  b.set(13, 3, 3, 'barrel');
  b.set(-13, 3, -2, 'bed_red', { facing: 'north' });
  b.set(-13, 3, 2, 'bed_red', { facing: 'north' });
  b.set(-11, 6, 0, 'lantern', { half: 'top', role: 'light' });
  b.set(11, 6, 0, 'lantern', { half: 'top', role: 'light' });

  return b;
}

// ----------------------------------------------------------------------------
// 10. GREEN DRAGON RIVERBANK HILL TAVERN (bric1_hobbiton_hill_tavern)
// Sprawling turf-roofed hillside inn with 3 round timber bays, riverside
// stone patio, arched footbridge, barrel cellar, and twin smoking brick chimneys.
// ----------------------------------------------------------------------------
function buildHobbitonHillTavern(meta: BlueprintMeta): VoxelBuilder {
  const b = new VoxelBuilder({
    foundation: 'mossy_cobblestone',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'diorite',
    wallAlt: 'white_terracotta',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'grass_block',
    roofStair: 'dark_oak_stairs',
    roofSlab: 'dark_oak_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    accent: 'bricks',
    glass: 'amber_glass',
    fence: 'oak_fence',
    path: 'cobblestone',
    foliage: 'oak_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_emerald',
    bed: 'bed_emerald',
    ground: 'grass_block',
  });

  // Phase 1: Winding Shire river along South edge, stone embankment patio & hillside earth bank
  b.phase(1);
  for (let x = -17; x <= 17; x++) {
    for (let z = -13; z <= 15; z++) {
      const riverNorth = 9 + Math.round(Math.sin(x * 0.22) * 1.2);
      if (z >= riverNorth && z <= riverNorth + 4) {
        b.set(x, -1, z, (x + z) % 3 === 0 ? 'gravel' : 'sand');
        b.set(x, 0, z, 'water');
      } else {
        b.set(x, 0, z, 'grass_block');
      }
    }
  }
  // Riverside Stone Beer-Garden Patio Quay (x = -14..13, z = 3..8, y = 1)
  for (let x = -14; x <= 13; x++) {
    const quaySouth = 8 + Math.round(Math.sin(x * 0.22) * 1.0);
    for (let z = 2; z <= quaySouth; z++) {
      const mat = z === quaySouth
        ? 'mossy_cobblestone'
        : (x * 3 + z * 5) % 4 === 0
        ? 'andesite'
        : (x + z) % 3 === 0
        ? 'stone_bricks'
        : 'cobblestone';
      b.set(x, 1, z, mat, { role: z === quaySouth ? 'foundation' : 'path' });
    }
  }
  // Hillside earth retaining bank wrapping the rear & flanks of the 3-bay tavern
  for (let x = -16; x <= 15; x++) {
    for (let z = -12; z <= 2; z++) {
      const inHall = x >= -14 && x <= 13 && z >= -9 && z <= 1;
      if (!inHall) {
        const h = Math.max(1, Math.min(5, Math.round(5 - Math.abs(x) * 0.12 - (z + 5) * 0.2)));
        for (let y = 1; y <= h; y++) {
          b.set(x, y, z, y === h ? 'grass_block' : 'dirt', { role: 'foundation' });
        }
      }
    }
  }

  // Phase 2: Sprawling tavern common-room timber floor, sunken East barrel cellar & river footbridge
  b.phase(2);
  b.fill(-14, 1, -9, 5, 1, 1, 'spruce_planks', { role: 'floor' });
  // Sunken Ale-Barrel Cellar in East Wing (y = 0 floor, stepped down via oak stairs!)
  b.fill(6, 0, -9, 13, 0, 1, 'stone_bricks', { role: 'floor' });
  b.set(6, 1, -3, 'spruce_stairs', { facing: 'west', half: 'bottom', role: 'floor' });
  // Small Arched Cobblestone Footbridge crossing the Shire river at x = -2..2, z = 8..15!
  for (let z = 8; z <= 15; z++) {
    const lift = z >= 10 && z <= 13 ? 2 : 1;
    for (let x = -1; x <= 1; x++) {
      b.set(x, lift, z, 'cobble_slab', { half: 'bottom', role: 'path' });
    }
    b.set(-2, lift, z, 'mossy_cobblestone', { role: 'foundation' });
    b.set(2, lift, z, 'mossy_cobblestone', { role: 'foundation' });
  }

  // Phase 3: Three Contiguous Round Timber Bays along the Riverbank Facade!
  b.phase(3);
  b.hollowBox(-14, 2, -9, 13, 5, 1, 'spruce_planks', { role: 'wall' });

  // Helper to sculpt each curved protruding Hobbiton round bay along the South facade
  const buildRoundBay = (cx: number, halfW: number, zFront: number, isDoorBay: boolean) => {
    for (let dx = -halfW; dx <= halfW; dx++) {
      const x = cx + dx;
      const bz = Math.abs(dx) <= halfW - 2 ? zFront : zFront - 1;
      for (let y = 2; y <= 5; y++) {
        const isPost = Math.abs(dx) === halfW || Math.abs(dx) === halfW - 2;
        const mat = isPost ? 'dark_oak_log' : y === 2 ? 'stone_bricks' : (x + y) % 2 === 0 ? 'diorite' : 'white_terracotta';
        b.set(x, y, bz, mat, {
          axis: 'y',
          role: isPost ? 'pillar' : y === 2 ? 'foundation' : 'wall',
          exteriorWall: true,
        });
      }
      // Clear inner wall behind bay bow
      if (Math.abs(dx) < halfW) b.clear(x, 2, 1, x, 5, bz - 1);
    }

    if (isDoorBay) {
      // Grand Circular Green-Dragon Tavern Portal
      b.set(cx - 1, 5, zFront, 'dark_oak_stairs', { facing: 'west', half: 'top', role: 'trim' });
      b.set(cx + 1, 5, zFront, 'dark_oak_stairs', { facing: 'east', half: 'top', role: 'trim' });
      b.set(cx, 5, zFront, 'dark_oak_slab', { half: 'top', role: 'trim' });
      b.doorway(cx, 2, zFront, 'south', true, false);
    } else {
      // Large Round Mullioned Amber-Glass Tavern Bay Window
      for (let wx = cx - 1; wx <= cx + 1; wx++) {
        for (let wy = 3; wy <= 4; wy++) {
          b.set(wx, wy, zFront, 'amber_glass', { role: 'glass', exteriorWall: true });
        }
      }
      b.set(cx - 1, 5, zFront, 'spruce_stairs', { facing: 'west', half: 'top', role: 'trim' });
      b.set(cx + 1, 5, zFront, 'spruce_stairs', { facing: 'east', half: 'top', role: 'trim' });
      b.set(cx, 2, zFront + 1, 'trapdoor', { half: 'top' });
    }
  };

  // Bay 1: West Ale-Hall Round Bay (cx = -9)
  buildRoundBay(-9, 4, 2, false);
  // Bay 2: Center Green-Dragon Entrance Bay (cx = 0, bows slightly farther forward to z = 3!)
  buildRoundBay(0, 4, 3, true);
  // Bay 3: East Barrel-Cellar & Kitchen Bay (cx = 9)
  buildRoundBay(9, 4, 2, false);

  // Heavy exposed interior dark-oak roof rafters & cellar archway
  for (const rx of [-5, 5]) {
    for (let z = -8; z <= 1; z++) {
      b.set(rx, 5, z, 'dark_oak_log', { axis: 'z', role: 'pillar' });
    }
  }

  // Phase 4: Sprawling undulating turf-roofed hillside mound with timber fascia eaves!
  b.phase(4);
  for (let x = -16; x <= 15; x++) {
    for (let z = -12; z <= 3; z++) {
      // Organic 3-lobed turf contour following the 3 round tavern bays
      const lobe = Math.cos((x / 9) * Math.PI) * 0.8;
      const nx = x / 16.0;
      const nz = (z + 4.5 - lobe * 0.5) / 8.2;
      const dSq = nx * nx + nz * nz;
      if (dSq <= 1.06) {
        const topY = 6 + Math.round((1 - dSq) * 5.0 + Math.max(0, lobe));
        const minY = x >= -14 && x <= 13 && z >= -9 && z <= 2 ? 6 : 4;
        for (let y = minY; y <= topY; y++) {
          const mat = y === topY
            ? (x * 7 + z * 3) % 4 === 0 ? 'moss_block' : 'grass_block'
            : 'dirt';
          b.set(x, y, z, mat, { role: y === topY ? 'roof' : 'foundation' });
        }
      }
    }
  }
  // Rustic dark-oak & spruce fascia eave overhanging all 3 round front bays
  for (let x = -13; x <= 13; x++) {
    const ez = Math.abs(x) <= 2 ? 4 : 3;
    b.set(x, 6, ez, 'dark_oak_slab', { half: 'bottom', role: 'roofTrim' });
  }

  // Phase 5: Twin smoking brick chimneys, riverside beer-garden tables, string lanterns & ancient oak
  b.phase(5);
  // Twin tall smoking red-brick chimneys!
  for (const [cx, cz] of [[-8, -5], [6, -6]]) {
    for (let y = 6; y <= 15; y++) {
      b.set(cx, y, cz, (y + cx) % 3 === 0 ? 'granite' : 'bricks', { role: 'accent' });
      b.set(cx + 1, y, cz, 'bricks', { role: 'accent' });
    }
    b.set(cx, 16, cz, 'campfire');
  }
  // Outdoor Riverside Beer-Garden Patio: picnic tables, stacked kegs & string-lantern posts!
  for (const tx of [-9, 8]) {
    b.set(tx, 2, 5, 'table');
    b.set(tx - 1, 2, 5, 'chair', { facing: 'east' });
    b.set(tx + 1, 2, 5, 'chair', { facing: 'west' });
  }
  b.set(4, 2, 3, 'barrel');
  b.set(5, 2, 3, 'barrel');
  b.set(4, 3, 3, 'barrel');
  for (const lx of [-13, -4, 4, 12]) {
    b.lanternPost(lx, 1, 7, 3);
  }
  // Overhead festive lantern chain strung across the patio entrance
  for (let x = -3; x <= 3; x++) {
    b.set(x, 5, 7, 'chain');
  }
  b.set(0, 4, 7, 'lantern', { half: 'top', role: 'light' });
  // Ancient spreading Shire oak crowning the West hillside & river lily pads
  b.tree(-13, 9, -6, 5, 'oak_leaves', 'oak');
  b.set(-6, 1, 10, 'lily_pad');
  b.set(5, 1, 11, 'lily_pad');
  b.set(11, 1, 9, 'sugar_cane');
  b.set(11, 2, 9, 'sugar_cane');

  // Phase 6: Bustling Green Dragon bar counter, roaring fireplace, common tables & sunken barrel cellar!
  b.phase(6);
  // Long Timber Bar Counter & Ale Taps along rear wall (x = -4..3, z = -5)
  for (let x = -4; x <= 3; x++) {
    b.set(x, 2, -5, 'dark_oak_planks');
    b.set(x, 3, -5, 'dark_oak_slab', { half: 'bottom' });
  }
  b.set(-2, 2, -7, 'cauldron');
  b.set(0, 2, -7, 'barrel');
  b.set(2, 2, -7, 'furnace', { facing: 'south' });
  b.set(3, 2, -7, 'crafting_table');
  // Roaring West Ale-Hall Brick Hearth & Round Tavern Tables
  b.fill(-13, 2, -6, -11, 4, -4, 'bricks');
  b.set(-11, 2, -5, 'campfire');
  for (const [tx, tz] of [[-9, -1], [-6, -2], [-1, -1]]) {
    b.set(tx, 2, tz, 'table');
    b.set(tx - 1, 2, tz, 'chair', { facing: 'east' });
    b.set(tx + 1, 2, tz, 'chair', { facing: 'west' });
  }
  b.fill(-2, 2, 0, 2, 2, 1, 'carpet_emerald');
  // Sunken East Barrel Cellar & Innkeeper Nook (y = 1 on y = 0 stone floor)
  for (let z = -8; z <= -4; z += 2) {
    b.set(12, 1, z, 'barrel');
    b.set(12, 2, z, 'barrel');
    b.set(8, 1, z, 'barrel');
  }
  b.set(11, 1, 0, 'chest', { facing: 'north' });
  b.set(9, 1, 0, 'bed_emerald', { facing: 'north' });
  b.set(7, 1, -8, 'bookshelf');
  for (const lx of [-9, 0, 9]) {
    b.set(lx, 5, -3, 'lantern', { half: 'top', role: 'light' });
  }

  return b;
}

// ----------------------------------------------------------------------------
// 11. FESTIVE SNOW-DRAPED HEARTH CHALET (bric1_alpine_christmas_chalet)
// Steep snow-layered spruce & red-brick alpine lodge with glowing wreath gable
// windows, outdoor garland lantern porch, holiday tree, and festive hearth hall.
// ----------------------------------------------------------------------------
function buildAlpineChristmasChalet(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'bricks',
    foundationStair: 'brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'spruce_planks',
    wallAlt: 'diorite',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'spruce_log',
    roof: 'dark_oak_planks',
    roofStair: 'dark_oak_stairs',
    roofSlab: 'dark_oak_slab',
    roofTrim: 'snow_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'spruce_planks',
    accent: 'bricks',
    glass: 'amber_glass',
    fence: 'spruce_fence',
    path: 'cobbled_deepslate',
    foliage: 'spruce_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'snow_block',
  });

  // Phase 1: Deep snow-blanketed alpine lot, warm red-brick & deepslate foundation plinth
  b.phase(1);
  b.groundPad(-14, -12, 14, 14, 0, 'snow_block');
  // Textured red-brick & granite masonry plinth (x = -9..9, z = -8..6, y = 1..2)
  for (let x = -9; x <= 9; x++) {
    for (let z = -8; z <= 6; z++) {
      for (let y = 1; y <= 2; y++) {
        const mat = (x + y + z) % 4 === 0 ? 'granite' : (x * 3 + z) % 5 === 0 ? 'cobbled_deepslate' : 'bricks';
        b.set(x, y, z, mat, { role: 'foundation' });
      }
    }
  }
  // Shoveled stone walk through the snow to front porch steps
  for (let z = 10; z <= 14; z++) {
    b.fill(-1, 0, z, 1, 0, z, 'cobbled_deepslate', { role: 'path' });
  }

  // Phase 2: Main spruce chalet floor, wrap-around festive porch deck & upper loft gallery
  b.phase(2);
  b.fill(-8, 2, -7, 8, 2, 5, 'spruce_planks', { role: 'floor' });
  // Front & West wrap-around porch deck (y = 2)
  b.fill(-9, 2, 6, 9, 2, 9, 'stripped_spruce_log', { axis: 'x', role: 'floor' });
  for (const px of [-9, -3, 3, 9]) {
    b.set(px, 1, 9, 'cobbled_deepslate', { role: 'foundation' });
  }
  for (let x = -1; x <= 1; x++) {
    b.set(x, 1, 10, 'brick_stairs', { facing: 'north', half: 'bottom', role: 'foundation' });
    b.set(x, 2, 9, 'brick_stairs', { facing: 'north', half: 'bottom', role: 'foundation' });
  }
  // Second-story loft gallery overlooking the double-height festive hearth hall (y = 7, rear half)
  b.fill(-8, 7, -7, 8, 7, -1, 'spruce_planks', { role: 'floor' });
  for (let s = 0; s < 5; s++) {
    b.set(-7, 3 + s, 3 - s, 'spruce_stairs', { facing: 'north', half: 'bottom', role: 'floor' });
  }

  // Phase 3: Spruce log chalet walls, red-brick hearth core & Glowing Wreath Gable Windows!
  b.phase(3);
  b.texturedWallBox(-9, 3, -8, 9, 6, 6, 'spruce_planks', ['stripped_spruce_log'], 'spruce_log', rng);
  // Gable triangle walls on Front (z = 6) & Rear (z = -8) rising to y = 14
  for (let dy = 0; dy <= 7; dy++) {
    const span = Math.max(0, 8 - dy);
    for (let x = -span; x <= span; x++) {
      for (const gz of [-8, 6]) {
        const isFrame = Math.abs(x) === span || x === 0;
        b.set(x, 7 + dy, gz, isFrame ? 'spruce_log' : 'diorite', {
          axis: 'y',
          role: isFrame ? 'pillar' : 'wallAlt',
          exteriorWall: true,
        });
      }
    }
  }
  // Signature Glowing Evergreen Wreath Gable Window on Front Facade (x = -2..2, y = 8..12, z = 6..7)!
  for (let wx = -1; wx <= 1; wx++) {
    for (let wy = 9; wy <= 11; wy++) {
      b.set(wx, wy, 6, wx === 0 && wy === 10 ? 'glowstone' : 'amber_glass', {
        role: wx === 0 && wy === 10 ? 'light' : 'glass',
        exteriorWall: true,
      });
    }
  }
  // Sculpted circular green spruce-leaf wreath ring projecting at z = 7 with glowing berry accents!
  const wreathCoords: [number, number][] = [
    [-2, 9], [-2, 10], [-2, 11], [2, 9], [2, 10], [2, 11],
    [-1, 8], [0, 8], [1, 8], [-1, 12], [0, 12], [1, 12],
  ];
  for (const [wx, wy] of wreathCoords) {
    const isBerry = (wx === 0 && wy === 12) || (Math.abs(wx) === 2 && wy === 10);
    b.set(wx, wy, 7, isBerry ? 'redstone_lamp' : 'spruce_leaves', {
      role: isBerry ? 'light' : 'foliage',
      tip: 'Festive glowing gable wreath ring',
    });
  }
  b.set(0, 7, 7, 'banner_red', { tip: 'Festive red wreath ribbon bow' });

  // Warm ground-floor amber windows & double spruce entry
  b.doorway(0, 3, 6, 'south', false, false);
  b.recessedWindow(-6, 4, 6, 3, 2, 'x', 'south', { glassBlock: 'amber_glass', flowerBlock: 'flower_red' });
  b.recessedWindow(4, 4, 6, 3, 2, 'x', 'south', { glassBlock: 'amber_glass', flowerBlock: 'flower_red' });
  b.recessedWindow(-9, 4, -3, 3, 2, 'z', 'west', { glassBlock: 'amber_glass', withPlanter: false });

  // Phase 4: Steep Snow-Draped Alpine Roof & Porch Canopy layered with sculpted snowdrifts!
  b.phase(4);
  for (let step = 0; step <= 9; step++) {
    const xL = -10 + step;
    const xR = 10 - step;
    const y = 6 + step;
    for (let z = -9; z <= 7; z++) {
      const isEdge = z === -9 || z === 7;
      if (xL === xR) {
        b.set(0, y, z, 'snow_block', { role: 'roofTrim' });
        b.set(0, y + 1, z, 'quartz_slab', { half: 'bottom', role: 'roofTrim' });
      } else {
        b.set(xL, y, z, isEdge ? 'dark_oak_stairs' : 'dark_oak_planks', {
          facing: isEdge ? 'east' : undefined,
          half: isEdge ? 'bottom' : undefined,
          role: 'roof',
        });
        b.set(xR, y, z, isEdge ? 'dark_oak_stairs' : 'dark_oak_planks', {
          facing: isEdge ? 'west' : undefined,
          half: isEdge ? 'bottom' : undefined,
          role: 'roof',
        });
        // Heavy sculpted snow-drift blanket draped across the roof slopes!
        if (!isEdge && (z + step) % 4 !== 0) {
          b.set(xL, y + 1, z, step % 2 === 0 ? 'snow_block' : 'quartz_slab', {
            half: step % 2 === 0 ? undefined : 'bottom',
            role: 'roofTrim',
          });
          b.set(xR, y + 1, z, step % 2 === 0 ? 'snow_block' : 'quartz_slab', {
            half: step % 2 === 0 ? undefined : 'bottom',
            role: 'roofTrim',
          });
        }
      }
    }
  }
  // Snow-draped front porch awning roof at y = 6
  b.fill(-9, 6, 7, 9, 6, 9, 'dark_oak_slab', { half: 'bottom', role: 'roof' });
  b.fill(-9, 6, 8, 9, 6, 9, 'quartz_slab', { half: 'top', role: 'roofTrim' });

  // Phase 5: Garland lantern porch, tall red-brick chimney & Decorated Outdoor Holiday Tree!
  b.phase(5);
  // Porch posts, railings, evergreen garland swags, festive banners & hanging lanterns
  for (const px of [-9, -3, 3, 9]) {
    for (let y = 3; y <= 5; y++) b.set(px, y, 9, 'spruce_log', { axis: 'y', role: 'pillar' });
    b.set(px, 5, 10, 'banner_red');
  }
  for (let x = -9; x <= 9; x++) {
    if (Math.abs(x) > 1 && Math.abs(x) !== 3 && Math.abs(x) !== 9) {
      b.set(x, 3, 9, 'spruce_fence', { role: 'fence' });
    }
    // Evergreen garland draped under porch eave!
    if (x % 3 === 0) {
      b.set(x, 5, 9, 'lantern', { half: 'top', role: 'light' });
    } else {
      b.setIfEmpty(x, 5, 9, 'spruce_leaves', { role: 'foliage', tip: 'Porch evergreen holiday garland' });
    }
  }
  // Massive Red-Brick Hearth Chimney on East Flank (x = 9..10, z = -3..-1, y = 3..17)
  b.fill(9, 3, -3, 10, 17, -1, 'bricks', { role: 'accent' });
  b.set(10, 18, -2, 'campfire');

  // Decorated Outdoor Holiday Spruce Tree on West Snow Lawn (cx = -11, cz = 10)!
  for (let y = 1; y <= 7; y++) b.set(-11, y, 10, 'spruce_log', { axis: 'y' });
  b.circleFloor(-11, 3, 10, 2.4, 'spruce_leaves');
  b.circleFloor(-11, 5, 10, 1.9, 'spruce_leaves');
  b.circleFloor(-11, 7, 10, 1.2, 'spruce_leaves');
  b.set(-11, 8, 10, 'spruce_leaves');
  b.set(-11, 9, 10, 'gold_block', { role: 'accent', tip: 'Golden Christmas tree star topper' });
  b.set(-9, 3, 10, 'glowstone', { role: 'light' });
  b.set(-11, 5, 12, 'lantern', { half: 'bottom', role: 'light' });
  b.set(-10, 1, 12, 'chest', { facing: 'south', tip: 'Wrapped holiday gift chest under tree' });
  b.set(-12, 1, 12, 'carpet_red');
  b.set(-12, 1, 11, 'carpet_emerald');

  // Phase 6: Roaring double-height Festive Hearth Hall, holiday feast table & loft bedrooms
  b.phase(6);
  // Towering interior red-brick fireplace with hanging red stocking banners!
  b.fill(6, 3, -4, 8, 11, -1, 'bricks');
  b.clear(6, 3, -3, 7, 4, -2);
  b.set(7, 3, -2, 'campfire');
  b.set(6, 5, -3, 'banner_red', { tip: 'Festive hearth stocking banner' });
  b.set(6, 5, -2, 'banner_gold', { tip: 'Festive gold hearth stocking' });

  // Holiday Feast Long Table & Red/Emerald Carpet Runner
  b.fill(-3, 3, -1, 3, 3, 3, 'carpet_red');
  for (let x = -2; x <= 2; x++) {
    b.set(x, 3, 1, x % 2 === 0 ? 'table' : 'carpet_emerald');
    if (x % 2 === 0) {
      b.set(x, 3, 0, 'chair', { facing: 'south' });
      b.set(x, 3, 2, 'chair', { facing: 'north' });
    }
  }
  b.set(-7, 3, -6, 'furnace', { facing: 'south' });
  b.set(-6, 3, -6, 'crafting_table');
  b.set(-5, 3, -6, 'barrel');
  // Upper Loft Bedrooms & Library overlooking the hall
  for (let x = -6; x <= 5; x++) {
    b.set(x, 8, -1, 'spruce_fence');
  }
  b.set(-6, 8, -6, 'bed_red', { facing: 'north' });
  b.set(3, 8, -6, 'bed_emerald', { facing: 'north' });
  b.set(-1, 8, -6, 'bookshelf');
  b.set(0, 8, -6, 'bookshelf');
  b.set(0, 12, 2, 'chain');
  b.set(0, 11, 2, 'lantern', { half: 'top', role: 'light' });

  return b;
}

// ----------------------------------------------------------------------------
// 12. TURQUOISE LAGOON STILT BOARDWALK CLUSTER (bric1_stilt_lagoon_fishing_village)
// Three distinct thatched/bamboo stilt huts at varied heights over water linked
// by zigzagging pier boardwalks, drying racks, and moored outrigger canoe.
// ----------------------------------------------------------------------------
function buildStiltLagoonFishingVillage(meta: BlueprintMeta): VoxelBuilder {
  const b = new VoxelBuilder({
    foundation: 'oak_log',
    wall: 'bamboo_planks',
    wallAlt: 'stripped_oak_log',
    trim: 'oak_planks',
    trimSlab: 'spruce_slab',
    pillar: 'bamboo_block',
    roof: 'hay_block',
    roofStair: 'bamboo_stairs',
    roofSlab: 'bamboo_slab',
    roofTrim: 'stripped_oak_log',
    roofTrimStair: 'oak_stairs',
    roofTrimSlab: 'oak_slab',
    floor: 'spruce_planks',
    accent: 'prismarine_bricks',
    glass: 'oak_fence',
    fence: 'bamboo_fence',
    path: 'spruce_slab',
    foliage: 'azalea_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_gold',
    bed: 'bed_emerald',
    ground: 'sand',
  });

  // Phase 1: Shimmering coral-lit turquoise lagoon, sandy shoal & deep-driven timber stilts!
  b.phase(1);
  for (let x = -17; x <= 17; x++) {
    for (let z = -15; z <= 15; z++) {
      const coralMat = (x * 11 + z * 7) % 17 === 0
        ? 'sea_lantern'
        : (x + z) % 4 === 0
        ? 'prismarine_bricks'
        : 'sand';
      b.set(x, -1, z, coralMat);
      b.set(x, 0, z, 'water');
      // Small sandy shoal sandbar in South-West foreground
      if (Math.hypot(x + 2, z - 12) <= 3.6) {
        b.set(x, 0, z, 'sandstone');
        b.set(x, 1, z, 'sand');
      }
    }
  }

  // Helper to drive 4 corner + mid stilt pilings from seabed (-1) up to deck level
  const driveStilts = (x1: number, z1: number, x2: number, z2: number, yTop: number, logId = 'dark_oak_log') => {
    for (const sx of [x1, Math.round((x1 + x2) / 2), x2]) {
      for (const sz of [z1, z2]) {
        for (let y = -1; y <= yTop; y++) {
          b.set(sx, y, sz, logId, { axis: 'y', role: 'foundation' });
        }
      }
    }
  };
  // Hut A (West Longhouse, yDeck = 4), Hut B (NE Lookout Tower, yDeck = 6), Hut C (SE Fishmonger, yDeck = 3)
  driveStilts(-15, -6, -6, 3, 4, 'dark_oak_log');
  driveStilts(4, -12, 12, -4, 6, 'spruce_log');
  driveStilts(5, 2, 14, 9, 3, 'oak_log');
  // Boardwalk pier pilings
  for (const [px, pz] of [[-3, -1], [0, -1], [0, -5], [3, -6], [2, 3], [0, 8]]) {
    for (let y = -1; y <= 3; y++) b.set(px, y, pz, 'oak_log', { axis: 'y', role: 'foundation' });
  }

  // Phase 2: Three staggered stilt hut decks (y = 4, y = 6, y = 3) & zigzagging pier boardwalks!
  b.phase(2);
  // Hut A Deck (West Longhouse, y = 4)
  b.fill(-15, 4, -6, -5, 4, 3, 'spruce_planks', { role: 'floor' });
  // Hut B Deck (NE High Lookout Hut, y = 6)
  b.fill(4, 6, -12, 12, 6, -4, 'oak_planks', { role: 'floor' });
  // Hut C Deck (SE Low Fishmonger & Wharf Hut, y = 3 + water-level dock at y = 1)
  b.fill(5, 3, 2, 14, 3, 9, 'spruce_planks', { role: 'floor' });
  b.fill(5, 1, 10, 11, 1, 12, 'spruce_slab', { half: 'top', role: 'path' });

  // Zigzagging Pier Boardwalk Hub at y = 3 uniting all 3 elevated stilt huts + sandy shoal!
  b.fill(-4, 3, -2, 2, 3, 2, 'oak_planks', { role: 'path' }); // Central drying-rack pier hub
  b.set(-5, 4, 0, 'oak_stairs', { facing: 'west', half: 'bottom', role: 'path' }); // step up to Hut A (y = 4)
  b.fill(2, 3, 2, 4, 3, 5, 'spruce_slab', { half: 'top', role: 'path' }); // branch to Hut C (y = 3)
  // Zigzag stepped boardwalk climbing North-East from y = 3 up to Hut B (y = 6)!
  b.fill(-1, 3, -6, 1, 3, -3, 'oak_planks', { role: 'path' });
  b.set(2, 4, -6, 'oak_stairs', { facing: 'east', half: 'bottom', role: 'path' });
  b.set(3, 5, -6, 'oak_stairs', { facing: 'east', half: 'bottom', role: 'path' });
  b.set(4, 6, -6, 'oak_stairs', { facing: 'east', half: 'bottom', role: 'path' });
  // South ramp descending to sandy shoal & canoe mooring
  for (let z = 3; z <= 9; z++) {
    const ry = z >= 8 ? 2 : 3;
    b.fill(-2, ry, z, 0, ry, z, 'spruce_slab', { half: 'top', role: 'path' });
  }

  // Phase 3: Three distinct woven-bamboo & timber tropical hut enclosures
  b.phase(3);
  // Hut A: West Longhouse (x = -14..-6, z = -5..2, y = 5..8)
  b.hollowBox(-14, 5, -5, -6, 8, 2, 'bamboo_planks', { role: 'wall', exteriorWall: true });
  b.pillars(-14, 5, -5, -6, 8, 2, 'bamboo_block', { role: 'pillar' });
  for (let z = -3; z <= 0; z++) {
    b.set(-14, 6, z, 'oak_fence', { role: 'fence', exteriorWall: true });
    b.set(-14, 7, z, 'oak_fence', { role: 'fence', exteriorWall: true });
  }
  for (let x = -12; x <= -8; x++) {
    b.set(x, 6, 2, 'oak_fence', { role: 'fence', exteriorWall: true });
  }
  b.doorway(-6, 5, 0, 'east', true, false);

  // Hut B: NE Elevated Lookout & Net Tower (x = 5..11, z = -11..-5, y = 7..10)
  b.hollowBox(5, 7, -11, 11, 10, -5, 'stripped_oak_log', { role: 'wallAlt', exteriorWall: true });
  b.pillars(5, 7, -11, 11, 10, -5, 'bamboo_block', { role: 'pillar' });
  for (const wz of [-9, -7]) {
    b.set(11, 8, wz, 'bamboo_fence', { role: 'fence', exteriorWall: true });
    b.set(5, 8, wz, 'bamboo_fence', { role: 'fence', exteriorWall: true });
  }
  b.doorway(5, 7, -6, 'west', true, false);

  // Hut C: SE Open-Front Fishmonger Shed (x = 6..13, z = 3..8, y = 4..6)
  b.hollowBox(6, 4, 3, 13, 6, 8, 'bamboo_planks', { role: 'wall', exteriorWall: true });
  b.pillars(6, 4, 3, 13, 6, 8, 'oak_log', { role: 'pillar' });
  b.clear(7, 4, 8, 11, 5, 8); // Wide open market counter facing South wharf
  b.doorway(6, 4, 4, 'west', true, false);

  // Phase 4: Three varied thatched hay & bamboo tropical roofs!
  b.phase(4);
  // Hut A: Flared Saddleback Hay-Thatch Roof with projecting ridge horns
  b.gabledRoof(-14, 9, -5, -6, 2, 'z', 1, false);
  for (let z = -6; z <= 3; z++) {
    b.set(-10, 12, z, 'stripped_oak_log', { axis: 'z', role: 'roofTrim' });
  }
  b.set(-10, 13, -6, 'bamboo_slab', { half: 'bottom', role: 'roofTrim' });
  b.set(-10, 13, 3, 'bamboo_slab', { half: 'bottom', role: 'roofTrim' });

  // Hut B: Steep Two-Tier Pyramid Thatch Roof crowning the NE Lookout
  b.pagodaRoof(5, 11, -11, 11, -5, 1);

  // Hut C: Low Wide-Brim Bamboo & Hay Hip Roof over SE Fishmonger
  b.hipRoof(6, 7, 3, 13, 8, 1);

  // Phase 5: Fish drying racks, submerged crab traps, pier lanterns & moored Outrigger Canoe!
  b.phase(5);
  // Fish & Kelp Drying Racks on Central Pier Hub (x = -3..-1, z = -2, y = 4..5)
  b.set(-3, 4, -2, 'oak_fence');
  b.set(-3, 5, -2, 'oak_fence');
  b.set(-1, 4, -2, 'oak_fence');
  b.set(-1, 5, -2, 'oak_fence');
  b.fill(-3, 6, -2, -1, 6, -2, 'bamboo_slab', { half: 'bottom' });
  b.set(-2, 5, -2, 'banner_gold', { tip: 'Hanging dried fish & woven net rack' });

  // Hanging Bamboo & Iron Fishing Cages dipped into the lagoon from Hut B & C
  for (let y = 1; y <= 5; y++) b.set(12, y, -8, 'chain');
  b.set(12, 0, -8, 'scaffolding', { tip: 'Submerged woven bamboo crab trap' });
  b.set(8, 0, 13, 'scaffolding');

  // Custom Moored Outrigger Canoe floating in the lagoon beside the South Pier (x = 1..3, z = 5..10)!
  for (let z = 6; z <= 10; z++) {
    b.set(2, 1, z, z === 6 || z === 10 ? 'oak_slab' : 'spruce_planks', {
      half: z === 6 || z === 10 ? 'top' : undefined,
      tip: 'Carved wooden canoe hull',
    });
  }
  // Outrigger cross-booms & floating bamboo pontoon!
  b.set(3, 1, 7, 'oak_fence');
  b.set(3, 1, 9, 'oak_fence');
  for (let z = 6; z <= 10; z++) {
    b.set(4, 1, z, 'bamboo_block', { axis: 'z', tip: 'Bamboo outrigger stabilizer float' });
  }

  // Boardwalk railings, lantern posts & lagoon lily pads
  for (const [lx, ly, lz] of [[-4, 3, 2], [1, 3, -6], [11, 1, 12], [-15, 4, 3]]) {
    b.set(lx, ly + 1, lz, 'bamboo_fence');
    b.set(lx, ly + 2, lz, 'lantern', { half: 'bottom', role: 'light' });
  }
  b.set(-7, 1, 7, 'lily_pad');
  b.set(0, 1, -10, 'lily_pad');
  b.bush(-2, 2, 12, 'azalea_leaves');

  // Phase 6: Furnished interiors across all 3 connected stilt huts
  b.phase(6);
  // Hut A West Longhouse Living Quarters
  b.set(-13, 5, -4, 'bed_emerald', { facing: 'north' });
  b.set(-11, 5, -4, 'bed_red', { facing: 'north' });
  b.fill(-12, 5, -1, -9, 5, 0, 'carpet_gold');
  b.set(-10, 5, -1, 'table');
  b.set(-9, 5, -1, 'chair', { facing: 'west' });
  b.set(-13, 5, 1, 'chest', { facing: 'north' });
  b.set(-10, 8, -2, 'lantern', { half: 'top', role: 'light' });

  // Hut B NE Elevated Lookout & Enchanting Chart Room
  b.set(8, 7, -8, 'enchanting_table');
  b.set(8, 7, -10, 'bookshelf');
  b.set(10, 7, -10, 'bookshelf');
  b.set(6, 7, -10, 'chest', { facing: 'south' });
  b.set(8, 10, -8, 'lantern', { half: 'top', role: 'light' });

  // Hut C SE Fishmonger & Smoker Shed
  b.set(12, 4, 4, 'furnace', { facing: 'west' });
  b.set(12, 4, 5, 'crafting_table');
  b.set(12, 4, 6, 'cauldron');
  for (let x = 8; x <= 10; x++) {
    b.set(x, 4, 7, 'barrel', { tip: 'Fresh catch market fish barrel' });
  }
  b.set(9, 6, 5, 'lantern', { half: 'top', role: 'light' });

  return b;
}

// ----------------------------------------------------------------------------
// 13. TERRACOTTA CANYON CLIFF PUEBLO (bric1_mesa_cliff_pueblo_compound)
// Stepped flat-roofed red/orange terracotta & sandstone adobe dwellings
// recessed under an overhanging badlands canyon arch with wooden ladder terraces.
// ----------------------------------------------------------------------------
function buildMesaCliffPuebloCompound(meta: BlueprintMeta): VoxelBuilder {
  const b = new VoxelBuilder({
    foundation: 'red_sandstone',
    foundationStair: 'sandstone_stairs',
    foundationSlab: 'sandstone_slab',
    wall: 'terracotta',
    wallAlt: 'sandstone',
    trim: 'mud_bricks',
    trimSlab: 'sandstone_slab',
    pillar: 'stripped_oak_log',
    roof: 'mud_bricks',
    roofStair: 'mud_brick_stairs',
    roofSlab: 'sandstone_slab',
    roofTrim: 'cut_sandstone',
    floor: 'mud_bricks',
    accent: 'red_terracotta',
    glass: 'oak_fence',
    fence: 'oak_fence',
    path: 'red_sandstone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'sand',
  });

  // Helper for authentic horizontal Badlands mesa strata bands
  const mesaStrata = (y: number): string => {
    const band = ((y % 8) + 8) % 8;
    if (band === 0 || band === 4) return 'red_sandstone';
    if (band === 1 || band === 5) return 'terracotta';
    if (band === 2) return 'red_terracotta';
    if (band === 3) return 'white_terracotta';
    if (band === 6) return 'sandstone';
    return 'cyan_terracotta';
  };

  // Phase 1: Stratified Badlands canyon cliff & sweeping overhanging natural rock arch!
  b.phase(1);
  for (let x = -16; x <= 16; x++) {
    for (let z = -13; z <= 12; z++) {
      b.set(x, 0, z, z > 3 && (x + z) % 3 !== 0 ? 'sand' : 'red_sandstone');
    }
  }
  for (let x = -16; x <= 16; x++) {
    for (let y = 1; y <= 24; y++) {
      // Deep concave cliff alcove recessed at |x| <= 12, curving forward overhead at y >= 17 into a natural arch!
      const archCurve = Math.cos((x / 16) * (Math.PI * 0.85));
      let cliffFrontZ: number;
      if (y <= 15) {
        cliffFrontZ = Math.round(-10 + (1 - archCurve) * 8);
      } else {
        const overhangProgress = (y - 15) / 9;
        cliffFrontZ = Math.round(-10 + (1 - archCurve) * 8 + overhangProgress * archCurve * 14);
      }
      for (let z = -13; z <= Math.min(6, cliffFrontZ); z++) {
        b.set(x, y, z, mesaStrata(y), { role: 'foundation' });
      }
    }
  }

  // Phase 2: Sunken ceremonial Kiva & 3 stepped adobe pueblo dwelling terraces!
  b.phase(2);
  // Canyon forecourt adobe plaza & Sunken Circular Ceremonial Kiva at (x = 0, z = 6)
  b.fill(-12, 1, -10, 12, 1, 9, 'cut_sandstone', { role: 'path' });
  b.cylinder(0, 0, 6, 3.2, 2, 'mud_bricks', true, { role: 'foundation' });
  b.clear(-2, 1, 4, 2, 1, 8);
  b.circleFloor(0, 0, 6, 2.5, 'red_sandstone', { role: 'floor' });

  // Tier 1 Pueblo Floors (y = 1) & Tier 2 Stepped Terrace Floors (y = 6) & Tier 3 Alcove Floor (y = 11)
  b.fill(-11, 1, -9, 10, 1, 2, 'mud_bricks', { role: 'floor' });
  b.fill(-9, 6, -10, 8, 6, -1, 'mud_bricks', { role: 'floor' });
  b.fill(-4, 11, -10, 4, 11, -4, 'mud_bricks', { role: 'floor' });

  // Phase 3: Contiguous stepped adobe room clusters with projecting Viga roof beams!
  b.phase(3);
  const buildAdobeBox = (
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    wallMat: string,
    doorX: number,
  ) => {
    b.hollowBox(x1, y1, z1, x2, y2, z2, wallMat, { role: 'wall', exteriorWall: true });
    // Deep-set small pueblo ventilation windows
    for (let x = x1 + 2; x <= x2 - 2; x += 3) {
      if (x !== doorX) b.del(x, y1 + 2, z2);
    }
    b.doorway(doorX, y1, z2, 'south', false, false);
    // Projecting horizontal Viga timber ceiling log tips poking 1 block out of the front adobe wall!
    for (let x = x1 + 1; x <= x2 - 1; x += 2) {
      b.set(x, y2, z2 + 1, 'stripped_oak_log', {
        axis: 'z',
        role: 'pillar',
        tip: 'Projecting adobe viga roof beam',
      });
    }
  };

  // Tier 1 Contiguous Stepped Adobe Row (3 staggered volumes across x = -11..10)
  buildAdobeBox(-11, 2, -8, -4, 5, 2, 'terracotta', -7);
  buildAdobeBox(-4, 2, -9, 4, 5, 1, 'sandstone', 0);
  buildAdobeBox(4, 2, -8, 10, 5, 2, 'red_terracotta', 7);
  // Internal interconnecting pueblo doorways
  b.clear(-4, 2, -4, -4, 3, -3);
  b.clear(4, 2, -4, 4, 3, -3);

  // Tier 2 Recessed Upper Pueblo Row (2 contiguous adobe houses opening onto Tier 1 rooftops!)
  buildAdobeBox(-9, 7, -10, 0, 10, -2, 'white_terracotta', -5);
  buildAdobeBox(0, 7, -10, 8, 10, -3, 'terracotta', 4);
  b.clear(0, 7, -7, 0, 8, -6);

  // Tier 3 High Eagle-Nest Watch Room tucked directly under the Badlands Canyon Arch!
  buildAdobeBox(-4, 12, -10, 4, 15, -5, 'sandstone', 0);

  // Phase 4: Flat earthen adobe terrace roofs & low sandstone parapets across every stepped level!
  b.phase(4);
  const flatAdobeRoof = (x1: number, yRoof: number, z1: number, x2: number, z2: number) => {
    b.fill(x1, yRoof, z1, x2, yRoof, z2, 'mud_bricks', { role: 'roof' });
    for (let x = x1; x <= x2; x++) {
      b.set(x, yRoof + 1, z2, 'sandstone_slab', { half: 'bottom', role: 'roofTrim' });
    }
    for (let z = z1; z <= z2; z++) {
      b.set(x1, yRoof + 1, z, 'sandstone_slab', { half: 'bottom', role: 'roofTrim' });
      b.set(x2, yRoof + 1, z, 'sandstone_slab', { half: 'bottom', role: 'roofTrim' });
    }
  };
  flatAdobeRoof(-11, 5, -8, -4, 2);
  flatAdobeRoof(-4, 5, -9, 4, 1);
  flatAdobeRoof(4, 5, -8, 10, 2);
  flatAdobeRoof(-9, 10, -10, 0, -2);
  flatAdobeRoof(0, 10, -10, 8, -3);
  flatAdobeRoof(-4, 15, -10, 4, -5);

  // Phase 5: Iconic exterior wooden ladder terraces, kiva ladder, chili racks & clay pottery!
  b.phase(5);
  // Helper for authentic Pueblo wooden ladders with twin projecting upper pole tips
  const puebloLadder = (x: number, yBottom: number, yTop: number, zWall: number) => {
    for (let y = yBottom; y <= yTop; y++) {
      b.set(x, y, zWall + 1, 'ladder', { facing: 'south' });
    }
    b.del(x, yTop + 1, zWall); // Notch parapet for clean step-through
    b.set(x - 1, yTop + 1, zWall + 1, 'oak_fence', { tip: 'Projecting pueblo ladder side pole' });
    b.set(x + 1, yTop + 1, zWall + 1, 'oak_fence', { tip: 'Projecting pueblo ladder side pole' });
  };
  puebloLadder(-9, 2, 5, 2);   // Plaza -> Tier 1 West Terrace
  puebloLadder(2, 2, 5, 1);    // Plaza -> Tier 1 Center Terrace
  puebloLadder(-2, 6, 10, -2); // Tier 1 Terrace -> Tier 2 West Terrace
  puebloLadder(6, 6, 10, -3);  // Tier 1 Terrace -> Tier 2 East Terrace
  puebloLadder(2, 11, 15, -5); // Tier 2 Terrace -> Tier 3 Roof Lookout
  // Kiva descent ladder
  b.set(0, 1, 8, 'ladder', { facing: 'north' });
  b.set(0, 2, 9, 'oak_fence');

  // Drying maize/chili racks, adobe ovens (hornos) & stacked pottery barrels on stepped rooftops!
  b.set(-7, 6, 0, 'oak_fence');
  b.set(-5, 6, 0, 'oak_fence');
  b.fill(-7, 7, 0, -5, 7, 0, 'oak_slab', { half: 'bottom' });
  b.set(-6, 6, 0, 'banner_red', { tip: 'Hanging sun-dried red chili ristra' });
  b.set(7, 6, 0, 'mud_bricks', { tip: 'Beehive adobe bread oven (horno)' });
  b.set(7, 7, 0, 'sandstone_slab', { half: 'bottom' });
  b.set(9, 2, 4, 'barrel');
  b.set(10, 2, 4, 'cauldron');
  b.set(-10, 2, 5, 'hay_block');
  b.set(-9, 2, 5, 'hay_block');
  b.set(-12, 1, 10, 'grass_tuft');
  b.set(12, 1, 9, 'grass_tuft');
  b.set(-5, 6, 2, 'lantern', { half: 'bottom', role: 'light' });
  b.set(5, 6, 2, 'lantern', { half: 'bottom', role: 'light' });
  b.set(0, 11, -3, 'lantern', { half: 'bottom', role: 'light' });

  // Phase 6: Ceremonial Kiva firepit & multi-room Pueblo weaving, grain & living chambers
  b.phase(6);
  // Sunken Kiva sacred firepit
  b.set(0, 1, 6, 'campfire');
  // Tier 1 West Weaving & Living Room
  b.fill(-9, 2, -3, -6, 2, 0, 'carpet_red');
  b.set(-8, 2, -1, 'carpet_gold');
  b.set(-10, 2, -6, 'bed_red', { facing: 'north' });
  b.set(-6, 2, -6, 'crafting_table');
  // Tier 1 Center & East Granary / Kitchen
  b.set(-2, 2, -7, 'table');
  b.set(-1, 2, -7, 'chair', { facing: 'west' });
  b.set(8, 2, -6, 'furnace', { facing: 'west' });
  b.set(8, 2, -4, 'barrel');
  b.set(8, 3, -4, 'barrel');
  b.set(6, 2, -6, 'chest', { facing: 'south' });
  // Tier 2 & Tier 3 Upper Chambers
  b.set(-7, 7, -8, 'bed_red', { facing: 'north' });
  b.set(5, 7, -8, 'bookshelf');
  b.set(6, 7, -8, 'bookshelf');
  b.set(0, 12, -8, 'chest', { facing: 'south' });
  for (const [lx, ly, lz] of [[-7, 4, -3], [0, 4, -4], [7, 4, -3], [-4, 9, -6], [0, 14, -7]]) {
    b.set(lx, ly, lz, 'lantern', { half: 'top', role: 'light' });
  }

  return b;
}

// ----------------------------------------------------------------------------
// 14. SPIRITED SAKURA THREE-TIER BATHHOUSE (bric1_cherry_blossom_bathhouse)
// Towering red-lacquer (nether_bricks/crimson_planks), dark-slate & white-plaster
// bathhouse approached via an arched red bridge over water with steaming pools.
// ----------------------------------------------------------------------------
function buildCherryBlossomBathhouse(meta: BlueprintMeta): VoxelBuilder {
  const b = new VoxelBuilder({
    foundation: 'stone_bricks',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'crimson_planks',
    wallAlt: 'white_concrete',
    trim: 'nether_bricks',
    trimSlab: 'crimson_slab',
    pillar: 'crimson_stem',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'gold_block',
    roofTrimStair: 'blackstone_stairs',
    roofTrimSlab: 'blackstone_slab',
    floor: 'spruce_planks',
    accent: 'gold_block',
    glass: 'amber_glass',
    fence: 'crimson_fence',
    path: 'crimson_planks',
    foliage: 'cherry_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_red',
    bed: 'bed_red',
    ground: 'grass_block',
  });

  // Phase 1: River moat, towering stone castle foundation & twin steaming outdoor onsen pools!
  b.phase(1);
  b.groundPad(-17, -14, 17, 17, 0, 'grass_block');
  // Foreground river moat (z = 7..13, x = -17..17)
  for (let x = -17; x <= 17; x++) {
    for (let z = 7; z <= 13; z++) {
      b.set(x, -1, z, (x + z) % 6 === 0 ? 'sea_lantern' : 'stone_bricks');
      b.set(x, 0, z, 'water');
    }
    b.set(x, 1, 6, 'stone_brick_slab', { half: 'bottom', role: 'foundation' });
    b.set(x, 1, 14, 'stone_brick_slab', { half: 'bottom', role: 'foundation' });
  }
  // Massive battered stone-brick & deepslate bathhouse foundation plinth (x = -12..12, z = -11..5, y = 1..3)
  for (let y = 1; y <= 3; y++) {
    b.fill(-12, y, -11, 12, y, 5, y === 1 ? 'deepslate_bricks' : 'stone_bricks', { role: 'foundation' });
  }
  // Twin Steaming Outdoor Hot-Spring Onsen Pools flanking East & West Gardens!
  for (const dir of [-1, 1]) {
    const px1 = dir * 13;
    const px2 = dir * 16;
    const minX = Math.min(px1, px2);
    const maxX = Math.max(px1, px2);
    b.fill(minX, 0, -4, maxX, 1, 3, 'cobbled_deepslate', { role: 'foundation' });
    b.fill(minX + 1, 0, -3, maxX - 1, 0, 2, 'glowstone', { role: 'light' });
    b.fill(minX + 1, 1, -3, maxX - 1, 1, 2, 'water');
  }

  // Phase 2: Arched Red-Lacquer River Bridge & 3 monumental interior bathhouse floors + balconies!
  b.phase(2);
  // Arched Red-Lacquer Approach Bridge spanning z = 5..16 along x = -3..3!
  for (let z = 5; z <= 16; z++) {
    const u = (z - 10.5) / 5.5;
    const archY = 2 + Math.round((1 - u * u) * 2.2);
    for (let x = -3; x <= 3; x++) {
      if (Math.abs(x) === 3) {
        b.set(x, archY - 1, z, 'nether_bricks', { role: 'trim' });
        b.set(x, archY, z, 'nether_bricks', { role: 'trim' });
      } else {
        b.set(x, archY, z, 'crimson_planks', { role: 'path' });
      }
    }
  }
  // Tier 1 Bathing Hall Floor (y = 3), Tier 2 Banquet Floor + Veranda (y = 9), Tier 3 Sanctuary (y = 15)
  b.fill(-11, 3, -10, 11, 3, 4, 'spruce_planks', { role: 'floor' });
  b.fill(-12, 9, -11, 12, 9, 5, 'crimson_planks', { role: 'floor' }); // cantilevered red balcony!
  b.fill(-9, 15, -8, 9, 15, 2, 'spruce_planks', { role: 'floor' });
  // Grand interior lacquered staircases connecting Tiers 1 -> 2 -> 3
  for (let s = 0; s < 6; s++) {
    b.set(-9, 4 + s, -2 + s, 'crimson_stairs', { facing: 'south', half: 'bottom', role: 'floor' });
    b.set(7, 10 + s, 1 - s, 'crimson_stairs', { facing: 'north', half: 'bottom', role: 'floor' });
  }

  // Phase 3: Soaring 3-tier red-lacquer, white-plaster & glowing amber shoji walls!
  b.phase(3);
  // Tier 1 Red-Lacquer Colonnade & Glowing Shoji Bath Walls (x = -11..11, z = -10..4, y = 4..8)
  b.hollowBox(-11, 4, -10, 11, 8, 4, 'crimson_planks', { role: 'wall', exteriorWall: true });
  for (let x = -11; x <= 11; x += 4) {
    for (let y = 4; y <= 8; y++) {
      b.set(x, y, 4, 'crimson_stem', { axis: 'y', role: 'pillar', exteriorWall: true });
      b.set(x, y, -10, 'crimson_stem', { axis: 'y', role: 'pillar', exteriorWall: true });
    }
  }
  for (const wx of [-9, -5, 5, 9]) {
    b.fill(wx - 1, 5, 4, wx + 1, 7, 4, 'amber_glass', { role: 'glass', exteriorWall: true });
    b.set(wx, 6, 4, 'redstone_lamp', { role: 'light', exteriorWall: true });
  }
  // Grand Wide Red-Lacquer Portal Entry aligned with the Arched Bridge
  b.clear(-1, 4, 4, 1, 6, 5);
  b.set(-2, 4, 4, 'gold_block', { role: 'accent' });
  b.set(2, 4, 4, 'gold_block', { role: 'accent' });
  b.doorway(0, 4, 4, 'south', false, false);

  // Tier 2 Banquet Gallery with Red-Lacquer Wrap-Around Balcony & Shoji Screens (x = -10..10, z = -9..3, y = 10..14)
  b.hollowBox(-10, 10, -9, 10, 14, 3, 'nether_bricks', { role: 'trim', exteriorWall: true });
  for (const wx of [-7, -2, 2, 7]) {
    b.fill(wx - 1, 11, 3, wx + 1, 13, 3, 'amber_glass', { role: 'glass', exteriorWall: true });
    b.set(wx, 12, 3, 'glowstone', { role: 'light', exteriorWall: true });
  }
  for (const wz of [-6, -2]) {
    b.fill(-10, 11, wz - 1, -10, 13, wz + 1, 'amber_glass', { role: 'glass', exteriorWall: true });
    b.fill(10, 11, wz - 1, 10, 13, wz + 1, 'amber_glass', { role: 'glass', exteriorWall: true });
  }
  // Outer red-lacquer balcony railings around y = 10 cantilevered veranda
  b.hollowBox(-12, 10, -11, 12, 10, 5, 'crimson_fence', { role: 'fence' });

  // Tier 3 White-Plaster & Gold Imperial Top Story (x = -8..8, z = -8..2, y = 16..19)
  b.hollowBox(-8, 16, -8, 8, 19, 2, 'white_concrete', { role: 'wallAlt', exteriorWall: true });
  b.pillars(-8, 16, -8, 8, 19, 2, 'crimson_stem', { role: 'pillar' });
  for (const wx of [-4, 0, 4]) {
    b.fill(wx - 1, 17, 2, wx + 1, 18, 2, 'amber_glass', { role: 'glass', exteriorWall: true });
  }

  // Phase 4: Monumental Three-Tier Dark-Slate Pagoda Eaves & Golden Irimoya Crest Roof!
  b.phase(4);
  // Tier 1 Flared Dark-Slate Pagoda Skirt Eave at y = 8..9
  for (let x = -14; x <= 14; x++) {
    for (let z = -13; z <= 7; z++) {
      if (x >= -11 && x <= 11 && z >= -10 && z <= 4) continue;
      const onOuter = x === -14 || x === 14 || z === -13 || z === 7;
      b.set(x, 8, z, onOuter ? 'deepslate_slab' : 'deepslate_stairs', {
        facing: z === 6 ? 'north' : z === -12 ? 'south' : x < 0 ? 'east' : 'west',
        half: 'bottom',
        role: 'roof',
      });
    }
  }
  // Upturned Karahafu Entrance Canopy over the Bridge Threshold
  b.fill(-3, 8, 6, 3, 8, 8, 'deepslate_tiles', { role: 'roof' });
  b.fill(-2, 9, 6, 2, 9, 7, 'gold_block', { role: 'roofTrim' });

  // Tier 2 Flared Dark-Slate Pagoda Skirt Eave at y = 14..15
  for (let x = -12; x <= 12; x++) {
    for (let z = -11; z <= 5; z++) {
      if (x >= -8 && x <= 8 && z >= -8 && z <= 2) continue;
      const onOuter = x === -12 || x === 12 || z === -11 || z === 5;
      b.set(x, 14, z, onOuter ? 'deepslate_slab' : 'deepslate_tiles', {
        half: onOuter ? 'bottom' : undefined,
        role: 'roof',
      });
    }
  }

  // Tier 3 Sweeping Grand Pagoda Crest Roof (y = 20..25) with golden ridge & finials!
  b.pagodaRoof(-8, 20, -8, 8, 2, 2);
  for (let x = -5; x <= 5; x++) {
    b.set(x, 25, -3, 'gold_block', { role: 'roofTrim', tip: 'Golden shachihoko ridge crest' });
  }
  b.set(-6, 26, -3, 'gold_block', { role: 'roofTrim' });
  b.set(6, 26, -3, 'gold_block', { role: 'roofTrim' });

  // Phase 5: Bridge crimson railings, tall boiler smokestack, onsen steam & sakura blossom trees!
  b.phase(5);
  // Arched Red Bridge balustrades with gold giboshi post caps!
  for (let z = 5; z <= 16; z++) {
    const u = (z - 10.5) / 5.5;
    const archY = 2 + Math.round((1 - u * u) * 2.2);
    for (const bx of [-3, 3]) {
      b.set(bx, archY + 1, z, 'crimson_fence', { role: 'fence' });
      if (z === 5 || z === 10 || z === 16) {
        b.set(bx, archY + 2, z, 'gold_block', { role: 'accent' });
        b.set(bx, archY + 3, z, 'lantern', { half: 'bottom', role: 'light' });
      }
    }
  }
  // Towering Rear Boiler-House Brick Smokestack rising to y = 27!
  for (let y = 1; y <= 27; y++) {
    b.fill(9, y, -13, 10, y, -12, y < 6 ? 'blackstone_bricks' : 'bricks', { role: 'accent' });
  }
  b.set(10, 28, -12, 'campfire');

  // Hanging red banners & eave lanterns on pagoda corners + steaming onsen campfires & bamboo screens
  for (const [ex, ez] of [[-14, 7], [14, 7], [-12, 5], [12, 5], [-10, 4], [10, 4]]) {
    b.set(ex, ex === -14 || ex === 14 ? 7 : ex === -12 || ex === 12 ? 13 : 19, ez, 'lantern', {
      half: 'top',
      role: 'light',
    });
  }
  b.set(-3, 7, 8, 'banner_red');
  b.set(3, 7, 8, 'banner_red');
  // Bamboo privacy screens & steam cues beside both outdoor onsen pools
  for (const dir of [-1, 1]) {
    for (let z = -3; z <= 2; z += 2) {
      b.set(dir * 16, 2, z, 'bamboo_block', { axis: 'y' });
      b.set(dir * 16, 3, z, 'bamboo_fence');
    }
    b.set(dir * 14, 2, 3, 'lantern', { half: 'bottom', role: 'light' });
  }
  // Blooming Sakura Cherry Blossom Trees framing the river & crimson bridge!
  b.tree(-11, 0, 15, 5, 'cherry_leaves', 'cherry');
  b.tree(11, 0, 15, 6, 'cherry_leaves', 'cherry');

  // Phase 6: Lavish 3-tier Bathhouse herbal tubs, banquet hall & ornate penthouse sanctuary
  b.phase(6);
  // Tier 1 Indoor Herbal Soaking Pools
  for (const tx of [-6, 6]) {
    b.fill(tx - 2, 4, -6, tx + 2, 4, -2, 'spruce_slab', { half: 'bottom' });
    b.fill(tx - 1, 4, -5, tx + 1, 4, -3, 'water');
  }
  b.set(-9, 4, -8, 'cauldron');
  b.set(9, 4, -8, 'barrel');
  b.fill(-2, 4, -7, 2, 4, 2, 'carpet_red');

  // Tier 2 Spirited Banquet & Tatami Feast Hall
  b.fill(-6, 10, -6, 5, 10, 0, 'carpet_red');
  for (const fx of [-4, 0, 4]) {
    b.set(fx, 10, -3, 'table');
    b.set(fx, 10, -4, 'chair', { facing: 'south' });
    b.set(fx, 10, -2, 'chair', { facing: 'north' });
    b.set(fx, 10, -1, 'carpet_gold');
  }
  b.set(-8, 10, -7, 'furnace', { facing: 'south' });
  b.set(-7, 10, -7, 'crafting_table');

  // Tier 3 Ornate Top-Floor Tea & Enchanting Suite
  b.set(0, 16, -4, 'enchanting_table');
  b.set(-2, 16, -6, 'bookshelf');
  b.set(2, 16, -6, 'bookshelf');
  b.set(-6, 16, -5, 'bed_red', { facing: 'north' });
  b.set(5, 16, -6, 'chest', { facing: 'south' });
  b.set(0, 17, -7, 'painting', { facing: 'south' });
  for (const ly of [7, 13, 19]) {
    b.set(0, ly, -3, 'lantern', { half: 'top', role: 'light' });
  }

  return b;
}

// ----------------------------------------------------------------------------
// 15. SUBTERRANEAN SANDSTONE ATRIUM RIAD (bric1_sunken_courtyard_desert_riad)
// Ground-flush desert perimeter opening down into a shaded two-story carved
// sandstone courtyard oasis with palm greenery, arched galleries & mosaic fountain.
// ----------------------------------------------------------------------------
function buildSunkenCourtyardDesertRiad(meta: BlueprintMeta): VoxelBuilder {
  const b = new VoxelBuilder({
    foundation: 'sandstone',
    foundationStair: 'sandstone_stairs',
    foundationSlab: 'sandstone_slab',
    wall: 'cut_sandstone',
    wallAlt: 'white_terracotta',
    trim: 'sandstone',
    trimSlab: 'sandstone_slab',
    pillar: 'quartz_pillar',
    roof: 'cut_sandstone',
    roofStair: 'sandstone_stairs',
    roofSlab: 'sandstone_slab',
    roofTrim: 'birch_planks',
    roofTrimSlab: 'birch_slab',
    floor: 'sandstone',
    accent: 'prismarine_bricks',
    glass: 'amber_glass',
    fence: 'birch_fence',
    path: 'quartz_block',
    foliage: 'azalea_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_blue',
    bed: 'bed_emerald',
    ground: 'sand',
  });

  // Phase 1: Outer underground sandstone retaining shell & ground-flush desert dune rim (y = 8)
  b.phase(1);
  // Subterranean bedrock/sandstone base slab at y = 0 & outer retaining earth box (x = -14..14, z = -14..14, y = 0..8)
  b.fill(-14, 0, -14, 14, 0, 14, 'sandstone', { role: 'foundation' });
  for (let x = -14; x <= 14; x++) {
    for (let z = -14; z <= 14; z++) {
      const cheb = Math.max(Math.abs(x), Math.abs(z));
      if (cheb >= 13) {
        for (let y = 1; y <= 7; y++) {
          b.set(x, y, z, 'sandstone', { role: 'foundation' });
        }
      }
      // Ground-flush desert sand surface around the open atrium aperture (|x| > 7 || |z| > 7)
      if (cheb >= 8) {
        const inStairWell = Math.abs(x) <= 2 && z >= 8 && z <= 13;
        if (!inStairWell) {
          b.set(x, 8, z, cheb >= 12 ? 'sand' : 'cut_sandstone', { role: cheb >= 12 ? undefined : 'roof' });
        }
      }
    }
  }

  // Phase 2: Sunken Star-Mosaic Fountain Courtyard (y = 0), 2-story gallery floors & desert descent stairs!
  b.phase(2);
  // Shaded Lower Courtyard Floor (x = -7..7, z = -7..7, y = 0) paved in cool quartz & sandstone
  for (let x = -7; x <= 7; x++) {
    for (let z = -7; z <= 7; z++) {
      const tile = (Math.abs(x) + Math.abs(z)) % 2 === 0 ? 'quartz_block' : 'cut_sandstone';
      b.set(x, 0, z, tile, { role: 'floor' });
    }
  }
  // Geometric 8-Point Star Mosaic Fountain & 4 Rill Water Channels!
  b.fill(-2, 0, -2, 2, 1, 2, 'prismarine_bricks', { role: 'accent' });
  for (const [cx, cz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    b.set(cx, 1, cz, 'gold_block', { role: 'accent' });
  }
  b.fill(-1, 0, -1, 1, 0, 1, 'sea_lantern', { role: 'light' });
  b.fill(-1, 1, -1, 1, 1, 1, 'water');
  b.set(0, 2, 0, 'quartz_pillar', { axis: 'y', role: 'pillar' });
  b.set(0, 3, 0, 'water');
  // 4 Narrow Islamic Paradise Rill Channels radiating N, S, E, W from the mosaic fountain
  for (let r = 3; r <= 5; r++) {
    b.set(0, 0, -r, 'copper_block', { role: 'accent' });
    b.set(-r, 0, 0, 'copper_block', { role: 'accent' });
    b.set(r, 0, 0, 'copper_block', { role: 'accent' });
  }

  // Lower Underground Chamber Floors (y = 0) & Upper Mezzanine Gallery Floor (y = 4)
  for (let x = -12; x <= 12; x++) {
    for (let z = -12; z <= 12; z++) {
      if (Math.abs(x) <= 6 && Math.abs(z) <= 6) continue;
      const inStairWell = Math.abs(x) <= 2 && z >= 8;
      if (!inStairWell) {
        b.set(x, 4, z, 'cut_sandstone', { role: 'floor' });
      }
    }
  }
  // Grand Stepped Desert Entrance Staircase descending from y = 8 (z = 14) down into y = 0 courtyard!
  for (let step = 0; step < 8; step++) {
    const sz = 14 - step;
    const sy = 8 - step;
    for (let sx = -1; sx <= 1; sx++) {
      b.clear(sx, sy + 1, sz, sx, 8, sz);
      b.set(sx, sy, sz, 'sandstone_stairs', { facing: 'south', half: 'bottom', role: 'floor' });
    }
  }

  // Phase 3: Two Stories of Carved Sandstone Moorish Arched Galleries & Mashrabiya Screens!
  b.phase(3);
  // Outer chamber partition walls on both underground levels (y = 1..3 and y = 5..7)
  b.hollowBox(-12, 1, -12, 12, 3, 12, 'white_terracotta', { role: 'wallAlt' });
  b.hollowBox(-12, 5, -12, 12, 7, 12, 'white_terracotta', { role: 'wallAlt' });
  b.clear(-1, 1, 12, 1, 7, 12); // Keep grand descent stairwell open!
  // Stairwell side walls
  for (let z = 7; z <= 13; z++) {
    for (let y = 1; y <= 7; y++) {
      b.set(-2, y, z, 'cut_sandstone', { role: 'wall' });
      b.set(2, y, z, 'cut_sandstone', { role: 'wall' });
    }
  }

  // Helper to build a 3-arch carved Moorish courtyard gallery facade along each side of the 15x15 atrium!
  const buildArcadeSide = (axis: 'x' | 'z', fixed: number) => {
    const posts = [-7, -3, 3, 7];
    for (let t = -7; t <= 7; t++) {
      const x = axis === 'x' ? t : fixed;
      const z = axis === 'x' ? fixed : t;
      const isPost = posts.includes(t);
      const nearPost = posts.some((p) => Math.abs(t - p) === 1);
      const stairFace: BlockFacing = axis === 'x'
        ? (posts.find((p) => t - p === 1) !== undefined ? 'west' : 'east')
        : (posts.find((p) => t - p === 1) !== undefined ? 'north' : 'south');

      // Lower Story Arcade (y = 1..3)
      if (isPost) {
        for (let y = 1; y <= 3; y++) b.set(x, y, z, 'cut_sandstone', { role: 'pillar', exteriorWall: true });
      } else {
        if (nearPost) {
          b.set(x, 3, z, 'sandstone_stairs', { facing: stairFace, half: 'top', role: 'trim' });
        } else {
          b.set(x, 3, z, 'sandstone_slab', { half: 'top', role: 'trim' });
        }
      }

      // Upper Mezzanine Arcade & Mashrabiya Lattice Balustrade (y = 5..7)
      // Leave South center arch open to stairwell
      const inSouthStair = axis === 'x' && fixed === 7 && Math.abs(t) <= 1;
      if (isPost) {
        for (let y = 5; y <= 7; y++) b.set(x, y, z, 'cut_sandstone', { role: 'pillar', exteriorWall: true });
      } else if (!inSouthStair) {
        b.set(x, 5, z, 'birch_fence', { role: 'fence', tip: 'Carved wooden mashrabiya gallery screen' });
        if (nearPost) {
          b.set(x, 7, z, 'sandstone_stairs', { facing: stairFace, half: 'top', role: 'trim' });
        } else {
          b.set(x, 7, z, 'sandstone_slab', { half: 'top', role: 'trim' });
        }
      }
    }
  };
  buildArcadeSide('x', -7);
  buildArcadeSide('x', 7);
  buildArcadeSide('z', -7);
  buildArcadeSide('z', 7);

  // Internal stair linking Lower Gallery (y = 0) up to Mezzanine Gallery (y = 4) in NW corner
  for (let s = 0; s < 4; s++) {
    b.set(-10, 1 + s, -6 + s, 'sandstone_stairs', { facing: 'south', half: 'bottom', role: 'floor' });
  }

  // Phase 4: Ground-flush carved desert rim parapet, timber shade trellis & Badgir wind-catchers!
  b.phase(4);
  // Carved sandstone courtyard rim parapet flush on the desert surface (y = 8..9 around |x|=7 / |z|=7)
  b.hollowBox(-8, 8, -8, 8, 8, 8, 'cut_sandstone', { role: 'roofTrim' });
  for (let i = -8; i <= 8; i += 2) {
    b.set(i, 9, -8, 'sandstone_slab', { half: 'bottom', role: 'roofTrim' });
    if (Math.abs(i) > 2) b.set(i, 9, 8, 'sandstone_slab', { half: 'bottom', role: 'roofTrim' });
    b.set(-8, 9, i, 'sandstone_slab', { half: 'bottom', role: 'roofTrim' });
    b.set(8, 9, i, 'sandstone_slab', { half: 'bottom', role: 'roofTrim' });
  }
  // Overhead Cedar/Oak Shade Trellis Beams spanning the Northern third of the atrium opening (y = 8)
  for (let x = -7; x <= 7; x += 2) {
    for (let z = -7; z <= -3; z++) {
      b.set(x, 8, z, 'birch_slab', { half: 'top', role: 'roofTrim', tip: 'Dappled sun-shade pergola slat' });
    }
  }
  // Twin Desert Wind-Catcher Towers (Badgir) poking up above the sand dunes to cool underground rooms!
  for (const wx of [-10, 10]) {
    b.hollowBox(wx - 1, 9, -11, wx + 1, 11, -9, 'cut_sandstone', { role: 'wall', exteriorWall: true });
    b.set(wx, 10, -9, 'birch_fence', { role: 'fence' });
    b.fill(wx - 1, 12, -11, wx + 1, 12, -9, 'sandstone_slab', { half: 'bottom', role: 'roof' });
  }
  // Arched Desert Entry Portal Hood at top of South descent stairs (z = 14)
  b.fill(-2, 9, 13, 2, 11, 14, 'cut_sandstone', { role: 'wall' });
  b.clear(-1, 9, 13, 1, 10, 14);
  b.fill(-2, 12, 13, 2, 12, 14, 'sandstone_slab', { half: 'bottom', role: 'roofTrim' });

  // Phase 5: Subterranean courtyard palm trees, hanging arch lanterns & surface desert cacti
  b.phase(5);
  // 4 Slender Oasis Date Palms growing from the sunken courtyard corners up toward the open desert sky!
  for (const [px, pz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
    b.set(px, 0, pz, 'mud_bricks');
    for (let y = 1; y <= 6; y++) {
      b.set(px, y, pz, 'stripped_oak_log', { axis: 'y' });
    }
    for (const [fx, fz] of [[0, 0], [1, 0], [2, 0], [-1, 0], [-2, 0], [0, 1], [0, 2], [0, -1], [0, -2]]) {
      const fy = Math.abs(fx) + Math.abs(fz) === 2 ? 6 : 7;
      b.setIfEmpty(px + fx, fy, pz + fz, (fx + fz) % 2 === 0 ? 'azalea_leaves' : 'oak_leaves', {
        role: 'foliage',
      });
    }
  }
  // Hanging Brass Lanterns suspended inside the lower & upper Moorish courtyard arches
  for (const t of [-5, 0, 5]) {
    b.set(t, 2, -7, 'lantern', { half: 'top', role: 'light' });
    b.set(-7, 2, t, 'lantern', { half: 'top', role: 'light' });
    b.set(7, 2, t, 'lantern', { half: 'top', role: 'light' });
    b.set(t, 6, -7, 'lantern', { half: 'top', role: 'light' });
  }
  b.set(-3, 1, -3, 'flower_blue');
  b.set(3, 1, -3, 'flower_gold');
  b.set(-3, 1, 3, 'flower_gold');
  b.set(3, 1, 3, 'flower_blue');
  // Surface desert saguaro cactus accents on the ground-flush sand rim
  for (const [cx, cz] of [[-12, 11], [12, 10]]) {
    for (let y = 9; y <= 11; y++) b.set(cx, y, cz, 'bamboo_block', { axis: 'y' });
  }

  // Phase 6: Cool shaded 2-story subterranean riad salons, library, spice kitchen & bedrooms!
  b.phase(6);
  // Lower North Divan & Tea Salon (z = -11..-8)
  b.fill(-4, 1, -11, 4, 1, -9, 'carpet_blue');
  b.set(0, 1, -10, 'carpet_gold');
  b.set(0, 1, -10, 'table');
  b.set(-2, 1, -10, 'chair', { facing: 'east' });
  b.set(2, 1, -10, 'chair', { facing: 'west' });
  // Lower West Underground Library & Enchanting Alcove
  for (let z = -3; z <= 3; z += 2) {
    b.set(-11, 1, z, 'bookshelf');
    b.set(-11, 2, z, 'bookshelf');
  }
  b.set(-9, 1, 0, 'enchanting_table');
  b.fill(-10, 1, -2, -9, 1, 2, 'carpet_red');
  // Lower East Cool Spice Cellar & Kitchen
  b.set(11, 1, -3, 'furnace', { facing: 'west' });
  b.set(11, 1, -1, 'crafting_table');
  b.set(11, 1, 1, 'cauldron');
  b.set(11, 1, 3, 'barrel');
  b.set(11, 2, 3, 'barrel');
  b.set(9, 1, 4, 'chest', { facing: 'north' });
  // Upper Mezzanine Shaded Bedrooms (y = 5)
  b.set(-3, 5, -11, 'bed_emerald', { facing: 'north' });
  b.set(3, 5, -11, 'bed_red', { facing: 'north' });
  b.set(0, 6, -11, 'painting', { facing: 'south' });
  b.set(10, 5, 0, 'bed_emerald', { facing: 'north' });
  for (const [lx, ly, lz] of [[0, 3, -10], [-10, 3, 0], [10, 3, 0], [0, 7, -10], [10, 7, 0]]) {
    b.set(lx, ly, lz, 'lantern', { half: 'top', role: 'light' });
  }

  return b;
}

// ============================================================================
// PUBLIC DISPATCHER — 15 STRICT 1-OF-1 BRICTORA PACK 1 ARCHETYPES
// ============================================================================
export function generateBrictora1(meta: BlueprintMeta): VoxelBuilder {
  switch (meta.archetype) {
    case 'bric1_triangle_logcabin':
      return buildTriangleLogcabin(meta);
    case 'bric1_jungle_treehouse_base':
      return buildJungleTreehouseBase(meta);
    case 'bric1_fantasy_mushroom_house':
      return buildFantasyMushroomHouse(meta);
    case 'bric1_underhill_hobbit_house':
      return buildUnderhillHobbitHouse(meta);
    case 'bric1_hanging_cliff_house':
      return buildHangingCliffHouse(meta);
    case 'bric1_modern_cliff_mansion':
      return buildModernCliffMansion(meta);
    case 'bric1_modern_ring_island':
      return buildModernRingIsland(meta);
    case 'bric1_autumn_carriage_cottage':
      return buildAutumnCarriageCottage(meta);
    case 'bric1_roman_colonnade_citadel':
      return buildRomanColonnadeCitadel(meta);
    case 'bric1_hobbiton_hill_tavern':
      return buildHobbitonHillTavern(meta);
    case 'bric1_alpine_christmas_chalet':
      return buildAlpineChristmasChalet(meta);
    case 'bric1_stilt_lagoon_fishing_village':
      return buildStiltLagoonFishingVillage(meta);
    case 'bric1_mesa_cliff_pueblo_compound':
      return buildMesaCliffPuebloCompound(meta);
    case 'bric1_cherry_blossom_bathhouse':
      return buildCherryBlossomBathhouse(meta);
    case 'bric1_sunken_courtyard_desert_riad':
      return buildSunkenCourtyardDesertRiad(meta);
    default:
      return buildTriangleLogcabin(meta);
  }
}
