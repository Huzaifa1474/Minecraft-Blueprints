import { BlockFacing, BlockHalf, BlueprintMeta, BuildPhase, LogAxis, SemanticRole } from '../types';
import { StyleSpec, VoxelBuilder, createRng } from '../builder';

/**
 * Strict bounds-enforcing VoxelBuilder wrapper for Brictora Pack 2:
 * Guarantees every voxel respects |x| <= 36, |z| <= 36, -2 <= y <= 44.
 */
class Bric2VoxelBuilder extends VoxelBuilder {
  constructor(style?: Partial<StyleSpec>) {
    super(style);
  }

  override set(
    x: number,
    y: number,
    z: number,
    blockId: string,
    opts: {
      phase?: BuildPhase;
      role?: SemanticRole;
      facing?: BlockFacing;
      half?: BlockHalf;
      axis?: LogAxis;
      exteriorWall?: boolean;
      tip?: string;
    } = {},
  ) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    if (Math.abs(rx) > 36 || Math.abs(rz) > 36 || ry < -2 || ry > 44) return;
    super.set(rx, ry, rz, blockId, opts);
  }
}

// ============================================================================
// 1. BRICTORA "THE GHASTLE" SKY-MOB FORTRESS (bric2_the_ghastle)
// ============================================================================
function buildTheGhastle(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'quartz_block',
    wall: 'spruce_planks',
    wallAlt: 'white_terracotta',
    trim: 'stone_bricks',
    pillar: 'spruce_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    light: 'lantern',
  });
  const rng = createRng(meta.seed);

  // --- PHASE 1: 9 Articulated Hanging Ghast Tentacles & Belly Base ---
  b.phase(1);
  const tentacleAnchors: { ax: number; az: number; minY: number; swayX: number; swayZ: number }[] = [
    { ax: -5, az: -5, minY: 1, swayX: -1, swayZ: -1 },
    { ax: 0, az: -5, minY: 2, swayX: 0, swayZ: -1 },
    { ax: 5, az: -5, minY: 0, swayX: 1, swayZ: -1 },
    { ax: -5, az: 0, minY: 2, swayX: -1, swayZ: 0 },
    { ax: 0, az: 0, minY: 0, swayX: 0, swayZ: 0 }, // Central boarding tentacle
    { ax: 5, az: 0, minY: 1, swayX: 1, swayZ: 0 },
    { ax: -5, az: 5, minY: 0, swayX: -1, swayZ: 1 },
    { ax: 0, az: 5, minY: 2, swayX: 0, swayZ: 1 },
    { ax: 5, az: 5, minY: 1, swayX: 1, swayZ: 1 },
  ];

  for (const t of tentacleAnchors) {
    for (let y = t.minY; y <= 9; y++) {
      const lower = y < t.minY + 3;
      const sx = lower ? t.ax + t.swayX : t.ax;
      const sz = lower ? t.az + t.swayZ : t.az;
      const mat = y <= t.minY + 1 ? 'diorite' : y % 3 === 0 ? 'white_concrete' : 'quartz_block';
      b.fill(sx, y, sz, sx + (t.ax <= 0 ? 1 : -1), y, sz + (t.az <= 0 ? 1 : -1), mat);
    }
  }
  // Boarding ladder up the central tentacle into the Ghast belly
  for (let y = 0; y <= 14; y++) {
    b.set(0, y, 2, 'ladder', { facing: 'south', tip: 'Secret boarding ladder into Ghast howdah deck' });
  }
  // Ghast lower belly plate (y = 10)
  for (let x = -7; x <= 7; x++) {
    for (let z = -7; z <= 7; z++) {
      if (Math.abs(x) <= 1 && z >= 0 && z <= 2) continue; // Ladder hatch
      const bellyMat = (Math.abs(x) + Math.abs(z)) % 4 === 0 ? 'diorite' : 'quartz_block';
      b.set(x, 10, z, bellyMat);
    }
  }

  // --- PHASE 2: Giant Cubic Smooth Quartz Ghast Body, Aviator Goggles & Belly Deck ---
  b.phase(2);
  for (let y = 11; y <= 22; y++) {
    for (let x = -7; x <= 7; x++) {
      for (let z = -7; z <= 7; z++) {
        const onShell = x === -7 || x === 7 || z === -7 || z === 7 || y === 22;
        if (!onShell) continue;
        let mat = 'quartz_block';
        if (rng.chance(0.24)) mat = 'white_concrete';
        else if (y <= 13 && rng.chance(0.3)) mat = 'diorite';
        b.set(x, y, z, mat, { exteriorWall: true });
      }
    }
  }
  // Internal observation deck inside the Ghast (y = 14) with side portholes
  b.fill(-6, 14, -6, 6, 14, 6, 'spruce_planks', { role: 'floor' });
  b.clear(-1, 14, 0, 1, 14, 2); // Keep ladder hatch open
  for (const px of [-7, 7]) {
    for (const pz of [-3, 0, 3]) {
      b.set(px, 16, pz, 'cyan_glass', { exteriorWall: true });
    }
  }

  // Iconic Ghast Face + Aviator Steampunk Goggles on South (+Z) Front Face (z = 7 & 8)
  // Ghast tear streaks & sad mouth
  for (const ex of [-4, -3, 3, 4]) {
    b.set(ex, 14, 7, 'light_gray_concrete');
    b.set(ex, 15, 7, 'light_gray_concrete');
    b.set(ex, 17, 7, 'deepslate_tiles');
  }
  // Ghast dark mouth
  b.fill(-1, 12, 7, 1, 14, 7, 'blackstone_bricks');
  b.set(-2, 12, 7, 'deepslate_tiles');
  b.set(2, 12, 7, 'deepslate_tiles');

  // Projecting Copper & Darkstone Aviator Goggles over eyes (z = 8, y = 16..19)
  for (const side of [-1, 1]) {
    const cx = side * 3;
    b.fill(cx - 2, 16, 8, cx + 1 * side, 19, 8, 'copper_warm');
    // Left lens (-5..-2), Right lens (2..5)
  }
  for (const [lx1, lx2] of [[-5, -2], [2, 5]] as [number, number][]) {
    for (let x = lx1; x <= lx2; x++) {
      for (let y = 16; y <= 19; y++) {
        const isRim = x === lx1 || x === lx2 || y === 16 || y === 19;
        b.set(x, y, 8, isRim ? 'copper_warm' : 'cyan_glass', {
          tip: isRim ? 'Aviator goggle brass bezel' : 'Glowing goggle lens',
        });
      }
    }
    b.set(Math.floor((lx1 + lx2) / 2), 17, 7, 'sea_lantern');
  }
  // Nose bridge & goggle leather strap wrapping onto forehead/sides
  b.fill(-1, 17, 8, 1, 18, 8, 'deepslate_tiles');
  b.set(-6, 17, 8, 'deepslate_tiles');
  b.set(6, 17, 8, 'deepslate_tiles');

  // --- PHASE 3: Blue Harness Straps & Multi-Tower Medieval Keep Walls ---
  b.phase(3);
  // Rich Blue/Teal Saddle Harness wrapping Ghast flanks, brow, and crown
  const strapXs = [-4, 4];
  const strapZs = [-4, 3];
  for (const sz of strapZs) {
    for (let y = 12; y <= 22; y++) {
      b.set(-8, y, sz, 'warped_planks');
      b.set(-8, y, sz + 1, 'prismarine_bricks');
      b.set(8, y, sz, 'warped_planks');
      b.set(8, y, sz + 1, 'prismarine_bricks');
    }
    b.set(-8, 17, sz, 'gold_block', { tip: 'Brass harness cinch buckle' });
    b.set(8, 17, sz, 'gold_block', { tip: 'Brass harness cinch buckle' });
  }
  for (const sx of strapXs) {
    for (let y = 13; y <= 22; y++) {
      b.set(sx, y, -8, 'warped_planks');
      b.set(sx + 1, y, -8, 'prismarine_bricks');
    }
    b.set(sx, 21, 8, 'warped_planks');
    b.set(sx + 1, 21, 8, 'warped_planks');
  }
  // Blue saddle blanket pad across top edges of Ghast (y = 23)
  for (let x = -7; x <= 7; x++) {
    for (let z = -7; z <= 7; z++) {
      if (Math.abs(x) === 7 || Math.abs(z) === 7) {
        b.set(x, 23, z, 'carpet_blue', { tip: 'Blue wool saddle blanket trim' });
      } else {
        b.set(x, 23, z, 'stone_bricks', { role: 'foundation' });
      }
    }
  }

  // Medieval Keep Base Plinth & Battlement Courtyard (y = 23..25)
  b.hollowBox(-6, 24, -6, 6, 25, 6, 'stone_bricks', { role: 'trim', exteriorWall: true });
  for (let x = -6; x <= 6; x += 2) {
    b.set(x, 26, 6, 'stone_brick_slab', { half: 'bottom' });
    b.set(x, 26, -6, 'stone_brick_slab', { half: 'bottom' });
  }

  // Central Half-Timbered Spruce & White Terracotta Keep Hall (x=-4..3, z=-3..4, y=24..30)
  b.fill(-4, 23, -3, 3, 23, 4, 'spruce_planks', { role: 'floor' });
  b.texturedWallBox(-4, 24, -3, 3, 30, 4, 'white_terracotta', ['diorite'], 'spruce_log', rng, {
    phase: 3,
    role: 'wallAlt',
  });
  // Timber cross-band at y = 27
  for (let x = -4; x <= 3; x++) {
    b.set(x, 27, -3, 'spruce_planks', { role: 'wall', exteriorWall: true });
    b.set(x, 27, 4, 'spruce_planks', { role: 'wall', exteriorWall: true });
  }
  // Keep front portal & arched windows
  b.set(-1, 24, 4, 'wooden_door', { facing: 'south' });
  b.del(-1, 25, 4);
  b.set(-2, 28, 4, 'amber_glass', { exteriorWall: true });
  b.set(1, 28, 4, 'amber_glass', { exteriorWall: true });
  b.set(-4, 28, 0, 'amber_glass', { exteriorWall: true });
  b.set(-4, 28, 1, 'amber_glass', { exteriorWall: true });

  // Tower A: Tall East Wizard Keep Turret (cx = 4, cz = -3, r = 2.4, y = 24..34)
  b.cylinder(4, 24, -3, 2.4, 11, 'stone_bricks', true, { role: 'wall', exteriorWall: true });
  b.cylinder(4, 33, -3, 2.7, 2, 'spruce_planks', true, { role: 'wall', exteriorWall: true });
  b.set(4, 30, -1, 'amber_glass', { exteriorWall: true });
  b.set(6, 31, -3, 'amber_glass', { exteriorWall: true });

  // Tower B: Southwest Belfry Watch Turret (cx = -5, cz = -4, r = 2.1, y = 24..32)
  b.cylinder(-5, 24, -4, 2.1, 9, 'stone_bricks', true, { role: 'wall', exteriorWall: true });
  b.set(-5, 29, -2, 'amber_glass', { exteriorWall: true });

  // Tower C: Southeast Front Bastion Turret (cx = 4, cz = 4, r = 2.0, y = 24..31)
  b.cylinder(4, 24, 4, 2.0, 8, 'stone_bricks', true, { role: 'wall', exteriorWall: true });
  b.set(4, 28, 6, 'amber_glass', { exteriorWall: true });

  // Clear interior doorways between keep hall & turrets + hatch down into Ghast
  b.clear(2, 24, -3, 3, 25, -2);
  b.clear(-4, 24, -3, -3, 25, -3);
  for (let y = 15; y <= 23; y++) {
    b.set(0, y, 0, 'ladder', { facing: 'south', tip: 'Internal shaft between Ghast belly and Keep' });
    if (y >= 22) b.del(0, y, 1);
  }

  // --- PHASE 4: Multi-Spired Deepslate & Spruce Castle Roofs ---
  b.phase(4);
  b.gabledRoof(-4, 31, -3, 3, 4, 'z', 1, true);
  // Conical Witch/Castle Turret Spires on all 3 towers
  b.conicalSpire(4, 35, -3, 3.2, 7);  // Peaks at y = 42
  b.conicalSpire(-5, 33, -4, 2.8, 6); // Peaks at y = 39
  b.conicalSpire(4, 32, 4, 2.6, 6);   // Peaks at y = 38

  // --- PHASE 5: Cantilevered Air-Docks, Hanging Rigging, Skiff & Banners ---
  b.phase(5);
  for (const dir of [-1, 1]) {
    const xInner = dir * 8;
    const xOuter = dir * 14;
    const minX = Math.min(xInner, xOuter);
    const maxX = Math.max(xInner, xOuter);
    // Air-dock timber pier deck at y = 22
    b.fill(minX, 22, -2, maxX, 22, 2, 'spruce_planks', { role: 'floor' });
    for (let x = minX; x <= maxX; x++) {
      b.set(x, 22, -3, 'spruce_slab', { half: 'top' });
      b.set(x, 22, 3, 'spruce_slab', { half: 'top' });
      if (x === xOuter || (x - minX) % 2 === 0) {
        b.set(x, 23, -2, 'spruce_fence');
        b.set(x, 23, 2, 'spruce_fence');
      }
    }
    // Under-dock diagonal timber struts bracing against the Ghast harness
    for (let step = 0; step < 4; step++) {
      b.set(dir * (8 + step), 18 + step, -2, 'dark_oak_log', { axis: 'x' });
      b.set(dir * (8 + step), 18 + step, 2, 'dark_oak_log', { axis: 'x' });
    }
    // Overhead suspension chains anchoring air-docks to castle walls
    for (let s = 0; s < 5; s++) {
      b.set(dir * (13 - s), 23 + s, -2, 'chain');
      b.set(dir * (13 - s), 23 + s, 2, 'chain');
    }
    // Mooring lantern posts & dangling beacon chains at dock tips
    b.set(xOuter, 24, -2, 'lantern', { half: 'bottom' });
    b.set(xOuter, 24, 2, 'lantern', { half: 'bottom' });
    b.set(xOuter, 21, 0, 'chain');
    b.set(xOuter, 20, 0, 'soul_lantern', { half: 'top', tip: 'Air-dock approach beacon' });
  }

  // Mini moored sky-skiff docked alongside East (+X) air-dock (x = 11..14, z = 4..6, y = 22)
  b.fill(10, 22, 4, 14, 22, 5, 'dark_oak_slab', { half: 'top' });
  b.fill(10, 23, 4, 14, 23, 4, 'spruce_stairs', { facing: 'north' });
  b.fill(10, 23, 5, 14, 23, 5, 'spruce_stairs', { facing: 'south' });
  b.set(12, 23, 4, 'chest', { facing: 'north' });
  b.set(9, 23, 3, 'chain', { tip: 'Sky-skiff mooring line' });

  // Fluttering spire banners & bowsprit prow overlooking Ghast forehead
  b.fill(-1, 24, 5, 0, 24, 8, 'spruce_slab', { half: 'top' });
  b.set(-1, 25, 8, 'spruce_fence');
  b.set(0, 25, 8, 'spruce_fence');
  b.set(0, 23, 8, 'lantern', { half: 'top' });
  b.set(4, 38, -2, 'banner_red', { facing: 'south' });
  b.set(-5, 36, -3, 'banner_gold', { facing: 'south' });
  b.set(4, 35, 5, 'banner_red', { facing: 'south' });

  // --- PHASE 6: Keep Quarters & Ghast Belly Howdah Interior ---
  b.phase(6);
  // Keep Main Hall (y = 24)
  b.fill(-2, 24, -1, 1, 24, 2, 'carpet_red');
  b.set(-3, 24, -2, 'bed_red', { facing: 'north' });
  b.set(-2, 24, -2, 'barrel');
  b.set(2, 24, 0, 'enchanting_table');
  b.set(2, 24, -1, 'bookshelf');
  b.set(2, 25, -1, 'bookshelf');
  b.set(2, 24, 1, 'bookshelf');
  b.set(-3, 24, 1, 'anvil');
  b.set(-3, 24, 2, 'chest', { facing: 'east' });
  b.set(-1, 28, 0, 'lantern', { half: 'top' });

  // Ghast Inner Belly Navigator Deck (y = 15)
  b.fill(-3, 15, -3, 3, 15, -1, 'carpet_blue');
  b.set(-4, 15, -4, 'crafting_table');
  b.set(-3, 15, -4, 'blast_furnace', { facing: 'south' });
  b.set(-2, 15, -4, 'furnace', { facing: 'south' });
  b.set(3, 15, -4, 'chest', { facing: 'south' });
  b.set(4, 15, -4, 'chest', { facing: 'south' });
  b.set(4, 16, -4, 'barrel');
  b.set(0, 15, -2, 'table');
  b.set(-1, 15, -2, 'chair', { facing: 'east' });
  b.set(1, 15, -2, 'chair', { facing: 'west' });
  b.set(-3, 20, 0, 'soul_lantern', { half: 'top' });
  b.set(3, 20, 0, 'soul_lantern', { half: 'top' });

  return b;
}

// ============================================================================
// 2. BRICTORA DARKSTONE FAIRY LANTERN BASE (bric2_darkstone_lantern_base)
// ============================================================================
function buildDarkstoneLanternBase(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'cobbled_deepslate',
    wall: 'deepslate_bricks',
    wallAlt: 'gray_concrete',
    trim: 'deepslate_tiles',
    pillar: 'basalt_pillar',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    floor: 'dark_oak_planks',
    glass: 'amber_glass',
    fence: 'iron_bars',
    light: 'soul_lantern',
  });
  const rng = createRng(meta.seed);

  // --- PHASE 1: Dark Forest Rune Plinth & 4 Curled Wrought-Iron Scrollwork Legs ---
  b.phase(1);
  for (let x = -11; x <= 11; x++) {
    for (let z = -11; z <= 11; z++) {
      const d = Math.sqrt(x * x + z * z);
      if (d <= 11.2) {
        const mat =
          d <= 2.5
            ? 'amethyst_block'
            : Math.abs(d - 6.5) < 0.7
            ? 'deepslate_tiles'
            : rng.chance(0.45)
            ? 'moss_block'
            : rng.chance(0.5)
            ? 'mossy_cobblestone'
            : 'cobbled_deepslate';
        b.set(x, 0, z, mat);
      }
    }
  }
  b.set(0, 0, 0, 'sea_lantern', { tip: 'Arcane ground rune beacon' });

  // 4 Curled Wrought-Iron Scrollwork Legs sweeping from (±9, ±9) inward to (±5, ±5) at y=8
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const legSteps: [number, number, number][] = [
        [9, 1, 9],
        [10, 2, 10], // Outer scroll curl
        [10, 3, 10],
        [9, 3, 9],   // Volute curl tip
        [8, 2, 8],
        [8, 4, 8],
        [7, 5, 7],
        [7, 6, 7],
        [6, 7, 6],
        [5, 8, 5],
      ];
      for (const [lx, ly, lz] of legSteps) {
        b.set(sx * lx, ly, sz * lz, 'deepslate_tiles', { role: 'pillar' });
        b.set(sx * (lx - 1), ly, sz * lz, 'deepslate_bricks');
        b.set(sx * lx, ly, sz * (lz - 1), 'deepslate_bricks');
      }
      // Inner decorative scroll curl under the arch
      b.set(sx * 7, 3, sz * 7, 'blackstone_bricks');
      b.set(sx * 6, 5, sz * 6, 'gray_concrete');
    }
  }

  // Central spiral stair column rising from forest floor up into the lantern base (y=1..8)
  b.cylinder(0, 1, 0, 1.4, 8, 'deepslate_bricks', false);
  for (let y = 1; y <= 8; y++) {
    const angle = ((y - 1) % 4);
    const sx = angle === 0 ? 2 : angle === 2 ? -2 : 0;
    const sz = angle === 1 ? 2 : angle === 3 ? -2 : 0;
    b.set(sx, y, sz, 'deepslate_stairs', {
      facing: angle === 0 ? 'north' : angle === 1 ? 'east' : angle === 2 ? 'south' : 'west',
    });
    b.set(sx, y - 1, sz, 'gray_concrete');
  }

  // --- PHASE 2: Lower Wrought-Iron Base Tray & 2 Suspended Interior Decks ---
  b.phase(2);
  // Moulded chamfered lantern tray (y = 8..9)
  for (let x = -7; x <= 7; x++) {
    for (let z = -7; z <= 7; z++) {
      if (Math.abs(x) + Math.abs(z) > 11) continue;
      b.set(x, 8, z, Math.abs(x) === 7 || Math.abs(z) === 7 ? 'deepslate_slab' : 'deepslate_tiles', {
        half: 'top',
      });
      if (Math.abs(x) <= 6 && Math.abs(z) <= 6 && Math.abs(x) + Math.abs(z) <= 9) {
        b.set(x, 9, z, Math.abs(x) === 6 || Math.abs(z) === 6 ? 'deepslate_bricks' : 'dark_oak_planks', {
          role: 'floor',
        });
      }
    }
  }
  // Entry hatch opening at (2, 9, 0) + ladder column inside lantern up to Floor 2 (y = 16)
  b.clear(1, 8, -1, 2, 9, 1);
  for (let x = -5; x <= 5; x++) {
    for (let z = -5; z <= 5; z++) {
      if (Math.abs(x) + Math.abs(z) <= 8) {
        // Leave central 3x3 flame-core lightwell & ladder aperture
        if (Math.abs(x) <= 1 && Math.abs(z) <= 1) continue;
        b.set(x, 16, z, 'spruce_slab', { half: 'top', role: 'floor' });
      }
    }
  }
  for (let y = 9; y <= 17; y++) {
    b.set(-2, y, 0, 'basalt_pillar', { axis: 'y' });
    b.set(-2, y, 1, 'ladder', { facing: 'south', tip: 'Climb between Lower Living Deck & Arcane Study Loft' });
  }
  b.del(-2, 16, 1);

  // --- PHASE 3: Ornate Iron Cage Pilasters & Glowing Magenta/Amber/White Flame Panels ---
  b.phase(3);
  // 8 Heavy Darkstone Corner Pilasters around the chamfered octagon
  const pilasters: [number, number][] = [
    [-6, -3], [-3, -6], [3, -6], [6, -3],
    [6, 3], [3, 6], [-3, 6], [-6, 3],
  ];
  for (const [px, pz] of pilasters) {
    for (let y = 10; y <= 23; y++) {
      b.set(px, y, pz, y % 4 === 0 ? 'gray_concrete' : 'deepslate_bricks', {
        role: 'pillar',
        exteriorWall: true,
      });
    }
  }
  // Diagonal chamfer mullions at (±5, ±4) & (±4, ±5)
  const chamfers: [number, number][] = [
    [-5, -4], [-4, -5], [4, -5], [5, -4],
    [5, 4], [4, 5], [-4, 5], [-5, 4],
  ];
  for (const [cx, cz] of chamfers) {
    for (let y = 10; y <= 23; y++) {
      const mat =
        y === 16 || y >= 22
          ? 'deepslate_tiles'
          : y <= 13 || y >= 19
          ? 'amethyst_block'
          : 'amber_glass';
      b.set(cx, y, cz, mat, { exteriorWall: true });
    }
  }

  // 4 Grand Glowing Fairy-Flame Glass Panels on N/S/E/W faces (x = ±6, z = ±6, span -2..+2, y = 10..23)
  const flamePixel = (u: number, dy: number): string => {
    // u in -2..2 (0 = center), dy in 0..13 (0 = base y=10, 13 = top arch y=23)
    const au = Math.abs(u);
    if (dy === 6) return au === 0 ? 'glowstone' : 'gray_concrete'; // Mid wrought-iron transom bar
    if (dy >= 12 && au >= 2) return 'deepslate_stairs'; // Gothic pointed arch shoulder
    if (dy === 13 && au >= 1) return 'deepslate_tiles';
    // Inner white-hot core -> amber mid-flame -> magenta/violet amethyst & crying obsidian outer aura!
    if (au === 0 && dy >= 1 && dy <= 9) {
      return dy <= 4 ? 'sea_lantern' : dy <= 7 ? 'glass_block' : 'glowstone';
    }
    if (au <= 1 && dy >= 1 && dy <= 10) {
      return dy % 3 === 0 ? 'glowstone' : 'amber_glass';
    }
    if (dy <= 3 || (au === 2 && (dy === 5 || dy === 8 || dy === 10))) {
      return dy % 2 === 0 ? 'amethyst_block' : 'obsidian';
    }
    return au === 2 ? 'amethyst_block' : 'amber_glass';
  };

  for (let u = -2; u <= 2; u++) {
    for (let dy = 0; dy <= 13; dy++) {
      const y = 10 + dy;
      const mat = flamePixel(u, dy);
      b.set(u, y, 6, mat, { exteriorWall: true });
      b.set(u, y, -6, mat, { exteriorWall: true });
      b.set(6, y, u, mat, { exteriorWall: true });
      b.set(-6, y, u, mat, { exteriorWall: true });
    }
  }

  // Sculpted Central Floating Fairy-Flame Core inside the atrium lightwell (y = 11..21)
  for (let y = 11; y <= 21; y++) {
    const coreMat =
      y <= 13 ? 'obsidian' : y <= 16 ? 'amethyst_block' : y <= 19 ? 'glowstone' : 'sea_lantern';
    b.set(0, y, 0, coreMat, { tip: 'Floating magical lantern heart flame' });
  }
  b.set(1, 14, 0, 'amber_glass');
  b.set(-1, 15, 0, 'amber_glass');
  b.set(0, 15, 1, 'amethyst_block');
  b.set(0, 16, -1, 'amber_glass');

  // --- PHASE 4: Stepped Bell-Cast Wrought-Iron Lantern Hood & Top Suspension Ring ---
  b.phase(4);
  const hoodTiers: { y: number; r: number; mat: string; vent?: boolean }[] = [
    { y: 24, r: 8, mat: 'deepslate_tiles' },
    { y: 25, r: 7, mat: 'deepslate_bricks' },
    { y: 26, r: 6, mat: 'gray_concrete' },
    { y: 27, r: 5, mat: 'deepslate_tiles', vent: true },
    { y: 28, r: 5, mat: 'deepslate_bricks' },
    { y: 29, r: 4, mat: 'deepslate_tiles' },
    { y: 30, r: 3, mat: 'blackstone_bricks' },
    { y: 31, r: 2, mat: 'deepslate_tiles' },
  ];
  for (const tier of hoodTiers) {
    const r = tier.r;
    for (let x = -r; x <= r; x++) {
      for (let z = -r; z <= r; z++) {
        const manhattan = Math.abs(x) + Math.abs(z);
        if (manhattan > Math.floor(r * 1.55)) continue;
        const onOuter =
          Math.abs(x) === r || Math.abs(z) === r || manhattan === Math.floor(r * 1.55);
        if (tier.y === 24 || tier.y >= 30 || onOuter) {
          let m = tier.mat;
          if (tier.vent && (x === 0 || z === 0) && onOuter) m = 'glowstone';
          b.set(x, tier.y, z, m, { role: 'roof' });
        }
      }
    }
  }
  // Upturned Gothic hood corner spikes at y = 25
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.set(sx * 7, 25, sz * 5, 'deepslate_slab', { half: 'bottom' });
      b.set(sx * 5, 25, sz * 7, 'deepslate_slab', { half: 'bottom' });
    }
  }
  // Monumental Top Wrought-Iron Suspension Collar & Hanging Ring (y = 32..38)
  b.fill(-1, 32, -1, 1, 32, 1, 'gray_concrete');
  const ringCoords: [number, number][] = [
    [-2, 33], [-3, 34], [-3, 35], [-3, 36], [-2, 37], [-1, 38],
    [0, 38], [1, 38], [2, 37], [3, 36], [3, 35], [3, 34], [2, 33],
  ];
  for (const [rx, ry] of ringCoords) {
    b.set(rx, ry, 0, 'deepslate_tiles', { tip: 'Giant wrought-iron lantern suspension ring' });
  }
  b.set(0, 37, 0, 'chain');
  b.set(0, 36, 0, 'soul_lantern', { half: 'top' });

  // --- PHASE 5: Hanging Eave Chains, Soul Lanterns, Iron Filigree & Giant Mushrooms ---
  b.phase(5);
  // Perimeter catwalk iron railing around base tray (y = 10, radius 7)
  for (let i = -3; i <= 3; i++) {
    b.setIfEmpty(i, 10, 7, 'iron_bars');
    b.setIfEmpty(i, 10, -7, 'iron_bars');
    b.setIfEmpty(7, 10, i, 'iron_bars');
    b.setIfEmpty(-7, 10, i, 'iron_bars');
  }
  // Dangling chains & soul lanterns beneath the flared hood corners and curled legs
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.set(sx * 6, 23, sz * 6, 'chain');
      b.set(sx * 6, 22, sz * 6, 'chain');
      b.set(sx * 6, 21, sz * 6, 'soul_lantern', { half: 'top' });
      b.set(sx * 10, 1, sz * 10, 'soul_lantern', { half: 'top' });
    }
  }
  // Under-tray hanging chandelier bell
  b.set(3, 7, 3, 'chain');
  b.set(3, 6, 3, 'lantern', { half: 'top' });
  b.set(-3, 7, -3, 'chain');
  b.set(-3, 6, -3, 'lantern', { half: 'top' });

  // Dark Forest mushrooms & azalea clusters around the iron feet
  for (const [mx, mz, cap] of [
    [-9, 2, 'mushroom_red'],
    [9, -3, 'mushroom_brown'],
    [-2, -9, 'mushroom_red'],
  ] as [number, number, string][]) {
    b.set(mx, 1, mz, 'mushroom_stem');
    b.set(mx, 2, mz, 'mushroom_stem');
    b.fill(mx - 1, 3, mz - 1, mx + 1, 3, mz + 1, cap);
    b.set(mx + 1, 1, mz + 1, 'azalea_leaves');
  }

  // --- PHASE 6: Two-Story Livable Fairy Lantern Interior ---
  b.phase(6);
  // Floor 1 Living Sanctuary (y = 10)
  b.set(-4, 10, -3, 'bed_emerald', { facing: 'north' });
  b.set(-3, 10, -4, 'barrel');
  b.set(3, 10, -4, 'chest', { facing: 'south' });
  b.set(4, 10, -3, 'chest', { facing: 'west' });
  b.set(-4, 10, 3, 'crafting_table');
  b.set(-3, 10, 4, 'furnace', { facing: 'north' });
  b.set(3, 10, 4, 'cauldron', { tip: 'Fairy potion brewing cauldron' });
  b.set(4, 10, 3, 'anvil');
  b.set(0, 10, 3, 'carpet_blue');
  b.set(0, 10, -3, 'carpet_gold');

  // Floor 2 Arcane Enchanting Loft (y = 17)
  b.set(0, 17, -3, 'enchanting_table');
  b.set(-2, 17, -4, 'bookshelf');
  b.set(-1, 17, -4, 'bookshelf');
  b.set(1, 17, -4, 'bookshelf');
  b.set(2, 17, -4, 'bookshelf');
  b.set(3, 17, 2, 'table');
  b.set(2, 17, 2, 'chair', { facing: 'east' });
  b.set(-3, 17, 3, 'chest', { facing: 'north' });
  b.set(0, 22, 3, 'lantern', { half: 'top' });
  b.set(0, 22, -3, 'lantern', { half: 'top' });

  return b;
}

// ============================================================================
// 3. BRICTORA STEAMFORGE EXPRESS LOCOMOTIVE (bric2_steamforge_express)
// ============================================================================
function buildSteamforgeExpress(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'andesite',
    wall: 'tuff_bricks',
    wallAlt: 'basalt_pillar',
    trim: 'copper_warm',
    pillar: 'deepslate_bricks',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    floor: 'deepslate_tiles',
    glass: 'amber_glass',
    fence: 'iron_bars',
    light: 'lantern',
  });

  // --- PHASE 1: Ballasted Railway Track Embankment & Iron Rails (x = -26..26) ---
  b.phase(1);
  for (let x = -26; x <= 26; x++) {
    for (let z = -5; z <= 5; z++) {
      const edge = Math.abs(z) === 5;
      b.set(x, 0, z, edge ? 'grass_block' : (Math.abs(x + z) % 3 === 0 ? 'andesite' : 'gravel'));
      if (Math.abs(z) <= 3) {
        const isTie = ((x + 30) % 2) === 0;
        b.set(x, 1, z, isTie ? 'dark_oak_planks' : 'gravel');
      }
    }
    // Twin heavy steel railway rails at z = -2 and z = +2 (y = 2)
    b.set(x, 2, -2, x % 6 === 0 ? 'anvil' : 'iron_block', { tip: 'Heavy steel locomotive rail' });
    b.set(x, 2, 2, x % 6 === 0 ? 'anvil' : 'iron_block', { tip: 'Heavy steel locomotive rail' });
  }
  // End-of-line rear track buffer stop at x = 25
  b.fill(25, 2, -3, 25, 3, 3, 'deepslate_bricks');
  b.set(24, 3, -2, 'copper_warm');
  b.set(24, 3, 2, 'copper_warm');

  // --- PHASE 2: Cowcatcher, Heavy Chassis & Oversized Spoked Copper Wheels ---
  b.phase(2);
  // Front Angled Armored Cowcatcher (x = -23..-19, y = 2..5, facing West -X)
  for (let step = 0; step <= 3; step++) {
    const x = -23 + step;
    const hz = Math.min(3, 1 + step);
    for (let z = -hz; z <= hz; z++) {
      b.set(x, 2 + Math.floor(step / 2), z, Math.abs(z) === hz ? 'copper_warm' : 'deepslate_stairs', {
        facing: 'east',
      });
      if (step >= 2) b.set(x, 4, z, 'iron_bars');
    }
  }
  // Main Locomotive & Tender Chassis Deck (y = 5)
  b.fill(-19, 5, -3, 10, 5, 3, 'blackstone_bricks', { role: 'foundation' });
  // Heavy chain & iron drawbar coupler (x = 11..12)
  b.fill(11, 5, -1, 12, 5, 1, 'iron_block');
  b.set(11, 5, -2, 'chain');
  b.set(11, 5, 2, 'chain');
  // Tender chassis (x = 13..22)
  b.fill(13, 5, -3, 22, 5, 3, 'blackstone_bricks', { role: 'foundation' });

  // Oversized 5x5 Spoked Copper Driving Wheels (3 pairs at x = -11, -5, +1, centered y = 4, z = ±4)
  const buildSpokedDriveWheel = (cx: number, wz: number) => {
    // Rim ring
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        const distSq = dx * dx + dy * dy;
        if (distSq === 0) {
          b.set(cx, 4, wz, 'gold_block', { tip: 'Brass driving wheel axle hub' });
        } else if (distSq <= 2) {
          // Spokes
          const isCardinal = dx === 0 || dy === 0;
          b.set(cx + dx, 4 + dy, wz, isCardinal ? 'spruce_fence' : 'iron_bars', {
            tip: 'Locomotive wheel spoke',
          });
        } else if (distSq <= 5) {
          b.set(cx + dx, 4 + dy, wz, 'copper_warm', { tip: 'Oversized copper wheel rim' });
        }
      }
    }
  };

  for (const wz of [-4, 4]) {
    for (const wx of [-11, -5, 1]) {
      buildSpokedDriveWheel(wx, wz);
    }
    // Horizontal steel piston driving rod linking all 3 big copper wheels (z = ±5, y = 4)
    for (let x = -15; x <= 1; x++) {
      b.set(x, 4, wz + (wz > 0 ? 1 : -1), x === -11 || x === -5 || x === 1 ? 'gold_block' : 'quartz_slab', {
        half: 'top',
        tip: 'Main reciprocating steam connecting rod',
      });
    }
    // Steam piston cylinder ahead of driving wheels (x = -17..-15, y = 3..5)
    b.fill(-17, 3, wz, -15, 5, wz, 'deepslate_tiles');
    b.set(-18, 4, wz, 'copper_warm');

    // Front 3x3 pilot wheel (cx = -18, y = 3) & two 3x3 tender bogie wheels (cx = 15, 20)
    for (const sx of [-18, 15, 20]) {
      b.set(sx, 3, wz, 'gold_block');
      b.set(sx - 1, 3, wz, 'copper_warm');
      b.set(sx + 1, 3, wz, 'copper_warm');
      b.set(sx, 2, wz, 'copper_warm');
      b.set(sx, 4, wz, 'copper_warm');
    }
  }

  // --- PHASE 3: Armored Basalt/Tuff Boiler, Brass Bands, Curved Cab & Tender ---
  b.phase(3);
  // Cylindrical Horizontal Armored Boiler (x = -18..2, y = 6..12, z = -3..3)
  for (let x = -18; x <= 2; x++) {
    const isCopperBand = x === -16 || x === -11 || x === -6 || x === -1 || x === 2;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dz = -3; dz <= 3; dz++) {
        const rSq = dy * dy + dz * dz;
        if (rSq > 10 || rSq < 5) continue;
        const y = 9 + dy;
        if (y < 6) continue;
        const mat = isCopperBand
          ? dy === 3
            ? 'gold_block'
            : 'copper_warm'
          : (x + dy + dz) % 2 === 0
          ? 'basalt_pillar'
          : 'tuff_bricks';
        b.set(x, y, dz, mat, { axis: 'x', role: 'wall', exteriorWall: true });
      }
    }
  }
  // Smokebox armored front bulkhead at x = -18 & blazing central headlamp at x = -19
  for (let dy = -2; dy <= 2; dy++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (dy * dy + dz * dz <= 6) {
        b.set(-18, 9 + dy, dz, 'deepslate_tiles');
      }
    }
  }
  b.set(-19, 9, 0, 'gold_block', { tip: 'Steamforge Express brass boiler medallion' });
  b.set(-19, 11, 0, 'sea_lantern', { tip: 'Main boiler searchlight headlamp' });
  b.set(-19, 12, 0, 'copper_slab', { half: 'bottom' });

  // Steampunk Curved Engineer's Cab (x = 3..10, y = 6..13, z = -4..4)
  for (let x = 3; x <= 10; x++) {
    for (let y = 6; y <= 13; y++) {
      for (const z of [-4, 4]) {
        if (x === 10 && y <= 10) continue; // Rear open cab entry arch toward tender
        const isWindow = x >= 5 && x <= 8 && y >= 10 && y <= 11;
        const mat = isWindow
          ? 'amber_glass'
          : y === 9
          ? 'copper_warm'
          : x === 3 || x === 10
          ? 'deepslate_bricks'
          : 'tuff_bricks';
        b.set(x, y, z, mat, { exteriorWall: true });
      }
    }
  }
  // Cab front wall above boiler & side boarding steps
  for (let z = -3; z <= 3; z++) {
    b.set(3, 12, z, z === -2 || z === 2 ? 'amber_glass' : 'deepslate_bricks');
    b.set(3, 13, z, 'deepslate_bricks');
  }
  for (const z of [-4, 4]) {
    b.set(10, 4, z, 'ladder', { facing: z > 0 ? 'south' : 'north' });
    b.set(10, 5, z, 'ladder', { facing: z > 0 ? 'south' : 'north' });
  }

  // Rear Armored Coal & Gear Tender (x = 13..22, y = 6..10, z = -3..3)
  b.hollowBox(13, 6, -3, 22, 10, 3, 'tuff_bricks', { exteriorWall: true });
  for (let x = 13; x <= 22; x++) {
    b.set(x, 8, -3, 'copper_warm');
    b.set(x, 8, 3, 'copper_warm');
    b.set(x, 10, -3, 'deepslate_slab', { half: 'bottom' });
    b.set(x, 10, 3, 'deepslate_slab', { half: 'bottom' });
  }
  // Heaped coal bunker in front half of tender (x = 14..17, y = 6..10)
  b.fill(14, 6, -2, 17, 9, 2, 'blackstone_bricks');
  b.fill(15, 10, -1, 16, 10, 1, 'obsidian', { tip: 'Glowing steam-coal fuel heap' });

  // --- PHASE 4: Flared Smokestack, Brass Steam Domes, Curved Cab Roof & Rear Crane ---
  b.phase(4);
  // Heavy Flared Smokestack (x = -15..-13, y = 12..17, z = -1..1)
  b.cylinder(-14, 12, 0, 1.3, 5, 'deepslate_tiles', true);
  b.cylinder(-14, 16, 0, 1.8, 1, 'copper_warm', true);
  b.cylinder(-14, 17, 0, 1.5, 1, 'deepslate_bricks', true);

  // Dual Brass & Copper Steam / Sand Domes atop Boiler (x = -9 & x = -4)
  for (const dx of [-9, -4]) {
    b.cylinder(dx, 12, 0, 1.4, 2, 'copper_warm', false);
    b.set(dx, 14, 0, 'gold_block');
  }
  // Brass steam whistle ahead of cab
  b.set(1, 13, 1, 'gold_block');
  b.set(1, 14, 1, 'birch_fence');

  // Curved Arched Patina-Copper Cab Roof (x = 2..11, y = 14..15, z = -4..4)
  for (let x = 2; x <= 11; x++) {
    b.set(x, 14, -4, 'copper_stairs', { facing: 'south' });
    b.set(x, 14, 4, 'copper_stairs', { facing: 'north' });
    b.set(x, 14, -3, 'copper_block');
    b.set(x, 14, 3, 'copper_block');
    for (let z = -2; z <= 2; z++) {
      b.set(x, 15, z, Math.abs(z) === 2 ? 'copper_slab' : 'copper_block', { half: 'bottom' });
    }
  }

  // Rear Rotating Cargo Crane mounted on aft tender deck (x = 18..24, y = 10..19)
  b.fill(18, 6, -2, 21, 9, 2, 'deepslate_bricks');
  b.cylinder(19, 10, 0, 1.5, 2, 'copper_warm', false);
  b.set(19, 12, 0, 'gold_block', { tip: 'Crane slewing gear turret' });
  // Angled crane boom extending aft & upward (x = 19..24, y = 13..18)
  for (let s = 0; s <= 5; s++) {
    b.set(19 + s, 13 + s, 0, s % 2 === 0 ? 'copper_warm' : 'spruce_log', { axis: 'x' });
    if (s < 4) b.set(19 + s, 12 + s, 0, 'iron_bars');
  }
  // Dangling hoist chain & suspended cargo crate at x = 24
  for (let y = 13; y <= 17; y++) {
    b.set(24, y, 0, 'chain');
  }
  b.set(24, 12, 0, 'barrel', { tip: 'Hoisted steampunk supply barrel' });

  // --- PHASE 5: Diagonal White Steam Plume, Running Boards & Track Semaphore ---
  b.phase(5);
  // Sweeping Diagonal Volumetric White Steam Plume (x = -14..10, y = 18..26)
  const puffs: { cx: number; cy: number; cz: number; r: number }[] = [
    { cx: -14, cy: 19, cz: 0, r: 1.5 },
    { cx: -12, cy: 21, cz: 0, r: 2.0 },
    { cx: -9, cy: 22, cz: 1, r: 2.3 },
    { cx: -5, cy: 23, cz: 0, r: 2.5 },
    { cx: -1, cy: 24, cz: -1, r: 2.4 },
    { cx: 3, cy: 25, cz: 0, r: 2.1 },
    { cx: 7, cy: 25, cz: 1, r: 1.7 },
    { cx: 10, cy: 26, cz: 0, r: 1.3 },
  ];
  for (const p of puffs) {
    const cr = Math.ceil(p.r);
    for (let dx = -cr; dx <= cr; dx++) {
      for (let dy = -cr; dy <= cr; dy++) {
        for (let dz = -cr; dz <= cr; dz++) {
          const d = Math.sqrt(dx * dx + dy * dy * 1.3 + dz * dz);
          if (d <= p.r) {
            const mat =
              dy > 0 ? 'snow_block' : (dx + dz) % 2 === 0 ? 'white_concrete' : 'quartz_block';
            b.setIfEmpty(p.cx + dx, p.cy + dy, p.cz + dz, mat, {
              tip: 'Billowing white wool/snow steam plume',
            });
          }
        }
      }
    }
  }

  // Side boiler catwalks, copper steam manifolds & twin auxiliary brass lanterns
  for (const z of [-4, 4]) {
    for (let x = -17; x <= 2; x++) {
      b.set(x, 7, z, 'deepslate_slab', { half: 'top' });
      if (x % 4 === 0) b.set(x, 8, z, 'iron_bars');
    }
    b.set(-19, 6, z > 0 ? 2 : -2, 'lantern', { half: 'bottom' });
    b.set(22, 11, z > 0 ? 2 : -2, 'lantern', { half: 'bottom' });
  }
  // Trackside Steampunk Semaphore Signal Post (x = -21, z = 4, y = 1..10)
  for (let y = 1; y <= 9; y++) {
    b.set(-21, y, 4, y === 1 ? 'deepslate_bricks' : 'iron_bars');
  }
  b.set(-21, 9, 3, 'red_terracotta');
  b.set(-21, 9, 2, 'white_concrete');
  b.set(-21, 10, 4, 'soul_lantern', { half: 'bottom' });

  // --- PHASE 6: Engineer Cab Controls, Glowing Boiler Firebox & Tender Gear ---
  b.phase(6);
  b.fill(4, 6, -3, 9, 6, 3, 'deepslate_tiles', { role: 'floor' });
  // Roaring Boiler Firebox in front cab bulkhead (x = 3..4, y = 6..8, z = -1..1)
  b.set(3, 7, 0, 'lava', { tip: 'Glowing locomotive boiler firebox core' });
  b.set(4, 7, 0, 'iron_bars');
  b.set(4, 6, 0, 'campfire');
  b.set(4, 8, -1, 'redstone_lamp', { tip: 'Steam pressure gauge' });
  b.set(4, 8, 1, 'observer', { facing: 'east', tip: 'Boiler pressure regulator' });
  b.set(4, 9, 0, 'repeater', { facing: 'west', tip: 'Throttle quadrant lever' });
  // Engineer & Fireman seats + survival stations
  b.set(6, 7, -2, 'chair', { facing: 'west' });
  b.set(6, 7, 2, 'chair', { facing: 'west' });
  b.set(8, 7, -2, 'chest', { facing: 'east' });
  b.set(8, 7, 2, 'crafting_table');
  b.set(7, 7, 2, 'anvil');
  b.set(6, 13, 0, 'lantern', { half: 'top' });

  return b;
}

// ============================================================================
// 4. BRICTORA OCEAN SUPERYACHT (bric2_mega_yacht)
// ============================================================================
function buildMegaYacht(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'blackstone_bricks',
    wall: 'quartz_block',
    wallAlt: 'white_concrete',
    trim: 'deepslate_tiles',
    pillar: 'quartz_pillar',
    roof: 'quartz_block',
    roofStair: 'quartz_stairs',
    roofSlab: 'quartz_slab',
    floor: 'dark_oak_planks',
    glass: 'tinted_glass',
    fence: 'glass_pane',
    light: 'sea_lantern',
  });

  // Helper: sleek hydrodynamic half-beam width at coordinate x (-25 bow .. +23 stern) and hull level y (2..6)
  const hullHalfWidth = (x: number, y: number): number => {
    const bowTip = -20 - (y - 2); // Raked sharp bow: y=2 starts at -20, y=6 reaches -24!
    if (x < bowTip || x > 22) return -1;
    if (x <= -8) {
      const t = (x - bowTip) / (-8 - bowTip); // 0..1
      return Math.round(Math.pow(Math.max(0, t), 0.72) * 6);
    }
    if (x <= 16) return 6;
    // Transom gentle taper at stern (x = 17..22)
    return Math.max(4, Math.round(6 - (x - 16) * 0.3));
  };

  // --- PHASE 1: Turquoise Ocean Water Basin & Wake Foam ---
  b.phase(1);
  for (let x = -27; x <= 25; x++) {
    for (let z = -10; z <= 10; z++) {
      b.set(x, 0, z, (x + z) % 5 === 0 ? 'prismarine_bricks' : 'cyan_terracotta');
      const hw = hullHalfWidth(x, 2);
      if (hw >= 0 && Math.abs(z) <= hw) {
        b.set(x, 1, z, 'blackstone_bricks'); // Submerged keel
      } else {
        const isBowWave = x >= -24 && x <= -12 && Math.abs(Math.abs(z) - (hw + 2)) <= 0;
        const isSternWash = x >= 22 && Math.abs(z) <= 3 && (x + z) % 2 === 0;
        b.set(x, 1, z, isBowWave || isSternWash ? 'white_concrete' : 'water');
      }
    }
  }

  // --- PHASE 2: Raked Jet-Black/Gray Hull, Aft Swim Club & Teak Main Deck ---
  b.phase(2);
  for (let y = 2; y <= 6; y++) {
    for (let x = -24; x <= 22; x++) {
      // Stern steps down into open water-level Beach Club Swim Platform (x = 19..22 open above y = 3)
      if (x >= 19 && y >= 4) continue;
      if (x >= 17 && x <= 18 && y >= 5 && Math.abs(0) <= 3) {
        // Handled below for twin transom stairs
      }
      const hw = hullHalfWidth(x, y);
      if (hw < 0) continue;
      for (let z = -hw; z <= hw; z++) {
        const onHull = Math.abs(z) === hw || x === -20 - (y - 2) || (x === 22 && y <= 3) || (x === 18 && y >= 4);
        if (y === 6 && x <= 18) {
          // Teak Main Deck floor (dark_oak_planks) with crisp Smooth Quartz gunwale cap
          b.set(x, 6, z, onHull ? 'quartz_block' : 'dark_oak_planks', { role: onHull ? 'trim' : 'floor' });
        } else if (y === 3 && x >= 19) {
          // Teak Beach Club Swim Platform just above sea level!
          b.set(x, 3, z, Math.abs(z) === hw || x === 22 ? 'quartz_slab' : 'dark_oak_planks', {
            half: 'top',
            role: 'floor',
          });
        } else if (onHull) {
          let hullMat = y === 3 ? 'iron_block' : y >= 5 ? 'gray_concrete' : 'blackstone_bricks';
          // Underwater & hull side illuminated portholes
          if (y === 4 && x >= -10 && x <= 12 && x % 4 === 0 && Math.abs(z) === hw) {
            hullMat = 'sea_lantern';
          }
          b.set(x, y, z, hullMat, { exteriorWall: true });
        } else if (y === 2) {
          // Lower cabin sole inside hull
          b.set(x, 2, z, 'deepslate_tiles');
        }
      }
    }
  }
  // Twin curved Smooth Quartz transom stairs leading from Swim Platform (y=3) up to Main Aft Deck (y=6)
  for (const side of [-1, 1]) {
    for (let step = 0; step < 3; step++) {
      b.set(20 - step, 4 + step, side * 4, 'quartz_stairs', { facing: 'west' });
      b.set(20 - step, 4 + step, side * 5, 'quartz_block');
    }
  }

  // --- PHASE 3: 3 Tiered Smooth Quartz Sun Decks & Wraparound Tinted Glass ---
  b.phase(3);
  // DECK 1 SUPERSTRUCTURE: Main Salon (x = -11..13, y = 7..10, z = -5..5)
  for (let y = 7; y <= 9; y++) {
    for (let x = -11; x <= 13; x++) {
      // Raked forward salon nose (-11..-9)
      if (x < -9 + (y - 7)) continue;
      const hz = x <= -8 ? 4 : 5;
      for (let z = -hz; z <= hz; z++) {
        const onEdge = Math.abs(z) === hz || x === -9 + (y - 7) || x === 13;
        if (!onEdge) continue;
        if (x === 13 && Math.abs(z) <= 1 && y <= 8) continue; // Wide glass sliding aft salon doorway
        const isMullion = (x === -4 || x === 2 || x === 8 || x === 13) && Math.abs(z) === hz;
        b.set(x, y, z, isMullion ? 'quartz_block' : 'tinted_glass', { exteriorWall: true });
      }
    }
  }
  // Tier 2 Deck Slab (Owner's Upper Deck at y = 10, x = -10..16, z = -5..5)
  for (let x = -10; x <= 16; x++) {
    const hz = x <= -8 ? 4 : 5;
    for (let z = -hz; z <= hz; z++) {
      const onRim = Math.abs(z) === hz || x === -10 || x === 16;
      b.set(x, 10, z, onRim ? 'quartz_block' : 'dark_oak_planks', { role: onRim ? 'wall' : 'floor' });
    }
  }

  // DECK 2 SUPERSTRUCTURE: Owner's Sky Lounge (x = -6..10, y = 11..13, z = -4..4)
  for (let y = 11; y <= 13; y++) {
    for (let x = -6; x <= 10; x++) {
      if (x < -4 + (y - 11)) continue;
      for (let z = -4; z <= 4; z++) {
        const onEdge = Math.abs(z) === 4 || x === -4 + (y - 11) || x === 10;
        if (!onEdge) continue;
        if (x === 10 && Math.abs(z) <= 1 && y <= 12) continue; // Open to upper aft terrace
        const isPillar = (x === 0 || x === 6) && Math.abs(z) === 4;
        b.set(x, y, z, isPillar ? 'quartz_block' : 'tinted_glass', { exteriorWall: true });
      }
    }
  }
  // Tier 3 Deck Slab (Bridge & Flybridge Sundeck at y = 14, x = -4..13, z = -4..4)
  for (let x = -4; x <= 13; x++) {
    for (let z = -4; z <= 4; z++) {
      const onRim = Math.abs(z) === 4 || x === -4 || x === 13;
      b.set(x, 14, z, onRim ? 'quartz_block' : 'dark_oak_planks', { role: onRim ? 'wall' : 'floor' });
    }
  }

  // DECK 3 WHEELHOUSE BRIDGE (x = -3..5, y = 15..17, z = -3..3)
  for (let y = 15; y <= 17; y++) {
    for (let x = -3; x <= 5; x++) {
      if (x < -2 + Math.floor((y - 15) * 0.6)) continue;
      for (let z = -3; z <= 3; z++) {
        const onEdge = Math.abs(z) === 3 || x === -2 + Math.floor((y - 15) * 0.6) || x === 5;
        if (!onEdge) continue;
        if (x === 5 && z === 0 && y <= 16) continue;
        b.set(x, y, z, x === 2 && Math.abs(z) === 3 ? 'quartz_block' : 'tinted_glass', {
          exteriorWall: true,
        });
      }
    }
  }

  // Sculptural Swept Smooth-Quartz Fashion-Plate Fins tying all 3 decks together on both flanks
  for (const side of [-1, 1]) {
    for (let s = 0; s < 8; s++) {
      b.set(9 + Math.floor(s / 2), 7 + s, side * (s < 4 ? 5 : 4), 'quartz_stairs', { facing: 'west' });
    }
  }
  // Exterior aft deck staircases connecting Main Deck (6) -> Upper Deck (10) -> Sundeck (14)
  for (let s = 0; s < 4; s++) {
    b.set(14 - s, 7 + s, -3, 'quartz_stairs', { facing: 'east' });
    b.set(11 - s, 11 + s, 3, 'quartz_stairs', { facing: 'east' });
  }

  // --- PHASE 4: Cantilevered Flybridge Hardtop & Swept Radar Arch Mast ---
  b.phase(4);
  // Aerodynamic Flybridge Hardtop Canopy (x = -3..9, y = 18, z = -3..3)
  for (let x = -3; x <= 9; x++) {
    for (let z = -3; z <= 3; z++) {
      const edge = Math.abs(z) === 3 || x === -3 || x === 9;
      b.set(x, 18, z, edge ? 'quartz_slab' : 'quartz_block', { half: 'top', role: 'roof' });
    }
  }
  // Raked Radar Arch & Satellite Mast (x = 3..7, y = 19..24)
  for (let dy = 0; dy < 6; dy++) {
    const rx = 3 + Math.floor(dy * 0.6);
    b.set(rx, 19 + dy, 0, 'quartz_pillar', { axis: 'y' });
    if (dy === 2) {
      // Wide radar yardarm crossbar + twin white satellite radome domes
      b.fill(rx, 21, -3, rx, 21, 3, 'quartz_slab', { half: 'top' });
      b.set(rx, 22, -3, 'white_concrete', { tip: 'Starlink / SATCOM marine radome' });
      b.set(rx, 22, 3, 'white_concrete', { tip: 'Starlink / SATCOM marine radome' });
    }
    if (dy === 4) {
      // Open-array spinning marine radar scanner bar
      b.fill(rx, 23, -2, rx, 23, 2, 'iron_block');
    }
  }
  b.set(6, 24, 0, 'soul_lantern', { half: 'bottom', tip: 'Masthead anchor strobe' });

  // --- PHASE 5: Teak Lounges, Sundeck Jacuzzi, Glass Railings & Bow Helipad ---
  b.phase(5);
  // Foredeck stainless railings, anchor windlass & circular touch-and-go helipad inlay
  for (let x = -23; x <= -11; x++) {
    const hw = hullHalfWidth(x, 6);
    if (hw >= 1) {
      b.set(x, 7, -hw, 'iron_bars');
      b.set(x, 7, hw, 'iron_bars');
    }
  }
  b.set(-23, 7, 0, 'anvil', { tip: 'Bow anchor windlass capstan' });
  b.set(-24, 6, 0, 'chain');
  // Foredeck U-shaped sunpad lounge (x = -15..-13, z = -2..2, y = 7)
  b.fill(-15, 7, -2, -15, 7, 2, 'quartz_stairs', { facing: 'west' });
  b.set(-14, 7, 0, 'table');

  // Glass balustrade railings around Upper Deck (y = 11) and Sundeck (y = 15)
  for (let x = 11; x <= 16; x++) {
    b.setIfEmpty(x, 11, -5, 'glass_pane');
    b.setIfEmpty(x, 11, 5, 'glass_pane');
  }
  for (let z = -4; z <= 4; z++) {
    b.setIfEmpty(16, 11, z, 'glass_pane');
    b.setIfEmpty(13, 15, z, 'glass_pane');
  }

  // Sundeck Jacuzzi Plunge Pool (x = 9..12, y = 15, z = -2..2)
  b.hollowBox(9, 15, -2, 12, 15, 2, 'quartz_stairs');
  b.fill(10, 14, -1, 11, 14, 1, 'sea_lantern');
  b.fill(10, 15, -1, 11, 15, 1, 'water', { tip: 'Heated flybridge Jacuzzi spa' });

  // Aft Main Deck & Beach Club sun-loungers + stern ensign flag
  for (const lz of [-3, 0, 3]) {
    b.set(16, 7, lz, 'quartz_stairs', { facing: 'west' });
    b.set(17, 7, lz, 'carpet_cream');
  }
  b.set(21, 4, -2, 'quartz_stairs', { facing: 'west' });
  b.set(21, 4, 2, 'quartz_stairs', { facing: 'west' });
  b.set(22, 4, 0, 'iron_bars');
  b.set(22, 5, 0, 'banner_gold', { facing: 'east' });

  // --- PHASE 6: Luxury Salon, Owner's Suite & Helm Bridge Interiors ---
  b.phase(6);
  // Main Deck Grand Salon (y = 7, x = -7..11, z = -3..3)
  b.fill(-3, 7, -2, 5, 7, 2, 'carpet_blue');
  b.fill(0, 7, -1, 3, 7, 1, 'table');
  for (const tx of [0, 2]) {
    b.set(tx, 7, -2, 'chair', { facing: 'south' });
    b.set(tx, 7, 2, 'chair', { facing: 'north' });
  }
  b.set(-6, 7, -3, 'crafting_table');
  b.set(-6, 7, -2, 'furnace', { facing: 'east' });
  b.set(-6, 7, 2, 'chest', { facing: 'east' });
  b.set(-6, 7, 3, 'chest', { facing: 'east' });
  b.set(-5, 8, 0, 'painting', { facing: 'east' });
  b.set(2, 9, 0, 'sea_lantern');

  // Upper Deck Owner's Master Suite (y = 11, x = -2..8, z = -2..2)
  b.fill(1, 11, -2, 6, 11, 2, 'carpet_cream');
  b.set(0, 11, 0, 'bed_red', { facing: 'west' });
  b.set(0, 11, 1, 'bed_red', { facing: 'west' });
  b.set(-1, 11, -2, 'bookshelf');
  b.set(0, 11, -2, 'bookshelf');
  b.set(7, 11, -2, 'table');
  b.set(7, 11, 2, 'chair', { facing: 'north' });
  b.set(4, 13, 0, 'sea_lantern');

  // Wheelhouse Navigation Bridge (y = 15, x = -1..4, z = -2..2)
  b.set(0, 15, 0, 'observer', { facing: 'west', tip: 'Digital glass-bridge autopilot console' });
  b.set(0, 15, -1, 'redstone_lamp');
  b.set(0, 15, 1, 'redstone_lamp');
  b.set(2, 15, 0, 'chair', { facing: 'west', tip: 'Captain helm chair' });
  b.set(3, 15, -2, 'enchanting_table', { tip: 'Holo-chart navigation table' });

  return b;
}

// ============================================================================
// 5. BRICTORA RIGID STEAMPUNK ZEPPELIN (bric2_steampunk_zeppelin)
// ============================================================================
function buildSteampunkZeppelin(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'deepslate_bricks',
    wall: 'white_concrete',
    wallAlt: 'light_gray_concrete',
    trim: 'copper_warm',
    pillar: 'spruce_log',
    roof: 'red_terracotta',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    floor: 'spruce_planks',
    glass: 'amber_glass',
    fence: 'spruce_fence',
    light: 'lantern',
  });

  // --- PHASE 1: Mountain Crag Mooring Mast Pinnacle (x = -25..-20, y = 0..15) ---
  b.phase(1);
  b.cylinder(-23, 0, 0, 3.2, 2, 'cobbled_deepslate', false);
  b.cylinder(-23, 2, 0, 2.3, 4, 'deepslate_bricks', false);
  b.fill(-24, 6, -1, -22, 10, 1, 'tuff_bricks');
  for (let y = 11; y <= 16; y++) {
    b.set(-23, y, 0, y % 2 === 0 ? 'copper_warm' : 'iron_block');
  }
  b.set(-23, 17, 0, 'gold_block', { tip: 'Brass airship mooring cone' });
  // Bow mooring chain linking mast tip (y=17) to Zeppelin nose cone (-24, 21, 0)
  for (let y = 18; y <= 20; y++) {
    b.set(-24, y, 0, 'chain', { tip: 'High-tensile bow mooring cable' });
  }
  for (let y = 1; y <= 10; y++) {
    b.set(-21, y, 0, 'ladder', { facing: 'east' });
  }

  // --- PHASE 2: Underslung Spruce Passenger Cabin Gondola & Chain Rigging ---
  b.phase(2);
  // Boat-shaped spruce cabin hull (x = -9..8, y = 8..13, z = -3..3)
  for (let x = -9; x <= 8; x++) {
    const hz = x <= -8 || x >= 7 ? 2 : 3;
    for (let z = -hz; z <= hz; z++) {
      b.set(x, 8, z, Math.abs(z) === hz ? 'dark_oak_stairs' : 'dark_oak_planks', {
        facing: z < 0 ? 'south' : 'north',
      });
      b.set(x, 9, z, 'spruce_planks', { role: 'floor' });
    }
  }
  // Heavy chain suspension rigging connecting gondola roof (y = 13) up to Zeppelin belly keel (y = 15..16)
  for (const rx of [-7, -3, 1, 5]) {
    for (const rz of [-2, 2]) {
      for (let y = 13; y <= 16; y++) {
        b.set(rx, y, rz, 'chain', { tip: 'Underslung cabin suspension chain' });
      }
    }
  }
  // Central enclosed crew ladder trunk between cabin and airship keel (x = 0, z = 0)
  for (let y = 10; y <= 16; y++) {
    b.set(0, y, -1, 'spruce_log', { axis: 'y' });
    b.set(0, y, 0, 'ladder', { facing: 'south' });
  }

  // --- PHASE 3: Tapered Cigar-Shaped Ribbed Envelope & Cabin Windows ---
  b.phase(3);
  // Gondola spruce timber walls & panoramic amber/clear windows (y = 10..12)
  for (let x = -9; x <= 8; x++) {
    const hz = x <= -8 || x >= 7 ? 2 : 3;
    for (let y = 10; y <= 12; y++) {
      for (let z = -hz; z <= hz; z++) {
        const onPerim = Math.abs(z) === hz || x === -9 || x === 8;
        if (!onPerim) continue;
        const isPost = x === -9 || x === -6 || x === -2 || x === 2 || x === 6 || x === 8;
        if (y === 11 && (!isPost || (x === -9 && Math.abs(z) <= 1))) {
          b.set(x, y, z, x <= -7 ? 'glass_pane' : 'amber_glass', { exteriorWall: true });
        } else {
          b.set(x, y, z, isPost ? 'spruce_log' : 'spruce_planks', {
            role: isPost ? 'pillar' : 'wall',
            exteriorWall: true,
          });
        }
      }
    }
  }

  // Tapered Cigar-Shaped Rigid Dirigible Envelope (x = -24..24, center y = 22, z = 0, max R = 7.2)
  const hullRadiusAt = (x: number): number => {
    const u = x / 24; // -1..+1
    if (Math.abs(u) > 1) return 0;
    // Fuller forward tears, sleek tapered tail cone
    const shape = u < 0 ? Math.pow(1 - u * u, 0.52) : Math.pow(1 - u * u, 0.66);
    return 7.2 * shape;
  };

  const ribFrames = new Set([-18, -12, -6, 0, 6, 12, 18]);

  for (let x = -24; x <= 24; x++) {
    const r = hullRadiusAt(x);
    if (r < 0.8) {
      b.set(x, 22, 0, Math.abs(x) === 24 ? 'gold_block' : 'copper_warm', {
        tip: 'Brass dirigible nose/tail cone cap',
      });
      continue;
    }
    const cr = Math.ceil(r);
    const isRibRing = ribFrames.has(x);
    for (let dy = -cr; dy <= cr; dy++) {
      for (let dz = -cr; dz <= cr; dz++) {
        const dist = Math.sqrt(dy * dy + dz * dz);
        if (dist <= r + 0.35 && dist >= r - 0.95) {
          let mat = 'white_concrete';
          const isLongeron =
            (Math.abs(dy) <= 0.6 && Math.abs(dz) >= r - 1) ||
            (Math.abs(dz) <= 0.6 && Math.abs(dy) >= r - 1) ||
            Math.abs(Math.abs(dy) - Math.abs(dz)) <= 0.7;
          if (Math.abs(x) >= 22) {
            mat = 'copper_warm';
          } else if (isRibRing) {
            mat = isLongeron ? 'copper_warm' : 'deepslate_tiles';
          } else if (isLongeron) {
            mat = 'light_gray_concrete';
          } else if (((x + dy + dz) & 3) === 0) {
            mat = 'diorite';
          }
          b.set(x, 22 + dy, dz, mat, { exteriorWall: true });
        }
      }
    }
  }

  // --- PHASE 4: Cruciform Tail Fins & Gondola Roof Deck ---
  b.phase(4);
  // Gondola roof deck (y = 13)
  for (let x = -9; x <= 8; x++) {
    const hz = x <= -8 || x >= 7 ? 2 : 3;
    for (let z = -hz; z <= hz; z++) {
      if (x === 0 && z === 0) continue; // Ladder hatch
      b.set(x, 13, z, Math.abs(z) === hz ? 'spruce_slab' : 'dark_oak_planks', {
        half: 'bottom',
        role: 'roof',
      });
    }
  }

  // Cruciform 4-Fin Tail Empennage (x = 14..23)
  for (let x = 14; x <= 23; x++) {
    const span = Math.min(9, 4 + Math.floor((x - 13) * 0.7));
    const finMat = ((x >> 1) % 2 === 0) ? 'red_terracotta' : 'white_concrete';
    const r = Math.floor(hullRadiusAt(x));
    // Dorsal vertical tail fin (+Y) & Ventral rudder fin (-Y)
    for (let s = Math.max(1, r); s <= span; s++) {
      const isEdge = s === span || x === 23;
      if (22 + s <= 31) {
        b.set(x, 22 + s, 0, isEdge ? 'deepslate_tiles' : finMat);
      }
      if (s <= span - 1 && 22 - s >= 14) {
        b.set(x, 22 - s, 0, isEdge ? 'deepslate_tiles' : finMat);
      }
      // Port (-Z) & Starboard (+Z) horizontal elevator fins
      b.set(x, 22, -s, isEdge ? 'deepslate_slab' : finMat, { half: 'top' });
      b.set(x, 22, s, isEdge ? 'deepslate_slab' : finMat, { half: 'top' });
    }
  }

  // --- PHASE 5: Twin Outrigger Copper Propeller Nacelles & Navigation Beacons ---
  b.phase(5);
  for (const side of [-1, 1]) {
    const nz = side * 9;
    // Horizontal wing struts from Zeppelin hull (z = ±6..±8) out to engine pods
    for (const sx of [-2, 2]) {
      for (let z = 6; z <= 8; z++) {
        b.set(sx, 19, side * z, 'iron_bars');
        b.set(sx, 20, side * z, 'spruce_fence');
      }
    }
    // Copper & Basalt Engine Nacelle Pod (x = -3..3, y = 18..20, z = ±9)
    for (let x = -3; x <= 3; x++) {
      b.fill(x, 18, nz - 1, x, 20, nz + 1, x % 2 === 0 ? 'copper_warm' : 'basalt_pillar', { axis: 'x' });
    }
    b.set(4, 19, nz, 'glowstone', { tip: 'Aether-steam thruster exhaust' });
    b.set(-4, 19, nz, 'gold_block', { tip: 'Propeller spinner hub' });
    // 4-Blade Timber & Iron Airscrew Propeller at x = -4
    for (let d = 1; d <= 2; d++) {
      b.set(-4, 19 + d, nz, 'dark_oak_planks');
      b.set(-4, 19 - d, nz, 'dark_oak_planks');
      b.set(-4, 19, nz + d, 'dark_oak_planks');
      b.set(-4, 19, nz - d, 'dark_oak_planks');
    }
  }
  // Running lanterns & stern flight banner
  b.set(-9, 9, 0, 'lantern', { half: 'top' });
  b.set(8, 9, 0, 'lantern', { half: 'top' });
  b.set(23, 30, 0, 'soul_lantern', { half: 'bottom' });
  b.set(24, 22, 0, 'banner_red', { facing: 'east' });

  // --- PHASE 6: Airship Helm Bridge & Passenger Salon Interior ---
  b.phase(6);
  // Forward Pilot Bridge (x = -8..-6, y = 10)
  b.set(-8, 10, 0, 'observer', { facing: 'west', tip: 'Airship altitude & helm compass' });
  b.set(-7, 10, 0, 'chair', { facing: 'west' });
  b.set(-7, 10, -1, 'redstone_lamp');
  // Midships Passenger Salon (x = -5..2, y = 10)
  b.fill(-4, 10, -1, 2, 10, 1, 'carpet_red');
  b.set(-3, 10, -2, 'table');
  b.set(-4, 10, -2, 'chair', { facing: 'east' });
  b.set(-2, 10, -2, 'chair', { facing: 'west' });
  b.set(-3, 10, 2, 'bookshelf');
  b.set(-2, 10, 2, 'bookshelf');
  // Aft Crew Quarters (x = 3..7, y = 10)
  b.set(6, 10, -2, 'bed_red', { facing: 'east' });
  b.set(6, 10, 2, 'chest', { facing: 'north' });
  b.set(5, 10, 2, 'crafting_table');
  b.set(4, 10, 2, 'furnace', { facing: 'north' });
  b.set(-4, 12, 0, 'lantern', { half: 'top' });
  b.set(4, 12, 0, 'lantern', { half: 'top' });

  return b;
}

// ============================================================================
// 6. BRICTORA STRIPED TEARDROP HOT AIR BALLOON (bric2_hot_air_balloon)
// ============================================================================
function buildHotAirBalloon(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'mud_bricks',
    wall: 'acacia_planks',
    wallAlt: 'prismarine_bricks',
    trim: 'spruce_log',
    pillar: 'spruce_fence',
    roof: 'white_concrete',
    roofStair: 'quartz_stairs',
    roofSlab: 'quartz_slab',
    floor: 'spruce_planks',
    glass: 'cyan_glass',
    fence: 'spruce_fence',
    light: 'lantern',
  });
  const rng = createRng(meta.seed);

  // --- PHASE 1: Meadow Launch Pad & Tether Anchor Stakes ---
  b.phase(1);
  for (let x = -7; x <= 7; x++) {
    for (let z = -7; z <= 7; z++) {
      const d = Math.sqrt(x * x + z * z);
      if (d <= 7.2) {
        b.set(x, 0, z, d <= 3.6 ? 'dirt' : rng.chance(0.25) ? 'moss_block' : 'grass_block');
      }
    }
  }
  for (const [sx, sz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]] as [number, number][]) {
    b.set(sx, 1, sz, 'spruce_fence');
    b.set(sx, 2, sz, 'lantern', { half: 'bottom' });
  }
  // Meadow wildflowers
  for (const [fx, fz, fm] of [[-4, 2, 'flower_gold'], [4, -2, 'flower_blue'], [2, 5, 'flower_red']] as [number, number, string][]) {
    b.set(fx, 1, fz, fm);
  }

  // --- PHASE 2: Woven Mud-Brick & Acacia Gondola + Tether Chains ---
  b.phase(2);
  // Floating explorer gondola basket (x = -2..2, z = -2..2, y = 4..6)
  b.fill(-2, 4, -2, 2, 4, 2, 'mud_bricks', { role: 'foundation' });
  b.hollowBox(-2, 5, -2, 2, 6, 2, 'acacia_planks', { role: 'wall', exteriorWall: true });
  for (const [cx, cz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]] as [number, number][]) {
    b.set(cx, 5, cz, 'mud_bricks');
    b.set(cx, 6, cz, 'mud_bricks');
    // Rigging chains up from gondola corners to burner ring (y = 7..13)
    for (let y = 7; y <= 13; y++) {
      b.set(cx, y, cz, 'chain', { tip: 'Gondola suspension rigging chain' });
    }
  }
  // Mooring chains down to ground anchor posts
  for (const [mx, mz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]] as [number, number][]) {
    b.set(mx, 2, mz, 'chain');
    b.set(mx, 3, mz, 'chain');
  }
  // Iron Burner Frame Ring & Roaring Flame Throat (y = 12..14)
  b.hollowBox(-2, 13, -2, 2, 13, 2, 'iron_bars');
  b.set(0, 12, 0, 'campfire', { tip: 'Hot air balloon gas burner' });
  b.set(0, 13, 0, 'glowstone', { tip: 'Glowing burner throat core' });
  b.set(0, 14, 0, 'amber_glass');

  // --- PHASE 3: Vertically Striped Cyan/Prismarine/White Teardrop Balloon Envelope ---
  b.phase(3);
  const profile = (y: number): number => {
    // y in 14..38 (height = 25 blocks)
    if (y < 14 || y > 38) return 0;
    const t = (y - 14) / 24; // 0 = throat, 1 = crown
    if (t < 0.45) {
      // Smoothly flaring teardrop waist
      return 2.4 + Math.pow(t / 0.45, 0.78) * 6.8;
    }
    // Broad rounded upper dome curving to crown
    const u = (t - 0.45) / 0.55;
    return 9.2 * Math.sqrt(Math.max(0, 1 - u * u));
  };

  for (let y = 14; y <= 38; y++) {
    const r = profile(y);
    const cr = Math.ceil(r);
    for (let dx = -cr; dx <= cr; dx++) {
      for (let dz = -cr; dz <= cr; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= r + 0.35 && d >= r - 1.05) {
          // 12 vertical gores cycling white / cyan / prismarine
          const angle = Math.atan2(dz, dx) + Math.PI;
          const gore = Math.floor((angle / (Math.PI * 2)) * 12) % 3;
          let mat = gore === 0 ? 'white_concrete' : gore === 1 ? 'prismarine_bricks' : 'cyan_glass';
          // Decorative equatorial gold & dark-oak compression belly band
          if (y === 24 || y === 25) {
            mat = y === 24 ? 'gold_block' : 'prismarine_bricks';
          } else if (y === 14) {
            mat = 'mud_bricks';
          } else if (y >= 37) {
            mat = 'white_concrete';
          }
          b.set(dx, y, dz, mat, { exteriorWall: true });
        }
      }
    }
  }

  // --- PHASE 4: Crown Vent Cap & Interior Thermal Glow ---
  b.phase(4);
  b.cylinder(0, 38, 0, 2.2, 1, 'prismarine_bricks', false);
  b.set(0, 39, 0, 'gold_block', { tip: 'Crown parachute vent finial' });
  b.set(0, 40, 0, 'lantern', { half: 'bottom' });
  // Internal shroomlight warm glow inside the teardrop envelope
  for (const ly of [18, 22, 27, 32]) {
    b.set(0, ly, 0, 'glowstone', { tip: 'Internal balloon envelope glow' });
  }

  // --- PHASE 5: Sandbags, Hanging Lanterns & Bunting Pennants ---
  b.phase(5);
  for (const [bx, bz] of [[-3, 0], [3, 0], [0, -3], [0, 3]] as [number, number][]) {
    b.set(bx, 5, bz, 'barrel', { tip: 'Ballast sandbag crate' });
    b.set(bx, 4, bz, 'lantern', { half: 'top' });
  }
  // Bunting flags ringing the equatorial belt at y = 23
  for (const [px, pz] of [[-9, 0], [9, 0], [0, -9], [0, 9]] as [number, number][]) {
    b.set(px, 23, pz, 'banner_gold', { facing: px < 0 ? 'west' : px > 0 ? 'east' : pz < 0 ? 'north' : 'south' });
  }

  // --- PHASE 6: Explorer Gondola Survival Interior ---
  b.phase(6);
  b.set(-1, 5, -1, 'chest', { facing: 'south' });
  b.set(1, 5, -1, 'crafting_table');
  b.set(-1, 5, 1, 'barrel');
  b.set(1, 5, 1, 'furnace', { facing: 'north' });
  b.set(0, 5, 0, 'carpet_gold');
  b.set(0, 6, 2, 'ladder', { facing: 'north' });
  b.set(0, 5, 2, 'ladder', { facing: 'north' });
  b.set(0, 4, 2, 'trapdoor', { half: 'bottom' });

  return b;
}

// ============================================================================
// 7. ORBITAL SUPER DESTROYER FRIGATE (bric2_super_destroyer_ship)
// ============================================================================
function buildSuperDestroyerShip(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'deepslate_tiles',
    wall: 'tuff_bricks',
    wallAlt: 'gray_concrete',
    trim: 'gold_block',
    pillar: 'basalt_pillar',
    roof: 'deepslate_bricks',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    floor: 'deepslate_tiles',
    glass: 'cyan_glass',
    fence: 'iron_bars',
    light: 'sea_lantern',
  });

  // --- PHASE 1: Mountain Crag Drop Beacon Pad (below hovering frigate) ---
  b.phase(1);
  for (let x = -8; x <= 8; x++) {
    for (let z = -8; z <= 8; z++) {
      const d = Math.sqrt(x * x + z * z);
      if (d <= 8.2) {
        const ring = Math.abs(d - 5.5) < 0.8;
        b.set(x, 0, z, ring ? 'gold_block' : d < 2.2 ? 'sea_lantern' : 'cobbled_deepslate');
      }
    }
  }
  b.set(0, 1, 0, 'soul_lantern', { half: 'bottom', tip: 'Orbital drop-pod targeting beacon' });
  for (const [bx, bz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]] as [number, number][]) {
    b.set(bx, 1, bz, 'deepslate_bricks');
    b.set(bx, 2, bz, 'redstone_lamp');
  }

  // --- PHASE 2: Ventral Keel, Hangar Bay & Split Forward Bow-Wings (hovering y = 13..18) ---
  b.phase(2);
  // Wing half-span tapers from sharp forward mandibles (x = -26) back to broad aft drive hull (x = 18)
  const shipHalfWidth = (x: number): number => {
    if (x < -26 || x > 20) return -1;
    if (x <= 12) {
      const t = (x + 26) / 38; // 0..1
      return Math.round(2 + t * 11);
    }
    // Slight inward stern notch
    return Math.round(13 - (x - 12) * 0.65);
  };

  for (let x = -26; x <= 20; x++) {
    const hw = shipHalfWidth(x);
    if (hw < 0) continue;
    for (let z = -hw; z <= hw; z++) {
      // Split twin forward bow-mandibles gap (x = -26..-13, |z| <= 1)
      if (x <= -13 && Math.abs(z) <= 1) continue;
      // Ventral keel hull floor (y = 14)
      const isEdge = Math.abs(z) === hw;
      b.set(x, 14, z, isEdge ? 'deepslate_tiles' : Math.abs(z) <= 3 && x >= -10 ? 'gray_concrete' : 'deepslate_bricks');
      // Slightly deeper central dorsal/ventral keel spine (y = 13)
      if (Math.abs(z) <= 4 && x >= -12 && x <= 14) {
        b.set(x, 13, z, x % 5 === 0 ? 'basalt_pillar' : 'deepslate_tiles');
      }
      // Subtle gold ventral warning stripe
      if (Math.abs(z) === hw - 1 && x >= -18 && x <= 14) {
        b.set(x, 14, z, 'gold_block');
      }
    }
  }

  // --- PHASE 3: Angular Gunmetal Armored Superstructure & Gold Wing Stripes ---
  b.phase(3);
  for (let x = -26; x <= 20; x++) {
    const hw = shipHalfWidth(x);
    if (hw < 0) continue;
    for (let z = -hw; z <= hw; z++) {
      if (x <= -13 && Math.abs(z) <= 1) continue;
      const isOuter = Math.abs(z) === hw || x === -26 || x === 20;
      const isGoldStripe =
        (Math.abs(z) === hw - 1 && x >= -24 && x <= 16) ||
        (Math.abs(z) === hw - 2 && x >= -8 && x <= 12 && (x % 4 < 2));

      // Main hull armored deck slab (y = 15..16)
      if (isOuter || x >= -10) {
        b.set(x, 15, z, isOuter ? 'deepslate_tiles' : 'tuff_bricks', { exteriorWall: true });
      }
      if (Math.abs(z) <= hw - 1 || isOuter) {
        const topMat = isGoldStripe
          ? 'gold_block'
          : Math.abs(z) <= 3
          ? 'gray_concrete'
          : isOuter
          ? 'deepslate_tiles'
          : 'tuff_bricks';
        b.set(x, 16, z, topMat, { exteriorWall: true });
      }
      // Raised upper armored dorsal spine (x = -12..16, |z| <= 4, y = 17..18)
      if (x >= -12 && x <= 16 && Math.abs(z) <= Math.min(4, hw - 2)) {
        const spineEdge = Math.abs(z) === 4 || x === -12;
        b.set(x, 17, z, spineEdge ? 'deepslate_tiles' : 'tuff_bricks', { exteriorWall: true });
        if (Math.abs(z) <= 3 && x >= -9 && x <= 15) {
          b.set(x, 18, z, Math.abs(z) === 3 ? 'gray_concrete' : 'deepslate_bricks', { exteriorWall: true });
        }
      }
    }
  }

  // Forward twin sensor prongs / railgun muzzles inside bow split (x = -27..-22, z = ±2)
  for (const side of [-1, 1]) {
    b.fill(-27, 15, side * 2, -23, 15, side * 2, 'iron_block');
    b.set(-28, 15, side * 2, 'sea_lantern', { tip: 'Forward railgun accelerator coil' });
  }

  // --- PHASE 4: Dorsal Command T-Bridge Tower & Comms Array ---
  b.phase(4);
  // Swept bridge pedestal (x = 3..11, y = 19..24, z = -2..2)
  for (let y = 19; y <= 24; y++) {
    const xMin = 3 + Math.floor((y - 19) * 0.5);
    b.fill(xMin, y, -2, 11, y, 2, y === 21 ? 'gold_block' : 'deepslate_tiles', { exteriorWall: true });
  }
  // Wide T-Bridge Observation Head (x = 5..12, y = 25..27, z = -6..6)
  b.fill(5, 25, -6, 12, 27, 6, 'deepslate_bricks', { exteriorWall: true });
  for (let z = -5; z <= 5; z++) {
    b.set(5, 26, z, Math.abs(z) === 3 ? 'deepslate_tiles' : 'cyan_glass', { tip: 'Panoramic command bridge viewport' });
  }
  b.fill(5, 28, -5, 11, 28, 5, 'deepslate_slab', { half: 'bottom' });
  // Dorsal comms spires & radar fins
  for (const sz of [-3, 3]) {
    for (let y = 28; y <= 32; y++) {
      b.set(9, y, sz, 'iron_bars');
    }
    b.set(9, 33, sz, 'sea_lantern', { tip: 'Orbital uplink transponder' });
  }

  // --- PHASE 5: Quad Glowing Cyan Plasma Engine Thrusters & Dorsal Turrets ---
  b.phase(5);
  for (const tz of [-6, -2, 2, 6]) {
    const r = Math.abs(tz) === 2 ? 2.1 : 1.5;
    b.cylinder(19, 14, tz, r, 1, 'deepslate_tiles', false);
    // Rotate engine glow ring vertically facing stern (+X)
    const ir = Math.round(r);
    for (let dy = -ir; dy <= ir; dy++) {
      for (let dz = -ir; dz <= ir; dz++) {
        if (dy * dy + dz * dz <= r * r) {
          b.set(19, 16 + dy, tz + dz, 'deepslate_tiles');
          b.set(20, 16 + dy, tz + dz, Math.abs(dy) <= 1 && Math.abs(dz) <= 1 ? 'sea_lantern' : 'cyan_glass', {
            tip: 'FTL plasma thruster exhaust',
          });
          if (Math.abs(dy) === 0 && Math.abs(dz) === 0) {
            b.set(21, 16, tz, 'cyan_glass');
          }
        }
      }
    }
  }
  // Dorsal Heavy Broadside Turrets
  for (const [tx, tz] of [[-12, -5], [-12, 5], [-2, -8], [-2, 8]] as [number, number][]) {
    b.fill(tx, 17, tz - 1, tx + 2, 17, tz + 1, 'gray_concrete');
    b.set(tx - 1, 17, tz, 'iron_block');
    b.set(tx - 2, 17, tz, 'iron_bars');
  }
  // Ventral hellpod launch glow tube
  b.set(0, 12, 0, 'cyan_glass');
  b.set(0, 13, 0, 'sea_lantern');

  // --- PHASE 6: Internal Command Bridge & Armory ---
  b.phase(6);
  b.clear(6, 26, -4, 10, 26, 4);
  b.set(7, 26, 0, 'enchanting_table', { tip: 'Galactic tactical holomap table' });
  b.set(9, 26, -3, 'chest', { facing: 'west' });
  b.set(9, 26, 3, 'chest', { facing: 'west' });
  b.set(10, 26, 0, 'chair', { facing: 'west' });
  b.set(8, 27, 0, 'sea_lantern');

  return b;
}

// ============================================================================
// 8. BRICTORA NORSE DRAGON LONGSHIP (bric2_viking_drakkar_ship)
// ============================================================================
function buildVikingDrakkarShip(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'dark_oak_planks',
    wall: 'spruce_planks',
    wallAlt: 'oak_planks',
    trim: 'dark_oak_log',
    pillar: 'spruce_log',
    roof: 'red_terracotta',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    floor: 'oak_planks',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    light: 'lantern',
  });

  // --- PHASE 1: Fjord Ocean Water Basin & Wake ---
  b.phase(1);
  for (let x = -22; x <= 22; x++) {
    for (let z = -9; z <= 9; z++) {
      b.set(x, 0, z, (x + z) % 4 === 0 ? 'andesite' : 'cyan_terracotta');
      const hw = Math.abs(x) <= 16 ? Math.round(3.6 * Math.sqrt(Math.max(0, 1 - Math.pow(x / 16, 2)))) : -1;
      if (hw >= 0 && Math.abs(z) <= hw - 1) {
        b.set(x, 1, z, 'dark_oak_planks'); // Submerged keel
      } else {
        const isFoam = Math.abs(x) <= 17 && Math.abs(Math.abs(z) - (hw + 1)) === 0;
        b.set(x, 1, z, isFoam ? 'white_concrete' : 'water');
      }
    }
  }

  // --- PHASE 2: Slender Clinker-Built Curved Spruce Drakkar Hull ---
  b.phase(2);
  const hullHW = (x: number): number => {
    if (Math.abs(x) > 16) return -1;
    const t = Math.abs(x) / 16;
    return Math.max(0, Math.round(4.0 * Math.pow(Math.max(0, 1 - t * t), 0.68)));
  };

  for (let x = -16; x <= 16; x++) {
    const hw = hullHW(x);
    const sheerLift = Math.floor(Math.pow(Math.abs(x) / 16, 2.2) * 3);
    for (let z = -hw; z <= hw; z++) {
      // Keel floor
      b.set(x, 2 + Math.floor(sheerLift * 0.5), z, Math.abs(z) === hw ? 'dark_oak_planks' : 'oak_planks', {
        role: 'floor',
      });
      // Swept gunwale planks rising gracefully toward bow & stern
      if (Math.abs(z) === hw || Math.abs(x) >= 15) {
        b.set(x, 3 + sheerLift, z, 'spruce_planks', { exteriorWall: true });
        if (sheerLift >= 1) {
          b.set(x, 2 + sheerLift, z, 'dark_oak_planks', { exteriorWall: true });
        }
      }
    }
    // Cross-deck rower thwarts (benches) every 3 blocks
    if (Math.abs(x) <= 11 && x % 3 === 0) {
      for (let z = -hw + 1; z <= hw - 1; z++) {
        b.set(x, 3, z, 'spruce_slab', { half: 'bottom' });
      }
    }
  }

  // --- PHASE 3: Upturned Carved Dragon-Head Prow (-X) & Spiral Tail Stern (+X) ---
  b.phase(3);
  // Fierce Carved Norse Dragon Neck & Head at West Bow (-16..-21)
  const dragonNeck: [number, number][] = [
    [-16, 5], [-17, 6], [-18, 7], [-18, 8], [-19, 9], [-19, 10], [-19, 11],
    [-20, 11], [-21, 11], [-22, 11], // Snout
  ];
  for (const [dx, dy] of dragonNeck) {
    b.set(dx, dy, 0, dy >= 10 ? 'dark_oak_planks' : 'spruce_log', { axis: 'y' });
  }
  b.set(-20, 12, 0, 'gold_block', { tip: 'Dragon brow crest & gilded eye' });
  b.set(-19, 12, 0, 'dark_oak_stairs', { facing: 'west' });
  b.set(-21, 10, 0, 'oak_slab', { half: 'top', tip: 'Dragon open jaw & fangs' });
  b.set(-18, 12, 0, 'spruce_fence', { tip: 'Carved dragon horn' });
  b.set(-20, 11, -1, 'lantern', { half: 'top' });

  // Curled Spiral Dragon Tail at East Stern (+16..+20)
  const tailCurve: [number, number][] = [
    [16, 5], [17, 6], [18, 7], [18, 8], [19, 9], [19, 10], [18, 11], [17, 11], [16, 10],
  ];
  for (const [tx, ty] of tailCurve) {
    b.set(tx, ty, 0, ty >= 10 ? 'gold_block' : 'dark_oak_planks');
  }
  // Starboard side steering rudder oar at stern
  b.set(14, 4, 3, 'spruce_fence');
  b.set(14, 3, 4, 'dark_oak_planks');
  b.set(14, 2, 4, 'dark_oak_planks');

  // --- PHASE 4: Single Spruce Mast & Billowing Red-and-White Striped Square Sail ---
  b.phase(4);
  for (let y = 3; y <= 23; y++) {
    b.set(0, y, 0, 'spruce_log', { axis: 'y', tip: 'Main drakkar mast' });
  }
  b.set(0, 24, 0, 'gold_block');
  b.set(1, 24, 0, 'banner_red', { facing: 'east' });

  // Horizontal Yardarm Spar at y = 21 (z = -8..8)
  for (let z = -8; z <= 8; z++) {
    b.set(-1, 21, z, 'dark_oak_log', { axis: 'z' });
    b.set(-1, 9, z, 'dark_oak_fence'); // Lower boom rail
  }

  // Billowing Curved Red-and-White Striped Square Sail (y = 9..20, z = -7..7)
  for (let y = 9; y <= 20; y++) {
    const v = (y - 9) / 11; // 0..1
    const billow = Math.round(Math.sin(v * Math.PI) * 3.8);
    for (let z = -7; z <= 7; z++) {
      const hTaper = Math.round(Math.pow(z / 7, 2) * 1.1);
      const sx = -1 - Math.max(0, billow - hTaper);
      const stripeMat = Math.floor((z + 7) / 2) % 2 === 0 ? 'red_terracotta' : 'white_concrete';
      b.set(sx, y, z, stripeMat, { tip: 'Billowing striped Viking wool sail' });
    }
  }

  // --- PHASE 5: Row of Painted Round Gunwale Shields, Oars & Rigging Stays ---
  b.phase(5);
  const shieldColors = ['red_terracotta', 'gold_block', 'cyan_terracotta', 'white_concrete'];
  for (let x = -10; x <= 10; x += 2) {
    const hw = hullHW(x);
    if (hw < 2) continue;
    const color = shieldColors[((x + 10) / 2) % shieldColors.length];
    b.set(x, 4, -hw - 1, color, { tip: 'Norse painted round shield' });
    b.set(x, 4, hw + 1, color, { tip: 'Norse painted round shield' });
    // Sweeping wooden oars dipping into the fjord
    if (Math.abs(x) <= 8 && x % 4 === 0) {
      b.set(x, 2, -hw - 2, 'spruce_fence');
      b.set(x, 2, hw + 2, 'spruce_fence');
    }
  }
  // Forestay & backstay rigging chains
  for (let s = 0; s < 5; s++) {
    b.set(-14 + s * 3, 6 + s * 3, 0, 'chain');
    b.set(14 - s * 3, 6 + s * 3, 0, 'chain');
  }
  b.set(-13, 5, 0, 'lantern', { half: 'bottom' });
  b.set(13, 5, 0, 'lantern', { half: 'bottom' });

  // --- PHASE 6: Raider Cargo Hold, Supply Barrels & Weapon Rack ---
  b.phase(6);
  b.set(-6, 3, 0, 'chest', { facing: 'south' });
  b.set(-5, 3, 0, 'barrel');
  b.set(5, 3, 0, 'chest', { facing: 'north' });
  b.set(6, 3, 0, 'crafting_table');
  b.set(8, 3, 0, 'campfire', { tip: 'Shipboard braziers / provision hearth' });
  b.set(-8, 3, 0, 'bed_red', { facing: 'west' });

  return b;
}

// ============================================================================
// 9. BRICTORA CYBERPUNK NEON TOWER (bric2_cyberpunk_billboard_tower)
// ============================================================================
function buildCyberpunkBillboardTower(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'deepslate_tiles',
    wall: 'deepslate_bricks',
    wallAlt: 'diorite',
    trim: 'gray_concrete',
    pillar: 'basalt_pillar',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    floor: 'andesite',
    glass: 'tinted_glass',
    fence: 'iron_bars',
    light: 'soul_lantern',
  });

  // --- PHASE 1: Urban Asphalt Street Plaza & Curb ---
  b.phase(1);
  for (let x = -11; x <= 11; x++) {
    for (let z = -10; z <= 10; z++) {
      const isSidewalk = Math.abs(x) <= 8 && Math.abs(z) <= 7;
      b.set(x, 0, z, isSidewalk ? 'andesite' : 'blackstone_bricks');
    }
  }
  // Street curb bollards & glowing drain grates
  for (const sx of [-9, 9]) {
    for (let z = -7; z <= 7; z += 4) {
      b.set(sx, 1, z, 'iron_bars');
      b.set(sx, 2, z, 'soul_lantern', { half: 'bottom' });
    }
  }

  // --- PHASE 2: Brutalist Concrete Podium & 7 Internal Floor Plates ---
  b.phase(2);
  b.fill(-7, 1, -6, 7, 4, 6, 'deepslate_tiles', { role: 'foundation' });
  b.clear(-5, 1, -4, 5, 3, 4);
  for (let floor = 1; floor <= 7; floor++) {
    const fy = floor * 4 + 1; // y = 5, 9, 13, 17, 21, 25, 29
    b.fill(-6, fy, -5, 6, fy, 5, 'andesite', { role: 'floor' });
    // Cantilevered brutalist ribbed concrete floor ledge wrapping the tower slab
    for (let x = -7; x <= 7; x++) {
      b.set(x, fy, 6, 'deepslate_slab', { half: 'top' });
      b.set(x, fy, -6, 'deepslate_slab', { half: 'top' });
    }
    for (let z = -5; z <= 5; z++) {
      b.set(-7, fy, z, 'deepslate_slab', { half: 'top' });
      b.set(7, fy, z, 'deepslate_slab', { half: 'top' });
    }
  }

  // --- PHASE 3: Deepslate/Calcite Skyscraper Slab & Vertical Amber/Cyan Light Spine ---
  b.phase(3);
  for (let y = 5; y <= 29; y++) {
    for (let x = -6; x <= 6; x++) {
      for (let z = -5; z <= 5; z++) {
        const onShell = x === -6 || x === 6 || z === -5 || z === 5;
        if (!onShell) continue;
        // Street-level lobby double doorway
        if (z === 5 && Math.abs(x) <= 1 && y <= 3) continue;
        const isCorner = Math.abs(x) === 6 && Math.abs(z) === 5;
        const isSpine = z === 5 && Math.abs(x) <= 1;
        const isWindowBand = (y % 4 === 2 || y % 4 === 3) && !isCorner;

        if (isSpine) {
          // Glowing alternating vertical Amber & Cyan cyberpunk light spine!
          const spineMat = x === 0 ? (y % 3 === 0 ? 'sea_lantern' : 'cyan_glass') : (y % 2 === 0 ? 'glowstone' : 'amber_glass');
          b.set(x, y, z, spineMat, { tip: 'Vertical cyberpunk neon light spine' });
        } else if (isCorner) {
          b.set(x, y, z, 'basalt_pillar', { axis: 'y', exteriorWall: true });
        } else if (isWindowBand) {
          const lit = ((x * 7 + y * 3 + z) & 3) === 0;
          b.set(x, y, z, lit ? 'amber_glass' : 'tinted_glass', { exteriorWall: true });
        } else {
          // Contrasting calcite/diorite brutalist slab bands on deepslate core
          const bandMat = Math.abs(x) >= 3 && Math.abs(x) <= 5 ? 'diorite' : 'deepslate_bricks';
          b.set(x, y, z, bandMat, { exteriorWall: true });
        }
      }
    }
  }
  // Ground-floor glowing lobby portal frame
  b.clear(-1, 1, 5, 1, 3, 5);
  b.fill(-2, 4, 6, 2, 4, 6, 'cyan_glass');
  b.set(-2, 1, 6, 'sea_lantern');
  b.set(2, 1, 6, 'sea_lantern');

  // --- PHASE 4: Slanted Rooftop LED Billboard Frame & Mechanical Penthouse ---
  b.phase(4);
  b.fill(-7, 30, -6, 7, 30, 6, 'deepslate_tiles', { role: 'roof' });
  // Mechanical roof elevator core at back
  b.fill(-5, 31, -4, 1, 34, -1, 'gray_concrete');
  b.set(-2, 35, -2, 'iron_bars');
  b.set(-2, 36, -2, 'iron_bars');
  b.set(-2, 37, -2, 'redstone_lamp');

  // Monumental Slanted Rooftop LED Billboard facing South (+Z) (y = 31..40, x = -6..6)
  for (let row = 0; row <= 8; row++) {
    const by = 31 + row;
    const bz = 5 - Math.floor(row / 3); // Slants dramatically backward
    for (let x = -6; x <= 6; x++) {
      const isFrame = x === -6 || x === 6 || row === 0 || row === 8;
      if (isFrame) {
        b.set(x, by, bz, 'deepslate_tiles', { tip: 'Steel billboard truss frame' });
      } else {
        // Vibrant LED pixel-art neon display
        const mat =
          row === 4 && Math.abs(x) <= 4
            ? 'sea_lantern'
            : (x + row) % 4 === 0
            ? 'glowstone'
            : row >= 5
            ? 'cyan_glass'
            : 'amber_glass';
        b.set(x, by, bz, mat, { tip: 'Slanted rooftop LED billboard panel' });
      }
    }
    // Rear steel truss support struts
    if (row % 2 === 0 && row > 0) {
      b.set(-5, by - 1, bz - 1, 'iron_bars');
      b.set(5, by - 1, bz - 1, 'iron_bars');
    }
  }

  // --- PHASE 5: Side Neon Blade Signs, Alley Pipes & AC Condenser Units ---
  b.phase(5);
  // Projecting Vertical Cyan/Gold Neon Blade Sign on West Facade (x = -8, y = 10..23, z = 4)
  for (let y = 10; y <= 23; y++) {
    b.set(-7, y, 4, y % 4 === 0 ? 'iron_bars' : 'deepslate_tiles');
    b.set(-8, y, 4, y % 3 === 0 ? 'glowstone' : 'cyan_glass', { tip: 'Projecting cyberpunk neon blade sign' });
  }
  // Exposed exterior coolant conduit pipes running up East facade (x = 7)
  for (let y = 1; y <= 28; y++) {
    b.set(7, y, -3, y % 5 === 0 ? 'copper_warm' : 'iron_bars');
    b.set(7, y, -1, 'copper_block');
  }
  // Stacked exterior AC units along concrete ledges
  for (const [ax, ay, az] of [[-7, 10, 0], [-7, 18, -2], [7, 14, 2], [7, 22, 1]] as [number, number, number][]) {
    b.set(ax, ay, az, 'andesite');
    b.set(ax, ay, az + 1, 'iron_bars');
  }

  // --- PHASE 6: Lobby Reception, Server Core & Rooftop Bar ---
  b.phase(6);
  // Ground Lobby (y = 1)
  b.fill(-3, 1, -1, 3, 1, 2, 'carpet_blue');
  b.set(0, 1, -2, 'crafting_table');
  b.set(-1, 1, -2, 'observer', { facing: 'south' });
  b.set(1, 1, -2, 'redstone_lamp');
  // Elevator ladder shaft connecting all 7 stories up to rooftop penthouse
  for (let y = 1; y <= 31; y++) {
    b.set(4, y, -4, 'ladder', { facing: 'south' });
  }
  // Mid-tower cyber server racks (y = 14) & penthouse executive bed (y = 26)
  for (const sx of [-4, -2, 0]) {
    b.set(sx, 14, -3, 'blast_furnace', { facing: 'south' });
    b.set(sx, 15, -3, 'observer', { facing: 'south' });
  }
  b.set(-3, 26, -3, 'bed_red', { facing: 'north' });
  b.set(2, 26, -3, 'chest', { facing: 'south' });
  b.set(0, 26, 0, 'table');
  b.set(0, 28, 0, 'sea_lantern');

  return b;
}

// ============================================================================
// 10. BRICTORA STREET-CORNER RAMEN SHOP (bric2_cyber_ramen_restaurant)
// ============================================================================
function buildCyberRamenRestaurant(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'cobbled_deepslate',
    wall: 'bricks',
    wallAlt: 'deepslate_bricks',
    trim: 'deepslate_tiles',
    pillar: 'basalt_pillar',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    floor: 'andesite',
    glass: 'amber_glass',
    fence: 'iron_bars',
    light: 'lantern',
  });

  // --- PHASE 1: Urban Corner Sidewalk & Wet Asphalt Curb ---
  b.phase(1);
  for (let x = -11; x <= 11; x++) {
    for (let z = -10; z <= 10; z++) {
      const isRoad = x >= 8 || z >= 7;
      b.set(x, 0, z, isRoad ? 'blackstone_bricks' : (x + z) % 4 === 0 ? 'stone' : 'andesite');
    }
  }
  // Subtle yellow road markings
  for (let x = -10; x <= 7; x += 4) b.set(x, 0, 9, 'gold_block');
  for (let z = -9; z <= 6; z += 4) b.set(10, 0, z, 'gold_block');

  // --- PHASE 2: Shop Floor Slab & Outdoor Wraparound Noodle Bar Counter ---
  b.phase(2);
  b.fill(-8, 1, -7, 5, 1, 4, 'deepslate_tiles', { role: 'foundation' });
  // Wrap-around outdoor wooden noodle counter along South (z=5) & East (x=6)
  for (let x = -5; x <= 4; x++) {
    b.set(x, 1, 5, 'spruce_slab', { half: 'top', tip: 'Outdoor ramen counter ledge' });
    if (x % 2 === 0) b.set(x, 1, 6, 'chair', { facing: 'north', tip: 'Street ramen bar stool' });
  }
  for (let z = -4; z <= 3; z++) {
    b.set(6, 1, z, 'spruce_slab', { half: 'top' });
    if (z % 2 === 0) b.set(7, 1, z, 'chair', { facing: 'west' });
  }

  // --- PHASE 3: Gritty Brick & Dark-Slate Corner Shop Walls (2 Stories) ---
  b.phase(3);
  b.hollowBox(-8, 2, -7, 5, 9, 4, 'bricks', { exteriorWall: true });
  b.pillars(-8, 2, -7, 5, 10, 4, 'basalt_pillar', { exteriorWall: true });
  // Dark slate band separating street shopfront from upper apartment
  for (let x = -8; x <= 5; x++) {
    b.set(x, 6, -7, 'deepslate_tiles', { exteriorWall: true });
    b.set(x, 6, 4, 'deepslate_tiles', { exteriorWall: true });
  }
  for (let z = -7; z <= 4; z++) {
    b.set(-8, 6, z, 'deepslate_tiles', { exteriorWall: true });
    b.set(5, 6, z, 'deepslate_tiles', { exteriorWall: true });
  }
  // Open street-level serving windows on South & East faces
  b.clear(-5, 2, 4, 3, 4, 4);
  b.clear(5, 2, -4, 5, 4, 2);
  // Noren cloth curtains hanging across open ramen serving bays
  for (let x = -5; x <= 3; x++) {
    b.set(x, 4, 4, x % 2 === 0 ? 'red_terracotta' : 'white_concrete', { tip: 'Traditional ramen noren curtain' });
  }
  for (let z = -4; z <= 2; z++) {
    b.set(5, 4, z, z % 2 === 0 ? 'red_terracotta' : 'white_concrete');
  }
  // Upper apartment glowing amber windows
  b.fill(-5, 7, 4, -2, 8, 4, 'amber_glass', { exteriorWall: true });
  b.fill(1, 7, 4, 3, 8, 4, 'amber_glass', { exteriorWall: true });
  b.fill(5, 7, -3, 5, 8, 1, 'amber_glass', { exteriorWall: true });
  // Second floor interior deck
  b.fill(-7, 6, -6, 4, 6, 3, 'spruce_planks', { role: 'floor' });

  // --- PHASE 4: Glowing Red & Gold Neon Canopy Sign & Rooftop Parapet ---
  b.phase(4);
  // Sloped corrugated corner awning overhanging both streets (y = 5)
  for (let x = -8; x <= 6; x++) {
    b.set(x, 5, 5, x % 2 === 0 ? 'red_terracotta' : 'deepslate_slab', { half: 'bottom' });
    b.set(x, 5, 6, x % 2 === 0 ? 'gold_block' : 'red_terracotta', { tip: 'Glowing ramen corner fascia' });
  }
  for (let z = -7; z <= 5; z++) {
    b.set(6, 5, z, z % 2 === 0 ? 'red_terracotta' : 'deepslate_slab', { half: 'bottom' });
    b.set(7, 5, z, z % 2 === 0 ? 'gold_block' : 'red_terracotta');
  }
  // Bold Illuminated Red & Gold Rooftop RAMEN Billboard Sign (y = 11..15)
  b.fill(-5, 11, 5, 4, 15, 5, 'red_terracotta', { tip: 'Neon corner RAMEN signboard' });
  b.fill(-4, 12, 5, 3, 14, 5, 'gold_block');
  b.set(-3, 13, 5, 'glowstone');
  b.set(-1, 13, 5, 'glowstone');
  b.set(1, 13, 5, 'glowstone');
  b.set(2, 13, 5, 'redstone_lamp');

  // Roof slab + parapet
  b.fill(-8, 10, -7, 5, 10, 4, 'deepslate_tiles', { role: 'roof' });
  b.hollowBox(-8, 11, -7, 5, 11, 4, 'deepslate_slab', { half: 'bottom' });

  // --- PHASE 5: Hanging Street Lanterns, Alley Pipes & Rooftop HVAC Units ---
  b.phase(5);
  for (let x = -6; x <= 4; x += 3) {
    b.set(x, 4, 6, 'lantern', { half: 'top', tip: 'Warm hanging ramen paper lantern' });
  }
  for (let z = -5; z <= 3; z += 3) {
    b.set(7, 4, z, 'lantern', { half: 'top' });
  }
  // Vertical neon blade sign on corner pillar (x=7, z=6, y=6..14)
  for (let y = 6; y <= 14; y++) {
    b.set(7, y, 6, y % 2 === 0 ? 'glowstone' : 'red_terracotta');
  }
  // Gritty alley copper/iron exhaust pipes climbing West & North walls
  for (let y = 1; y <= 12; y++) {
    b.set(-9, y, -2, y % 4 === 0 ? 'copper_warm' : 'iron_bars');
    b.set(-9, y, -4, 'basalt_pillar');
  }
  // Rooftop HVAC compressor units, water tank & steam vent
  b.fill(-6, 11, -5, -3, 12, -3, 'light_gray_concrete');
  b.set(-5, 12, -2, 'iron_bars');
  b.cylinder(2, 11, -4, 1.6, 3, 'copper_warm', false);
  b.set(2, 14, -4, 'campfire', { tip: 'Steaming kitchen exhaust vent' });

  // --- PHASE 6: Bustling Ramen Kitchen & Upstairs Owner Flat ---
  b.phase(6);
  // Ground Kitchen (y = 2)
  b.set(-6, 2, -5, 'furnace', { facing: 'south' });
  b.set(-5, 2, -5, 'blast_furnace', { facing: 'south' });
  b.set(-4, 2, -5, 'cauldron', { tip: 'Simmering tonkotsu broth cauldron' });
  b.set(-2, 2, -5, 'crafting_table');
  b.set(0, 2, -5, 'chest', { facing: 'south' });
  b.set(1, 2, -5, 'barrel');
  b.set(-6, 2, 0, 'campfire');
  b.set(-2, 5, 0, 'lantern', { half: 'top' });
  b.set(2, 5, 0, 'lantern', { half: 'top' });
  // Ladder up to apartment
  for (let y = 2; y <= 7; y++) b.set(-7, y, -6, 'ladder', { facing: 'south' });
  b.del(-7, 6, -6);
  // Upper Apartment (y = 7)
  b.set(2, 7, -5, 'bed_red', { facing: 'north' });
  b.set(-3, 7, -4, 'table');
  b.set(-2, 7, -4, 'chair', { facing: 'west' });
  b.set(0, 7, -5, 'bookshelf');
  b.set(0, 9, 0, 'lantern', { half: 'top' });

  return b;
}

// ============================================================================
// 11. BRICTORA SCI-FI GEODESIC DOME & AIRLOCK (bric2_scifi_geodesic_dome)
// ============================================================================
function buildScifiGeodesicDome(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'quartz_block',
    wall: 'white_concrete',
    wallAlt: 'quartz_block',
    trim: 'gray_concrete',
    pillar: 'quartz_pillar',
    roof: 'cyan_glass',
    roofStair: 'quartz_stairs',
    roofSlab: 'quartz_slab',
    floor: 'white_concrete',
    glass: 'cyan_glass',
    fence: 'iron_bars',
    light: 'sea_lantern',
  });

  // --- PHASE 1: Concrete Landing Apron & Structural Support Piers ---
  b.phase(1);
  // Dome foundation piers centered at (-7, 0)
  b.cylinder(-7, 0, 0, 10.2, 1, 'gray_concrete', false);
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    const px = Math.round(-7 + Math.cos(ang) * 8.5);
    const pz = Math.round(Math.sin(ang) * 8.5);
    b.fill(px, 1, pz, px, 4, pz, 'deepslate_tiles', { tip: 'Dome elevation strut' });
  }
  b.cylinder(-7, 1, 0, 3.0, 4, 'deepslate_bricks', false);

  // Cylindrical Airlock Tower foundation centered at (11, 0)
  b.cylinder(11, 0, 0, 5.5, 2, 'gray_concrete', false);

  // --- PHASE 2: Raised Geodesic Platform & Elevated Sky-Ramp Connector ---
  b.phase(2);
  b.cylinder(-7, 4, 0, 9.2, 1, 'quartz_block', false);
  b.cylinder(-7, 5, 0, 8.6, 1, 'white_concrete', false);
  // Elevated glazed airlock ramp linking Dome (x=2, y=5) to Tower (x=6, y=5)
  b.fill(1, 4, -2, 7, 4, 2, 'quartz_block');
  b.fill(1, 5, -2, 7, 5, 2, 'white_concrete', { role: 'floor' });
  // Support legs beneath ramp
  for (const rz of [-2, 2]) {
    for (let y = 0; y <= 3; y++) b.set(4, y, rz, 'deepslate_tiles');
  }
  // Tower internal floors at y = 5, 11, 17, 23
  for (const fy of [5, 11, 17, 23]) {
    b.cylinder(11, fy, 0, 4.2, 1, 'white_concrete', false, { role: 'floor' });
  }

  // --- PHASE 3: Cyan-Glass Geodesic Dome & Tall Quartz Airlock Tower ---
  b.phase(3);
  const domeR = 8.8;
  for (let dy = 0; dy <= Math.ceil(domeR); dy++) {
    for (let dx = -Math.ceil(domeR); dx <= Math.ceil(domeR); dx++) {
      for (let dz = -Math.ceil(domeR); dz <= Math.ceil(domeR); dz++) {
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d <= domeR + 0.35 && d >= domeR - 0.95) {
          // Geodesic quartz structural meridian & latitude ribs
          const isLat = dy === 0 || dy === 4 || dy === 7;
          const isMeridian = Math.abs(dx) <= 0.6 || Math.abs(dz) <= 0.6 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0.7;
          const isAirlockPortal = dx >= 7 && Math.abs(dz) <= 1 && dy <= 3;
          if (isAirlockPortal) continue;
          b.set(-7 + dx, 5 + dy, dz, isLat || isMeridian ? 'quartz_block' : 'cyan_glass', {
            exteriorWall: true,
            tip: isLat || isMeridian ? 'Geodesic frame rib' : 'Pressurized cyan glass biodome panel',
          });
        }
      }
    }
  }
  // Pressurized Sky-Ramp Glass Tunnel
  for (let x = 2; x <= 6; x++) {
    b.set(x, 6, -2, 'cyan_glass');
    b.set(x, 7, -2, 'cyan_glass');
    b.set(x, 6, 2, 'cyan_glass');
    b.set(x, 7, 2, 'cyan_glass');
    b.set(x, 8, -2, 'quartz_slab', { half: 'bottom' });
    b.set(x, 8, 2, 'quartz_slab', { half: 'bottom' });
    b.fill(x, 8, -1, x, 8, 1, 'quartz_block');
  }

  // Tall Cylindrical Smooth Quartz Airlock Tower (cx = 11, cz = 0, r = 4.6, y = 2..25)
  for (let y = 2; y <= 25; y++) {
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= 4.7 && d >= 3.6) {
          // Clear ramp entry at West (-X) face y=6..7
          if (dx <= -3 && Math.abs(dz) <= 1 && y >= 6 && y <= 7) continue;
          // 4 vertical living green vine strips running up the white quartz tower!
          const isVineStrip = (dx === 0 && Math.abs(dz) >= 4) || (dz === 0 && Math.abs(dx) >= 4);
          const isRingBand = y === 5 || y === 11 || y === 17 || y === 23;
          let mat = 'quartz_block';
          if (isRingBand) mat = 'gray_concrete';
          else if (isVineStrip && y >= 6 && y <= 22) mat = y % 3 === 0 ? 'azalea_leaves' : 'moss_block';
          else if (Math.abs(dx) >= 3 && Math.abs(dz) >= 2 && y % 6 >= 2 && y % 6 <= 4) mat = 'cyan_glass';
          b.set(11 + dx, y, dz, mat, { exteriorWall: true });
        }
      }
    }
  }

  // --- PHASE 4: Dome Apex Ring & Tower Antenna Crown ---
  b.phase(4);
  b.cylinder(-7, 14, 0, 2.2, 1, 'quartz_block', true);
  b.set(-7, 14, 0, 'sea_lantern', { tip: 'Biodome solar grow-light core' });
  b.cylinder(11, 25, 0, 5.2, 1, 'gray_concrete', false);
  b.cylinder(11, 26, 0, 3.2, 1, 'quartz_block', false);
  for (let y = 27; y <= 32; y++) b.set(11, y, 0, 'iron_bars');
  b.set(11, 33, 0, 'sea_lantern', { tip: 'Planetary comms beacon' });

  // --- PHASE 5: Ground Entry Access Ramp & Solar Wing Arrays ---
  b.phase(5);
  for (let s = 0; s < 5; s++) {
    b.fill(11, 1 + s, 5 + (4 - s), 12, 1 + s, 5 + (4 - s), 'quartz_stairs', { facing: 'north' });
    b.set(10, 2 + s, 5 + (4 - s), 'iron_bars');
    b.set(13, 2 + s, 5 + (4 - s), 'iron_bars');
  }
  b.fill(-1, 1, -8, 3, 1, -6, 'tinted_glass');
  b.set(1, 0, -7, 'iron_bars');

  // --- PHASE 6: Living Biodome Botanical Oasis & Lab Tower Interior ---
  b.phase(6);
  // Central lush biodiversity tree inside the geodesic dome
  b.fill(-8, 6, -1, -6, 6, 1, 'grass_block');
  for (let y = 7; y <= 10; y++) b.set(-7, y, 0, 'birch_log', { axis: 'y' });
  b.fill(-9, 10, -2, -5, 11, 2, 'azalea_leaves');
  b.fill(-8, 12, -1, -6, 12, 1, 'azalea_leaves');
  // Hydroponic planter arcs
  b.fill(-12, 6, -2, -10, 6, 2, 'farmland');
  b.fill(-12, 7, -2, -10, 7, 2, 'wheat');
  b.set(-11, 6, 0, 'water');
  // Tower vertical elevator ladder & lab stations
  for (let y = 6; y <= 24; y++) b.set(13, y, 0, 'ladder', { facing: 'west' });
  b.set(11, 12, 2, 'enchanting_table');
  b.set(11, 12, -2, 'crafting_table');
  b.set(9, 18, 0, 'bed_emerald', { facing: 'east' });
  b.set(11, 24, 0, 'chest', { facing: 'south' });
  b.set(11, 16, 0, 'sea_lantern');

  return b;
}

// ============================================================================
// 12. BRICTORA STEAMPUNK WINDMILL WORKSHOP (bric2_steampunk_windmill_workshop)
// ============================================================================
function buildSteampunkWindmillWorkshop(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'cobbled_deepslate',
    wall: 'stone_bricks',
    wallAlt: 'spruce_planks',
    trim: 'copper_warm',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    floor: 'spruce_planks',
    glass: 'amber_glass',
    fence: 'spruce_fence',
    light: 'lantern',
  });

  // --- PHASE 1: Cobbled Yard & Heavy Tower Plinth ---
  b.phase(1);
  b.fill(-10, 0, -9, 12, 0, 9, 'grass_block');
  b.fill(-6, 0, -5, 10, 0, 6, 'cobblestone');
  b.cylinder(-2, 1, 0, 4.5, 4, 'cobbled_deepslate', true, { role: 'foundation', exteriorWall: true });
  b.fill(3, 1, -4, 9, 1, 4, 'stone_bricks', { role: 'foundation' });

  // --- PHASE 2: Workshop Annex Floor & Upper Mill Decks ---
  b.phase(2);
  for (const fy of [5, 10, 15, 20]) {
    const r = fy >= 15 ? 3.2 : 3.9;
    b.circleFloor(-2, fy, 0, r, 'spruce_planks', { role: 'floor' });
  }
  b.fill(3, 1, -4, 9, 1, 4, 'spruce_planks', { role: 'floor' });

  // --- PHASE 3: Tapered Stone & Spruce Windmill Tower + Workshop Annex ---
  b.phase(3);
  for (let y = 5; y <= 21; y++) {
    const r = y < 12 ? 4.2 : y < 17 ? 3.8 : 3.4;
    const mat = y < 10 ? 'stone_bricks' : y < 16 ? 'white_terracotta' : 'spruce_planks';
    b.cylinder(-2, y, 0, r, 1, mat, true, { exteriorWall: true });
    if (y === 10 || y === 16 || y === 21) {
      b.cylinder(-2, y, 0, r + 0.3, 1, 'copper_warm', true);
    }
  }
  // Tower windows & doorway
  b.set(-2, 2, 4, 'wooden_door', { facing: 'south' });
  b.del(-2, 3, 4);
  b.set(-2, 12, 4, 'amber_glass');
  b.set(-6, 12, 0, 'amber_glass');
  b.set(-2, 18, -3, 'amber_glass');

  // Industrial Workshop Foundry Annex (x = 2..9, z = -4..4, y = 2..7)
  b.hollowBox(2, 2, -4, 9, 7, 4, 'spruce_planks', { exteriorWall: true });
  b.pillars(2, 2, -4, 9, 7, 4, 'dark_oak_log', { exteriorWall: true });
  b.fill(4, 3, 4, 7, 5, 4, 'amber_glass', { exteriorWall: true });
  b.set(9, 2, 0, 'wooden_door', { facing: 'east' });
  b.del(9, 3, 0);

  // --- PHASE 4: Conical Slate Cap, 4-Blade Diagonal Turbine Rotor & Brick Smokestack ---
  b.phase(4);
  b.conicalSpire(-2, 22, 0, 4.3, 7);
  b.gabledRoof(2, 8, -4, 9, 4, 'x', 1, false);

  // Tall Industrial Brick Smokestack rising from workshop corner (x = 8, z = -3, y = 1..20)
  for (let y = 1; y <= 19; y++) {
    b.set(8, y, -3, y % 5 === 0 ? 'copper_warm' : 'bricks');
  }
  b.set(8, 20, -3, 'campfire', { tip: 'Smokestack foundry plume' });

  // Rotor Drive Axle projecting South (+Z) from tower top (x = -2, y = 18, z = 4..6)
  b.fill(-2, 18, 3, -2, 18, 6, 'dark_oak_log', { axis: 'z' });
  b.set(-2, 18, 7, 'gold_block', { tip: 'Brass turbine hub' });

  // Oversized 4-Bladed Diagonal Timber & White Wool Turbine Rotor (at z = 6)
  const diagDirs: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (const [dx, dy] of diagDirs) {
    for (let s = 1; s <= 9; s++) {
      const bx = -2 + dx * s;
      const by = 18 + dy * s;
      b.set(bx, by, 6, 'dark_oak_planks', { tip: 'Windmill rotor spar' });
      // Angled white sail blade trailing off each diagonal spar
      if (s >= 2) {
        b.set(bx + dy, by - dx, 6, s % 2 === 0 ? 'white_concrete' : 'quartz_block');
        b.set(bx + dy * 2, by - dx * 2, 6, 'white_concrete');
      }
    }
  }

  // --- PHASE 5: Exposed Interlocking Copper Gear Housings & Lanterns ---
  b.phase(5);
  // External mounted giant copper cogwheel on West wall (x = -7, y = 8, z = 0)
  for (const [dy, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 1], [-2, -1], [1, -2], [-1, 2]] as [number, number][]) {
    b.set(-7, 8 + dy, dz, dy === 0 && dz === 0 ? 'gold_block' : 'copper_warm', {
      tip: 'Exposed steampunk drive gear',
    });
  }
  // Copper steam pipe bridging tower to workshop annex
  b.fill(2, 6, -2, 4, 6, -2, 'copper_warm');
  b.set(-2, 4, 5, 'lantern', { half: 'top' });
  b.set(10, 4, 1, 'lantern', { half: 'bottom' });

  // --- PHASE 6: Multi-Tier Crafting Workshop & Miller Quarters ---
  b.phase(6);
  for (let y = 2; y <= 15; y++) b.set(-4, y, -1, 'ladder', { facing: 'east' });
  b.set(5, 2, -2, 'blast_furnace', { facing: 'south' });
  b.set(6, 2, -2, 'furnace', { facing: 'south' });
  b.set(7, 2, -2, 'anvil');
  b.set(4, 2, 2, 'crafting_table');
  b.set(5, 2, 2, 'chest', { facing: 'north' });
  b.set(6, 2, 2, 'chest', { facing: 'north' });
  b.set(-2, 11, -1, 'bed_red', { facing: 'north' });
  b.set(-1, 11, -2, 'barrel');
  b.set(-2, 14, 0, 'lantern', { half: 'top' });

  return b;
}

// ============================================================================
// 13. BRICTORA ALIEN UFO TRACTOR-BEAM XP FARM (bric2_alien_ufo_xpfarm)
// ============================================================================
function buildAlienUfoXpFarm(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'cobblestone',
    wall: 'spruce_planks',
    wallAlt: 'oak_planks',
    trim: 'dark_oak_log',
    pillar: 'oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    floor: 'spruce_planks',
    glass: 'cyan_glass',
    fence: 'oak_fence',
    light: 'sea_lantern',
  });

  // --- PHASE 1: Rustic Farm Pasture & Crop Patch ---
  b.phase(1);
  for (let x = -11; x <= 11; x++) {
    for (let z = -11; z <= 11; z++) {
      const d = Math.sqrt(x * x + z * z);
      if (d <= 11.2) {
        b.set(x, 0, z, d <= 5.5 ? 'cobblestone' : 'grass_block');
      }
    }
  }
  b.fill(-9, 0, -3, -6, 0, 3, 'farmland');
  b.fill(-9, 1, -3, -6, 1, 3, 'wheat');
  b.set(-8, 0, 0, 'water');

  // --- PHASE 2: Ground Rustic Timber Cabin Base & Hopper XP Collection Floor ---
  b.phase(2);
  b.hollowBox(-4, 1, -4, 4, 5, 4, 'spruce_planks', { exteriorWall: true });
  b.pillars(-4, 1, -4, 4, 5, 4, 'oak_log', { exteriorWall: true });
  b.set(0, 1, 4, 'wooden_door', { facing: 'south' });
  b.del(0, 2, 4);
  // Central XP kill chamber & hopper funnel floor
  b.fill(-1, 1, -1, 1, 1, 1, 'hopper', { tip: 'Mob drop XP collection hopper grid' });
  b.set(0, 1, -2, 'chest', { facing: 'south' });
  b.set(1, 1, -2, 'chest', { facing: 'south' });
  b.fill(-1, 2, -1, 1, 2, 1, 'deepslate_slab', { half: 'bottom', tip: 'Half-slab XP killing window' });

  // --- PHASE 3: Flared Glowing Cyan-Glass Tractor-Beam Drop Chute (y = 6..26) ---
  b.phase(3);
  for (let y = 6; y <= 26; y++) {
    const t = (y - 6) / 20; // 0 = cabin roof, 1 = saucer belly
    const r = Math.round(1.6 + t * 2.8);
    const cr = r;
    for (let dx = -cr; dx <= cr; dx++) {
      for (let dz = -cr; dz <= cr; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= r + 0.3 && d >= r - 0.85) {
          const beamMat = (y % 4 === 0) ? 'amber_glass' : (y % 2 === 0 ? 'cyan_glass' : 'sea_lantern');
          b.set(dx, y, dz, beamMat, { exteriorWall: true, tip: 'Tractor-beam mob drop chute' });
        }
      }
    }
  }
  // Open hole in cabin roof where mobs drop straight into the XP chamber
  b.clear(-1, 5, -1, 1, 6, 1);

  // --- PHASE 4: Hovering Metallic Disc Flying Saucer (y = 26..36, R = 13) ---
  b.phase(4);
  for (let dy = -3; dy <= 3; dy++) {
    const y = 29 + dy;
    const r = Math.round(13 * Math.sqrt(Math.max(0.05, 1 - Math.pow(dy / 3.4, 2))));
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= r + 0.35 && (Math.abs(dy) >= 2 || d >= r - 1.5)) {
          // Dark inner spawning pad ceiling/floor; sleek metallic iron/gray outer disc
          let mat = 'light_gray_concrete';
          if (Math.abs(dy) === 0 && d >= r - 1.2) {
            mat = ((dx + dz) % 2 === 0) ? 'sea_lantern' : 'cyan_glass';
          } else if (Math.abs(dy) === 3) {
            mat = 'gray_concrete';
          } else if (d >= r - 2.2) {
            mat = 'iron_block';
          } else {
            mat = 'deepslate_tiles';
          }
          if (Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && dy <= 0) continue; // Drop chute aperture
          b.set(dx, y, dz, mat, { exteriorWall: true });
        }
      }
    }
  }
  // Translucent Cyan Command Dome atop Flying Saucer (y = 33..37)
  b.dome(0, 32, 0, 5.2, 'cyan_glass', true, { role: 'glass', exteriorWall: true });
  b.set(0, 37, 0, 'sea_lantern');
  b.set(0, 38, 0, 'iron_bars');
  b.set(0, 39, 0, 'soul_lantern', { half: 'bottom' });

  // --- PHASE 5: Saucer Rim Beacon Lights, Cabin Gable Trim & Perimeter Fence ---
  b.phase(5);
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    const lx = Math.round(Math.cos(ang) * 11);
    const lz = Math.round(Math.sin(ang) * 11);
    b.set(lx, 26, lz, 'sea_lantern', { tip: 'Anti-gravity rim thruster pod' });
  }
  for (let x = -5; x <= 5; x++) {
    for (const z of [-5, 5]) {
      if (Math.abs(x) <= 1 && z === 5) continue;
      b.set(x, 5, z, 'deepslate_slab', { half: 'bottom' });
    }
  }
  b.set(2, 3, 5, 'lantern', { half: 'top' });
  b.set(-2, 3, 5, 'lantern', { half: 'top' });

  // --- PHASE 6: Cabin Survival Corner & Enchanting Setup ---
  b.phase(6);
  b.set(-3, 1, -3, 'crafting_table');
  b.set(-3, 1, -2, 'furnace', { facing: 'east' });
  b.set(3, 1, -3, 'bed_red', { facing: 'north' });
  b.set(3, 1, 2, 'enchanting_table');
  b.set(3, 1, 3, 'bookshelf');
  b.set(2, 1, 3, 'bookshelf');
  b.set(-3, 4, 2, 'lantern', { half: 'top' });

  return b;
}

// ============================================================================
// 14. BRICTORA ARCHED GLOW-BERRY CONSERVATORY (bric2_barrel_vault_greenhouse)
// ============================================================================
function buildBarrelVaultGreenhouse(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'mossy_cobblestone',
    wall: 'spruce_planks',
    wallAlt: 'cobblestone',
    trim: 'spruce_log',
    pillar: 'spruce_log',
    roof: 'glass_block',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    floor: 'cobblestone',
    glass: 'glass_block',
    fence: 'spruce_fence',
    light: 'glowstone',
  });
  const rng = createRng(meta.seed);

  // --- PHASE 1: Forest Glade Meadow & Mossy Cobblestone Plinth ---
  b.phase(1);
  b.fill(-12, 0, -10, 12, 0, 10, 'grass_block');
  b.fill(-10, 1, -7, 10, 1, 7, 'mossy_cobblestone', { role: 'foundation' });
  for (let x = -10; x <= 10; x++) {
    for (let z = -7; z <= 7; z++) {
      if (Math.abs(x) === 10 || Math.abs(z) === 7) {
        b.set(x, 2, z, rng.chance(0.45) ? 'mossy_cobblestone' : 'cobblestone', { exteriorWall: true });
      }
    }
  }

  // --- PHASE 2: Irrigated Crop Rows & Central Cobble Walkway ---
  b.phase(2);
  // Central gravel/cobblestone aisle at z = -1..1
  b.fill(-9, 1, -1, 9, 1, 1, 'andesite', { role: 'floor' });
  // 4 raised irrigated soil crop beds
  for (const bz of [-5, -3, 3, 5]) {
    b.fill(-8, 1, bz, 8, 1, bz, 'farmland');
    const cropMat = bz === -5 ? 'wheat' : bz === -3 ? 'carrot_crop' : bz === 3 ? 'wheat' : 'sugar_cane';
    b.fill(-8, 2, bz, 8, 2, bz, cropMat);
  }
  // Hidden water irrigation channels running at z = -4 & z = +4
  b.fill(-8, 1, -4, 8, 1, -4, 'water');
  b.fill(-8, 1, 4, 8, 1, 4, 'water');

  // --- PHASE 3: 7 Curved Spruce Timber Arch Ribs & Barrel-Vaulted Glass ---
  b.phase(3);
  const archR = 7.0;
  const ribXs = [-10, -7, -4, 0, 4, 7, 10];
  for (let x = -10; x <= 10; x++) {
    const isRib = ribXs.includes(x);
    for (let dy = 0; dy <= Math.ceil(archR); dy++) {
      for (let dz = -Math.ceil(archR); dz <= Math.ceil(archR); dz++) {
        const d = Math.sqrt(dy * dy + dz * dz);
        if (d <= archR + 0.35 && d >= archR - 0.85) {
          b.set(x, 3 + dy, dz, isRib ? 'spruce_log' : 'glass_block', {
            axis: 'z',
            exteriorWall: true,
            tip: isRib ? 'Curved spruce barrel-vault arch rib' : 'Barrel-vault conservatory skylight glass',
          });
        }
      }
    }
  }
  // Glazed Gable End Walls with centered timber double-doors at East (+10) & West (-10)
  for (const ex of [-10, 10]) {
    for (let z = -6; z <= 6; z++) {
      const h = Math.floor(Math.sqrt(Math.max(0, archR * archR - z * z)));
      for (let y = 3; y <= 3 + h - 1; y++) {
        if (Math.abs(z) <= 1 && y <= 4) continue; // Arch entrance portal
        b.set(ex, y, z, z === 0 || y === 6 ? 'spruce_planks' : 'glass_pane', { exteriorWall: true });
      }
    }
    b.set(ex, 2, 0, 'wooden_door', { facing: ex > 0 ? 'east' : 'west' });
    b.del(ex, 3, 0);
  }

  // --- PHASE 4: Central Ridge Vent Crest & Timber Finials ---
  b.phase(4);
  for (let x = -11; x <= 11; x++) {
    b.set(x, 10, 0, x % 3 === 0 ? 'spruce_slab' : 'spruce_log', { half: 'bottom', axis: 'x' });
  }
  b.set(-11, 11, 0, 'spruce_fence');
  b.set(11, 11, 0, 'spruce_fence');

  // --- PHASE 5: Exterior Flower Beds, Stepping Path & Ivy Drapery ---
  b.phase(5);
  for (const [fx, fz, fm] of [
    [-6, -8, 'flower_red'], [-3, -8, 'flower_gold'], [3, -8, 'flower_blue'], [6, -8, 'flower_red'],
    [-6, 8, 'flower_blue'], [-3, 8, 'flower_red'], [3, 8, 'flower_gold'], [6, 8, 'flower_blue'],
  ] as [number, number, string][]) {
    b.set(fx, 1, fz, fm);
  }
  for (let x = -10; x <= 10; x += 5) {
    b.set(x, 5, -7, 'azalea_leaves');
    b.set(x, 5, 7, 'azalea_leaves');
  }
  b.set(11, 1, 0, 'gravel');
  b.set(12, 1, 0, 'gravel');
  b.set(11, 4, -2, 'lantern', { half: 'top' });
  b.set(11, 4, 2, 'lantern', { half: 'top' });

  // --- PHASE 6: Hanging Glow-Berry Vine Lighting & Potting Bench ---
  b.phase(6);
  for (const vx of [-7, -3, 0, 3, 7]) {
    for (let y = 7; y <= 9; y++) {
      b.set(vx, y, 0, y === 7 ? 'glowstone' : 'chain', { tip: 'Hanging glow-berry vine chandelier' });
    }
    b.set(vx, 8, -3, 'azalea_leaves');
    b.set(vx, 7, -3, 'lantern', { half: 'top' });
    b.set(vx, 8, 3, 'azalea_leaves');
    b.set(vx, 7, 3, 'lantern', { half: 'top' });
  }
  // Potting workbench & compost storage
  b.set(-9, 2, 2, 'crafting_table');
  b.set(-9, 2, -2, 'barrel');
  b.set(9, 2, 2, 'chest', { facing: 'west' });
  b.set(9, 2, -2, 'cauldron', { tip: 'Watering can refill cauldron' });

  return b;
}

// ============================================================================
// 15. BRICTORA RED GAMBREL COUNTRY BARN (bric2_meadow_gambrel_barn)
// ============================================================================
function buildMeadowGambrelBarn(meta: BlueprintMeta): VoxelBuilder {
  const b = new Bric2VoxelBuilder({
    foundation: 'stone_bricks',
    wall: 'red_terracotta',
    wallAlt: 'bricks',
    trim: 'birch_planks',
    pillar: 'white_concrete',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    floor: 'oak_planks',
    glass: 'glass_pane',
    fence: 'birch_fence',
    light: 'lantern',
  });
  const rng = createRng(meta.seed);

  // --- PHASE 1: Meadow Pasture & Stone Foundation Plinth ---
  b.phase(1);
  b.fill(-12, 0, -10, 12, 0, 10, 'grass_block');
  b.fill(-8, 1, -7, 8, 1, 7, 'stone_bricks', { role: 'foundation' });
  b.fill(-2, 0, 8, 2, 0, 10, 'gravel');

  // --- PHASE 2: 3-Tier Timber Barn Floors ---
  b.phase(2);
  b.fill(-7, 1, -6, 7, 1, 6, 'oak_planks', { role: 'floor' });
  b.fill(-7, 6, -6, 7, 6, 6, 'oak_planks', { role: 'floor' });
  b.fill(-6, 11, -5, 6, 11, 5, 'spruce_planks', { role: 'floor' });
  // Clear hayloft interior access hatch on floor 2
  b.clear(5, 6, -4, 6, 6, -2);
  b.clear(4, 11, -3, 5, 11, -2);

  // --- PHASE 3: Red Terracotta/Brick Walls & Crisp Birch/White X-Braced Trim ---
  b.phase(3);
  for (let y = 2; y <= 10; y++) {
    for (let x = -8; x <= 8; x++) {
      for (let z = -7; z <= 7; z++) {
        const onShell = x === -8 || x === 8 || z === -7 || z === 7;
        if (!onShell) continue;
        const isCorner = Math.abs(x) === 8 && Math.abs(z) === 7;
        const isBand = y === 6 || y === 10;
        let mat = rng.chance(0.28) ? 'bricks' : 'red_terracotta';
        if (isCorner || isBand) mat = 'white_concrete';
        b.set(x, y, z, mat, { exteriorWall: true });
      }
    }
  }
  // Grand Double Barn Wagon Doors on South (+Z) & North (-Z) with crisp white X-brace framing
  for (const ez of [7, -7]) {
    b.clear(-2, 2, ez, 2, 5, ez);
    for (let x = -3; x <= 3; x++) b.set(x, 6, ez, 'white_concrete');
    for (let y = 2; y <= 5; y++) {
      b.set(-3, y, ez, 'white_concrete');
      b.set(3, y, ez, 'white_concrete');
    }
    // Second-story double Hayloft Doors + projecting timber hoist beam
    b.fill(-1, 7, ez, 1, 9, ez, 'dark_oak_planks');
    b.set(-2, 7, ez, 'white_concrete');
    b.set(2, 7, ez, 'white_concrete');
    b.set(-2, 8, ez, 'white_concrete');
    b.set(2, 8, ez, 'white_concrete');
    b.set(-2, 9, ez, 'white_concrete');
    b.set(2, 9, ez, 'white_concrete');
  }
  // Side barn windows
  for (const sx of [-8, 8]) {
    for (const wz of [-4, 0, 4]) {
      b.set(sx, 3, wz, 'glass_pane', { exteriorWall: true });
      b.set(sx, 4, wz, 'glass_pane', { exteriorWall: true });
      b.set(sx, 8, wz, 'glass_pane', { exteriorWall: true });
    }
  }

  // --- PHASE 4: Classic Double-Pitch Gambrel Barn Roof & Ventilator Cupola ---
  b.phase(4);
  b.gambrelRoof(-8, 11, -7, 8, 7, 'z');
  // Override gable peaks with crisp red terracotta & white hayloft hoist beam
  b.set(0, 16, 8, 'birch_fence', { tip: 'Hayloft block-and-tackle hoist beam' });
  b.set(0, 15, 8, 'chain');
  b.set(0, 14, 8, 'hay_block');

  // Centered Rooftop Ventilator Cupola (x = -1..1, z = -1..1, y = 16..20)
  b.hollowBox(-1, 16, -1, 1, 18, 1, 'white_concrete');
  b.set(0, 17, 1, 'dark_oak_fence');
  b.set(0, 17, -1, 'dark_oak_fence');
  b.fill(-2, 19, -2, 2, 19, 2, 'deepslate_slab', { half: 'bottom' });
  b.set(0, 20, 0, 'gold_block', { tip: 'Weathervane finial' });

  // --- PHASE 5: Red-and-White Striped Side Market Awnings & Fenced Paddock ---
  b.phase(5);
  for (const side of [-1, 1]) {
    const ax = side * 9;
    const ax2 = side * 10;
    for (let z = -5; z <= 5; z++) {
      const stripe = Math.abs(z) % 2 === 0 ? 'red_terracotta' : 'white_concrete';
      b.set(ax, 5, z, stripe, { tip: 'Red-and-white striped farm market awning' });
      b.set(ax2, 4, z, stripe);
    }
    b.set(ax2, 2, -5, 'birch_fence');
    b.set(ax2, 3, -5, 'birch_fence');
    b.set(ax2, 2, 5, 'birch_fence');
    b.set(ax2, 3, 5, 'birch_fence');
    b.set(ax2, 3, 0, 'lantern', { half: 'top' });
  }
  // Stacked golden hay bales outside
  b.set(-10, 1, 2, 'hay_block');
  b.set(-10, 1, 3, 'hay_block');
  b.set(-10, 2, 2, 'hay_block');
  b.set(3, 4, 8, 'lantern', { half: 'top' });
  b.set(-3, 4, 8, 'lantern', { half: 'top' });

  // --- PHASE 6: Three-Tier Survival Barn Interior ---
  b.phase(6);
  // Tier 1: Animal Stalls & Feed Troughs (y = 2)
  for (const sz of [-4, 0]) {
    b.fill(-7, 2, sz, -4, 2, sz, 'birch_fence');
    b.fill(4, 2, sz, 7, 2, sz, 'birch_fence');
  }
  b.set(-6, 2, -5, 'hay_block');
  b.set(6, 2, -5, 'cauldron', { tip: 'Livestock watering trough' });
  b.set(-6, 2, 4, 'chest', { facing: 'east' });
  b.set(-6, 2, 5, 'crafting_table');
  b.set(6, 2, 5, 'barrel');
  // Ladder connecting Tiers 1, 2 & 3
  for (let y = 2; y <= 12; y++) b.set(6, y, -4, 'ladder', { facing: 'west' });
  // Tier 2: Hayloft & Storage (y = 7)
  b.fill(-6, 7, -5, -4, 8, -3, 'hay_block');
  b.set(-5, 7, 4, 'chest', { facing: 'north' });
  b.set(-4, 7, 4, 'chest', { facing: 'north' });
  b.set(0, 10, 0, 'lantern', { half: 'top' });
  // Tier 3: Cozy Attic Farmer's Quarters (y = 12)
  b.set(-4, 12, 0, 'bed_red', { facing: 'west' });
  b.set(-3, 12, 2, 'table');
  b.set(-2, 12, 2, 'chair', { facing: 'west' });
  b.set(0, 14, 0, 'lantern', { half: 'top' });

  return b;
}

// ============================================================================
// EXPORTED 1-OF-1 DISPATCHER (15 EXACT ARCHETYPES)
// ============================================================================
export function generateBrictora2(meta: BlueprintMeta): VoxelBuilder {
  switch (meta.archetype) {
    case 'bric2_the_ghastle':
      return buildTheGhastle(meta);
    case 'bric2_darkstone_lantern_base':
      return buildDarkstoneLanternBase(meta);
    case 'bric2_steamforge_express':
      return buildSteamforgeExpress(meta);
    case 'bric2_mega_yacht':
      return buildMegaYacht(meta);
    case 'bric2_steampunk_zeppelin':
      return buildSteampunkZeppelin(meta);
    case 'bric2_hot_air_balloon':
      return buildHotAirBalloon(meta);
    case 'bric2_super_destroyer_ship':
      return buildSuperDestroyerShip(meta);
    case 'bric2_viking_drakkar_ship':
      return buildVikingDrakkarShip(meta);
    case 'bric2_cyberpunk_billboard_tower':
      return buildCyberpunkBillboardTower(meta);
    case 'bric2_cyber_ramen_restaurant':
      return buildCyberRamenRestaurant(meta);
    case 'bric2_scifi_geodesic_dome':
      return buildScifiGeodesicDome(meta);
    case 'bric2_steampunk_windmill_workshop':
      return buildSteampunkWindmillWorkshop(meta);
    case 'bric2_alien_ufo_xpfarm':
      return buildAlienUfoXpFarm(meta);
    case 'bric2_barrel_vault_greenhouse':
      return buildBarrelVaultGreenhouse(meta);
    case 'bric2_meadow_gambrel_barn':
      return buildMeadowGambrelBarn(meta);
    default:
      throw new Error(`Unknown Brictora Pack 2 archetype: ${meta.archetype}`);
  }
}
