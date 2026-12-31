import { BlueprintMeta, BlockFacing, SemanticRole } from '../types';
import { RNG, StyleSpec, VoxelBuilder, createRng } from '../builder';

// Helper to draw an integer 3D line (Bresenham-style interpolation)
function drawLine3D(
  b: VoxelBuilder,
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number,
  blockId: string,
  phase: 1 | 2 | 3 | 4 | 5 | 6,
  role?: SemanticRole,
) {
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), Math.abs(z2 - z1), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    b.set(
      Math.round(x1 + (x2 - x1) * t),
      Math.round(y1 + (y2 - y1) * t),
      Math.round(z1 + (z2 - z1) * t),
      blockId,
      { phase, role },
    );
  }
}

// Helper for a hanging chandelier centered at (cx, yCeil, cz)
function placeChandelier(
  b: VoxelBuilder,
  cx: number,
  yCeil: number,
  cz: number,
  drop: number,
  ringMat: string,
  lightId: string,
  wide = true,
  phase: 5 | 6 = 6,
) {
  for (let y = yCeil; y >= yCeil - drop; y--) {
    b.set(cx, y, cz, 'chain', { phase });
  }
  const cy = yCeil - drop;
  b.set(cx, cy, cz, ringMat, { phase });
  b.set(cx, cy - 1, cz, lightId, { phase, half: 'top', role: 'light' });
  const r = wide ? 2 : 1;
  const offsets: [number, number][] = wide
    ? [
        [-r, 0], [r, 0], [0, -r], [0, r],
        [-1, -1], [1, -1], [-1, 1], [1, 1],
      ]
    : [
        [-1, 0], [1, 0], [0, -1], [0, 1],
      ];
  for (const [dx, dz] of offsets) {
    b.set(cx + dx, cy, cz + dz, ringMat, { phase });
    if (Math.abs(dx) === r || Math.abs(dz) === r) {
      b.set(cx + dx, cy + 1, cz + dz, lightId, { phase, half: 'bottom', role: 'light' });
    }
  }
}

// Helper for a sculpted voxel stone dragon / guardian statue facing `facing`
function sculptGuardianStatue(
  b: VoxelBuilder,
  cx: number,
  yBase: number,
  cz: number,
  facing: BlockFacing,
  bodyMat: string,
  trimMat: string,
  eyeLight: string,
  statueType: string,
) {
  b.phase(5);
  const fx = facing === 'east' ? 1 : facing === 'west' ? -1 : 0;
  const fz = facing === 'south' ? 1 : facing === 'north' ? -1 : 0;
  const rx = -fz;
  const rz = fx;
  const pt = (fwd: number, up: number, side: number, mat: string, opts: { role?: SemanticRole; half?: 'top' | 'bottom' } = {}) => {
    b.set(cx + fx * fwd + rx * side, yBase + up, cz + fz * fwd + rz * side, mat, opts);
  };

  // Pedestal base
  for (let df = -1; df <= 1; df++) {
    for (let ds = -1; ds <= 1; ds++) {
      pt(df, 0, ds, trimMat, { role: 'accent' });
    }
  }

  if (statueType === 'sphinx') {
    // Recumbent monumental desert sphinx guardian
    for (let df = -1; df <= 2; df++) {
      pt(df, 1, 0, bodyMat);
      pt(df, 2, 0, bodyMat);
    }
    pt(2, 1, -1, bodyMat);
    pt(2, 1, 1, bodyMat);
    pt(1, 3, 0, trimMat);
    pt(1, 4, 0, bodyMat);
    pt(2, 4, 0, trimMat);
    pt(1, 4, -1, trimMat);
    pt(1, 4, 1, trimMat);
    pt(2, 5, 0, eyeLight, { role: 'light' });
    return;
  }

  // Haunches & torso
  pt(-1, 1, -1, bodyMat);
  pt(-1, 1, 1, bodyMat);
  pt(0, 1, 0, bodyMat);
  pt(0, 2, 0, bodyMat);
  pt(1, 2, 0, bodyMat);
  pt(1, 3, 0, bodyMat);
  pt(0, 3, 0, bodyMat);

  // Tail curving back
  pt(-2, 1, 0, bodyMat);
  pt(-3, 2, 0, trimMat);

  // Arched neck & horned dragon head
  pt(1, 4, 0, bodyMat);
  pt(2, 5, 0, bodyMat);
  pt(3, 5, 0, trimMat); // snout
  pt(2, 6, -1, trimMat); // left horn
  pt(2, 6, 1, trimMat); // right horn
  pt(3, 5, 0, eyeLight, { role: 'light' }); // glowing breath/eye core
  pt(2, 5, -1, eyeLight, { role: 'light' });
  pt(2, 5, 1, eyeLight, { role: 'light' });

  // Sweeping spread wings (extra dramatic for wyvern/dragon)
  const wingSpan = statueType === 'wyvern' || statueType === 'dragon' ? 3 : 2;
  for (const s of [-1, 1]) {
    pt(0, 3, s * 1, bodyMat);
    pt(-1, 4, s * 2, bodyMat);
    pt(-1, 5, s * 2, trimMat);
    if (wingSpan >= 3) {
      pt(-2, 5, s * 3, bodyMat);
      pt(-2, 6, s * 3, trimMat);
      pt(-1, 6, s * 2, trimMat);
    }
  }
}

// ============================================================================
// 1. LUSH SINKHOLE CAVE SANCTUARY
// ============================================================================
function buildLushSinkholeCaveSanctuary(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const craterR = Number(meta.params.craterR || 14);
  const depth = Number(meta.params.depth || 14);
  const tiers = Number(meta.params.tiers || 2);
  const waterfalls = Number(meta.params.waterfalls || 2);
  const theme = String(meta.params.theme || 'azalea');

  const themes: Record<string, {
    rock: string; rockAlt: string; rim: string; leaf: string; wood: string;
    log: string; stair: string; slab: string; fluid: string; light: string;
    accent: string; fence: string; flower: string; treeStyle: 'oak' | 'spruce' | 'cherry';
  }> = {
    azalea: { rock: 'tuff_bricks', rockAlt: 'mossy_cobblestone', rim: 'moss_block', leaf: 'azalea_leaves', wood: 'oak_planks', log: 'oak_log', stair: 'oak_stairs', slab: 'oak_slab', fluid: 'water', light: 'glowstone', accent: 'stone', fence: 'oak_fence', flower: 'flower_red', treeStyle: 'oak' },
    sakura: { rock: 'stone', rockAlt: 'diorite', rim: 'grass_block', leaf: 'cherry_leaves', wood: 'cherry_planks', log: 'cherry_log', stair: 'cherry_stairs', slab: 'cherry_slab', fluid: 'water', light: 'lantern', accent: 'stone_bricks', fence: 'cherry_fence', flower: 'flower_red', treeStyle: 'cherry' },
    taiga: { rock: 'cobbled_deepslate', rockAlt: 'mossy_cobblestone', rim: 'moss_block', leaf: 'spruce_leaves', wood: 'spruce_planks', log: 'spruce_log', stair: 'spruce_stairs', slab: 'spruce_slab', fluid: 'water', light: 'lantern', accent: 'deepslate_bricks', fence: 'spruce_fence', flower: 'flower_blue', treeStyle: 'spruce' },
    volcanic: { rock: 'basalt_pillar', rockAlt: 'blackstone_bricks', rim: 'cobbled_deepslate', leaf: 'crimson_planks', wood: 'crimson_planks', log: 'crimson_stem', stair: 'crimson_stairs', slab: 'crimson_slab', fluid: 'lava', light: 'soul_lantern', accent: 'obsidian', fence: 'crimson_fence', flower: 'flower_gold', treeStyle: 'spruce' },
    oasis: { rock: 'sandstone', rockAlt: 'terracotta', rim: 'sand', leaf: 'azalea_leaves', wood: 'birch_planks', log: 'oak_log', stair: 'sandstone_stairs', slab: 'sandstone_slab', fluid: 'water', light: 'lantern', accent: 'cut_sandstone', fence: 'birch_fence', flower: 'flower_gold', treeStyle: 'oak' },
    crystal: { rock: 'deepslate_bricks', rockAlt: 'tuff_bricks', rim: 'moss_block', leaf: 'azalea_leaves', wood: 'spruce_planks', log: 'stripped_spruce_log', stair: 'spruce_stairs', slab: 'spruce_slab', fluid: 'water', light: 'sea_lantern', accent: 'amethyst_block', fence: 'spruce_fence', flower: 'flower_blue', treeStyle: 'oak' },
  };
  const t = themes[theme] || themes.azalea;

  const b = new VoxelBuilder({
    foundation: t.rock,
    wall: t.wood,
    wallAlt: t.accent,
    trim: t.wood,
    trimSlab: t.slab,
    pillar: t.log,
    roof: t.wood,
    roofStair: t.stair,
    roofSlab: t.slab,
    roofTrim: t.rockAlt,
    roofTrimSlab: t.slab,
    floor: t.wood,
    accent: t.accent,
    glass: 'glass_pane',
    fence: t.fence,
    foliage: t.leaf,
    light: t.light,
    ground: t.rim,
    carpet: theme === 'sakura' ? 'carpet_cream' : theme === 'volcanic' ? 'carpet_red' : 'carpet_emerald',
  });

  // === PHASE 1: Crater Basin, Sunken Pool & Footing Ring ===
  b.phase(1);
  for (let dx = -craterR - 1; dx <= craterR + 1; dx++) {
    for (let dz = -craterR - 1; dz <= craterR + 1; dz++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist > craterR + 1.2) continue;
      // Cutaway viewing notch on front south face
      if (dz > craterR * 0.62 && Math.abs(dx) < craterR * 0.45) {
        if (dist <= craterR - 1) b.set(dx, 0, dz, t.rock, { role: 'foundation' });
        continue;
      }
      if (dist <= craterR - 4.2) {
        b.set(dx, -1, dz, dist < 3 ? (theme === 'volcanic' ? 'obsidian' : 'sea_lantern') : t.rock, { role: 'foundation' });
        b.set(dx, 0, dz, t.fluid);
      } else {
        const bankMat = dist < craterR - 2.2 ? t.rim : rng.chance(0.4) ? t.rockAlt : t.rock;
        b.set(dx, 0, dz, bankMat, { role: 'foundation' });
      }
    }
  }
  // Central islet stone pad
  b.circleFloor(0, 0, 0, 3.2, t.accent, { phase: 1, role: 'foundation' });

  // === PHASE 2: Stepping Causeway, Spiral Rim Path & Terraced Cliff Decks ===
  b.phase(2);
  // Stepping bridge from south cutaway to central islet
  for (let z = 3; z <= craterR - 2; z++) {
    b.set(0, 1, z, t.slab, { half: 'bottom', role: 'floor' });
    b.set(-1, 1, z, t.slab, { half: 'bottom', role: 'floor' });
    b.set(1, 1, z, t.slab, { half: 'bottom', role: 'floor' });
  }
  b.circleFloor(0, 1, 0, 2.8, t.wood, { phase: 2, role: 'floor' });

  // Cliffside dwelling decks on West, North, and East ledges
  const deckConfigs: { cx: number; cz: number; y: number; rw: number; rd: number; face: BlockFacing }[] = [
    { cx: -(craterR - 4), cz: 0, y: 4, rw: 3, rd: 4, face: 'east' },
    { cx: craterR - 4, cz: -1, y: 7, rw: 3, rd: 4, face: 'west' },
    { cx: 0, cz: -(craterR - 4), y: Math.min(depth - 4, 9), rw: 4, rd: 3, face: 'south' },
  ];
  if (tiers >= 3) {
    deckConfigs.push({ cx: -(craterR - 5), cz: -5, y: Math.min(depth - 3, 11), rw: 3, rd: 3, face: 'south' });
  }

  for (const dc of deckConfigs) {
    b.fill(dc.cx - dc.rw, dc.y, dc.cz - dc.rd, dc.cx + dc.rw, dc.y, dc.cz + dc.rd, t.wood, { phase: 2, role: 'floor' });
    // Support struts down to rock wall
    for (let sy = 1; sy < dc.y; sy++) {
      b.set(dc.cx - dc.rw, sy, dc.cz - dc.rd, t.log, { phase: 2, axis: 'y', role: 'pillar' });
      b.set(dc.cx + dc.rw, sy, dc.cz + dc.rd, t.log, { phase: 2, axis: 'y', role: 'pillar' });
    }
  }

  // Winding cliffside stairs along inner rim from y=1 up to y=depth
  const totalStairSteps = depth * 2 + 4;
  for (let i = 0; i <= totalStairSteps; i++) {
    const ang = -Math.PI * 0.25 + (i / totalStairSteps) * Math.PI * 1.45;
    const sr = craterR - 2.6;
    const sx = Math.round(Math.cos(ang) * sr);
    const sz = Math.round(Math.sin(ang) * sr);
    const sy = Math.min(depth, 1 + Math.floor(i / 2));
    b.set(sx, sy, sz, t.slab, { phase: 2, half: i % 2 === 0 ? 'bottom' : 'top', role: 'path' });
    b.set(sx, sy - 1, sz, t.rockAlt, { phase: 2, role: 'foundation' });
  }

  // Hanging rope suspension bridge connecting West and East terraced dwellings!
  b.suspensionBridge(-(craterR - 7), 4, 0, craterR - 7, 7, -1, { deckSlab: t.slab, postMat: t.fence, sag: 1.8, width: 2 });

  // === PHASE 3: Organic Sinkhole Cliff Walls & Inset Cliffside Dwellings ===
  b.phase(3);
  for (let y = 1; y <= depth; y++) {
    const yNorm = y / depth;
    // Slightly narrow toward bottom, flare gracefully near top
    const ringR = craterR - 0.6 + Math.sin(yNorm * Math.PI) * 0.9;
    for (let dx = -craterR - 2; dx <= craterR + 2; dx++) {
      for (let dz = -craterR - 2; dz <= craterR + 2; dz++) {
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < ringR - 1.3 || dist > craterR + 1.5) continue;
        // Front South cutaway viewport so user can inspect the entire interior!
        if (dz > craterR * 0.42 && Math.abs(dx) < craterR * 0.56 && y < depth - 1) continue;
        const wobble = Math.sin(dx * 0.45 + y * 0.35) * 0.6 + Math.cos(dz * 0.45 - y * 0.25) * 0.6;
        if (dist + wobble >= ringR - 0.5 && dist <= craterR + 1.1) {
          let mat = t.rock;
          if (y >= depth - 2 && rng.chance(0.55)) mat = t.rim;
          else if (rng.chance(0.28)) mat = t.rockAlt;
          else if (theme === 'crystal' && rng.chance(0.14)) mat = 'amethyst_block';
          b.set(dx, y, dz, mat, { phase: 3, role: 'wall', exteriorWall: true });
        }
      }
    }
  }

  // Timber-framed cliff dwelling walls inset along each terrace deck
  for (const dc of deckConfigs) {
    const y1 = dc.y + 1;
    const y2 = dc.y + 3;
    b.pillars(dc.cx - dc.rw, y1, dc.cz - dc.rd, dc.cx + dc.rw, y2, dc.cz + dc.rd, t.log, { phase: 3, role: 'pillar' });
    // Front facing open balcony wall with panoramic glass
    for (let x = dc.cx - dc.rw + 1; x <= dc.cx + dc.rw - 1; x++) {
      for (let z = dc.cz - dc.rd + 1; z <= dc.cz + dc.rd - 1; z++) {
        b.clear(x, y1, z, x, y2, z);
      }
    }
    if (dc.face === 'east') {
      for (let z = dc.cz - dc.rd + 1; z <= dc.cz + dc.rd - 1; z++) {
        b.set(dc.cx + dc.rw, y1, z, z === dc.cz ? 'wooden_door' : t.wood, { phase: 3, facing: 'east' });
        if (z !== dc.cz) b.set(dc.cx + dc.rw, y1 + 1, z, 'glass_pane', { phase: 3, role: 'glass' });
        b.set(dc.cx + dc.rw, y2, z, t.wood, { phase: 3, role: 'wall' });
      }
    } else if (dc.face === 'west') {
      for (let z = dc.cz - dc.rd + 1; z <= dc.cz + dc.rd - 1; z++) {
        b.set(dc.cx - dc.rw, y1, z, z === dc.cz ? 'wooden_door' : t.wood, { phase: 3, facing: 'west' });
        if (z !== dc.cz) b.set(dc.cx - dc.rw, y1 + 1, z, 'glass_pane', { phase: 3, role: 'glass' });
        b.set(dc.cx - dc.rw, y2, z, t.wood, { phase: 3, role: 'wall' });
      }
    } else {
      for (let x = dc.cx - dc.rw + 1; x <= dc.cx + dc.rw - 1; x++) {
        b.set(x, y1, dc.cz + dc.rd, x === dc.cx ? 'wooden_door' : t.wood, { phase: 3, facing: 'south' });
        if (x !== dc.cx) b.set(x, y1 + 1, dc.cz + dc.rd, 'glass_pane', { phase: 3, role: 'glass' });
        b.set(x, y2, dc.cz + dc.rd, t.wood, { phase: 3, role: 'wall' });
      }
    }
  }

  // === PHASE 4: Overhanging Skylight Crater Rim & Cliff Dwelling Roofs ===
  b.phase(4);
  for (let dx = -craterR - 2; dx <= craterR + 2; dx++) {
    for (let dz = -craterR - 2; dz <= craterR + 2; dz++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      // Overhanging lip curling inward to frame circular skylight
      if (dist >= craterR - 3.6 && dist <= craterR + 1.4) {
        b.set(dx, depth + 1, dz, dist < craterR - 1.2 ? t.rim : rng.chance(0.35) ? t.rockAlt : t.rim, { phase: 4, role: 'roof' });
        if (dist >= craterR - 2.0 && dist <= craterR + 0.6 && rng.chance(0.55)) {
          b.set(dx, depth + 2, dz, t.rim, { phase: 4, role: 'roof' });
        }
      }
    }
  }
  for (const dc of deckConfigs) {
    b.fill(dc.cx - dc.rw - 1, dc.y + 4, dc.cz - dc.rd - 1, dc.cx + dc.rw + 1, dc.y + 4, dc.cz + dc.rd + 1, t.slab, { phase: 4, role: 'roof', half: 'bottom' });
  }

  // === PHASE 5: Cascading Waterfalls, Hanging Moss Vines, Glow Berries & Rim Trees ===
  b.phase(5);
  const wfAngles = waterfalls === 1 ? [-Math.PI / 2] : waterfalls === 2 ? [-Math.PI * 0.68, -Math.PI * 0.32] : [-Math.PI * 0.72, -Math.PI * 0.5, -Math.PI * 0.28];
  for (const ang of wfAngles) {
    const wx = Math.round(Math.cos(ang) * (craterR - 2.8));
    const wz = Math.round(Math.sin(ang) * (craterR - 2.8));
    for (let y = 0; y <= depth + 1; y++) {
      b.set(wx, y, wz, t.fluid);
      b.set(wx + (wx >= 0 ? -1 : 1), y, wz, t.fluid);
    }
    // Splash basin glow
    b.set(wx, 0, wz + 1, theme === 'volcanic' ? 'lava' : 'sea_lantern');
  }

  // Hanging azalea/leaf vines & glow-berry shroomlights around the skylight aperture
  for (let i = 0; i < 26; i++) {
    const ang = (i / 26) * Math.PI * 2;
    const vx = Math.round(Math.cos(ang) * (craterR - 3.3));
    const vz = Math.round(Math.sin(ang) * (craterR - 3.3));
    const vLen = rng.int(2, 6);
    for (let k = 0; k < vLen; k++) {
      b.set(vx, depth - k, vz, t.leaf, { role: 'foliage' });
    }
    if (i % 3 === 0) {
      b.set(vx, depth - vLen, vz, t.light, { role: 'light', half: 'top' });
    }
  }

  // Rim trees & perimeter flora
  const treeCoords: [number, number][] = [
    [-craterR + 2, -craterR + 4],
    [craterR - 2, -craterR + 4],
    [-craterR + 1, 3],
    [craterR - 1, 3],
  ];
  for (const [tx, tz] of treeCoords) {
    if (theme !== 'volcanic') {
      b.tree(tx, depth + 1, tz, rng.int(4, 5), t.leaf, t.treeStyle);
    } else {
      b.set(tx, depth + 2, tz, 'obsidian');
      b.set(tx, depth + 3, tz, 'soul_lantern', { half: 'bottom' });
    }
  }

  // Lily pads & wildflowers on basin floor
  for (let i = 0; i < 14; i++) {
    const ang = rng.next() * Math.PI * 2;
    const lr = rng.int(4, Math.max(5, craterR - 5));
    const lx = Math.round(Math.cos(ang) * lr);
    const lz = Math.round(Math.sin(ang) * lr);
    if (b.get(lx, 0, lz)?.blockId === 'water') {
      b.set(lx, 1, lz, 'lily_pad');
    } else if (b.get(lx, 0, lz)?.blockId === t.rim) {
      b.setIfEmpty(lx, 1, lz, rng.chance(0.5) ? t.flower : 'grass_tuft');
    }
  }

  // === PHASE 6: Full Cliffside & Islet Sanctuary Interiors ===
  b.phase(6);
  // Central islet enchanting & campfire sanctuary
  b.set(0, 2, 0, 'enchanting_table');
  b.set(-2, 2, -1, 'bookshelf');
  b.set(-2, 2, 0, 'bookshelf');
  b.set(-2, 2, 1, 'bookshelf');
  b.set(2, 2, -1, 'bookshelf');
  b.set(2, 2, 0, 'bookshelf');
  b.set(2, 2, 1, 'bookshelf');
  b.set(0, 2, -2, 'campfire');
  b.set(-1, 2, 2, 'lantern', { half: 'bottom', role: 'light' });
  b.set(1, 2, 2, 'lantern', { half: 'bottom', role: 'light' });

  for (const dc of deckConfigs) {
    b.furnishRoom(dc.cx - dc.rw + 1, dc.y, dc.cz - dc.rd + 1, dc.cx + dc.rw - 1, dc.cz + dc.rd - 1, rng, {
      bed: true,
      storage: true,
      kitchen: true,
      library: true,
      carpet: true,
      table: true,
      light: true,
    });
  }

  return b;
}

// ============================================================================
// 2. AMETHYST GEODE VAULT BASE
// ============================================================================
function buildAmethystGeodeVaultBase(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const radius = Number(meta.params.radius || 11);
  const spires = Number(meta.params.spires || 5);
  const mezzH = Number(meta.params.mezzH || 6);
  const coreStyle = String(meta.params.coreStyle || 'octahedron');
  const theme = String(meta.params.theme || 'royal');

  const themes: Record<string, {
    outer: string; mid: string; crystal: string; floor: string; wood: string;
    slab: string; glass: string; light: string; fluid: string; accent: string; carpet: string;
  }> = {
    royal: { outer: 'basalt_pillar', mid: 'diorite', crystal: 'amethyst_block', floor: 'deepslate_tiles', wood: 'dark_oak_planks', slab: 'deepslate_slab', glass: 'tinted_glass', light: 'sea_lantern', fluid: 'water', accent: 'gold_block', carpet: 'carpet_blue' },
    obsidian: { outer: 'obsidian', mid: 'blackstone_bricks', crystal: 'amethyst_block', floor: 'blackstone_bricks', wood: 'crimson_planks', slab: 'blackstone_slab', glass: 'tinted_glass', light: 'soul_lantern', fluid: 'water', accent: 'amethyst_block', carpet: 'carpet_red' },
    astral: { outer: 'deepslate_bricks', mid: 'quartz_block', crystal: 'amethyst_block', floor: 'quartz_block', wood: 'birch_planks', slab: 'quartz_slab', glass: 'cyan_glass', light: 'sea_lantern', fluid: 'water', accent: 'gold_block', carpet: 'carpet_cream' },
    prismarine: { outer: 'cobbled_deepslate', mid: 'prismarine_bricks', crystal: 'amethyst_block', floor: 'prismarine_bricks', wood: 'warped_planks', slab: 'copper_slab', glass: 'cyan_glass', light: 'sea_lantern', fluid: 'water', accent: 'copper_block', carpet: 'carpet_emerald' },
    nether: { outer: 'blackstone_bricks', mid: 'nether_bricks', crystal: 'amethyst_block', floor: 'basalt_pillar', wood: 'crimson_planks', slab: 'blackstone_slab', glass: 'amber_glass', light: 'glowstone', fluid: 'lava', accent: 'gold_block', carpet: 'carpet_red' },
    lush: { outer: 'tuff_bricks', mid: 'diorite', crystal: 'amethyst_block', floor: 'moss_block', wood: 'spruce_planks', slab: 'spruce_slab', glass: 'glass_block', light: 'glowstone', fluid: 'water', accent: 'azalea_leaves', carpet: 'carpet_emerald' },
  };
  const t = themes[theme] || themes.royal;

  const b = new VoxelBuilder({
    foundation: t.outer,
    wall: t.crystal,
    wallAlt: t.mid,
    pillar: t.outer,
    roof: t.outer,
    roofSlab: t.slab,
    floor: t.floor,
    accent: t.accent,
    glass: t.glass,
    fence: 'iron_bars',
    light: t.light,
    carpet: t.carpet,
    foliage: 'azalea_leaves',
  });

  const cy = radius - 1;

  // === PHASE 1: Lower Geode Bowl & Mirror Pool ===
  b.phase(1);
  for (let dx = -radius - 2; dx <= radius + 2; dx++) {
    for (let dz = -radius - 2; dz <= radius + 2; dz++) {
      const horiz = Math.sqrt(dx * dx + dz * dz);
      if (horiz > radius + 1.5) continue;
      b.set(dx, 0, dz, horiz > radius - 1 ? t.outer : horiz > radius - 2.3 ? t.mid : t.floor, { role: 'foundation' });
      if (horiz <= radius - 3) {
        b.set(dx, 1, dz, horiz < 2.2 ? t.light : t.fluid);
      } else if (horiz <= radius - 1.5) {
        b.set(dx, 1, dz, t.crystal, { role: 'foundation' });
      }
    }
  }

  // === PHASE 2: Radial Walkways, Circular Mezzanine Balcony & Spiral Stair ===
  b.phase(2);
  // Central dais & 4 radial walkways across mirror pool
  b.circleFloor(0, 2, 0, 3.3, t.floor, { phase: 2, role: 'floor' });
  for (let r = 3; r <= radius - 1; r++) {
    for (let w = -1; w <= 1; w++) {
      b.set(r, 2, w, t.slab, { half: 'top', role: 'floor' });
      b.set(-r, 2, w, t.slab, { half: 'top', role: 'floor' });
      b.set(w, 2, r, t.slab, { half: 'top', role: 'floor' });
      b.set(w, 2, -r, t.slab, { half: 'top', role: 'floor' });
    }
  }

  // Upper circular mezzanine ring gallery at y = mezzH + 2
  const mezzY = mezzH + 2;
  for (let dx = -radius; dx <= radius; dx++) {
    for (let dz = -radius; dz <= radius; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d >= radius - 4.3 && d <= radius - 1.6 && dz < radius * 0.48) {
        b.set(dx, mezzY, dz, d < radius - 3.6 ? t.slab : t.wood, { phase: 2, role: 'floor' });
        if (d < radius - 3.5 && d >= radius - 4.3) {
          b.set(dx, mezzY + 1, dz, 'iron_bars', { phase: 5, role: 'fence' });
        }
      }
    }
  }

  // Sweeping spiral staircase hugging the inner West-North curve from y=2 to mezzY
  const stairSteps = (mezzY - 2) * 3;
  for (let i = 0; i <= stairSteps; i++) {
    const ang = Math.PI * 0.72 + (i / stairSteps) * Math.PI * 0.95;
    const sr = radius - 3.0;
    const sx = Math.round(Math.cos(ang) * sr);
    const sz = Math.round(Math.sin(ang) * sr);
    const sy = 2 + Math.floor((i / stairSteps) * (mezzY - 2));
    b.set(sx, sy, sz, t.slab, { phase: 2, half: i % 2 === 0 ? 'bottom' : 'top', role: 'floor' });
    b.set(sx, sy - 1, sz, t.crystal, { phase: 2, role: 'wall' });
  }

  // === PHASE 3: Concentric 3-Layer Geode Shell & Cutaway Archways ===
  b.phase(3);
  for (let dy = -cy + 1; dy <= radius + 1; dy++) {
    const y = cy + dy;
    if (y < 1 || y > radius * 2 - 2) continue;
    for (let dx = -radius - 2; dx <= radius + 2; dx++) {
      for (let dz = -radius - 2; dz <= radius + 2; dz++) {
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < radius - 1.3 || dist > radius + 1.4) continue;
        // Dramatic South cutaway circular archway revealing interior
        const archOpening = dz > radius * 0.36 && Math.sqrt(dx * dx + (y - 5.5) * (y - 5.5)) < radius * 0.62;
        if (archOpening) continue;
        // Side viewing glass portals on West & East
        const sidePortal = Math.abs(dx) > radius * 0.7 && Math.sqrt(dz * dz + (y - 5) * (y - 5)) < 3.1;
        if (sidePortal) {
          if (Math.abs(dist - radius) < 0.7) {
            b.set(dx, y, dz, t.glass, { phase: 3, role: 'glass', exteriorWall: true });
          }
          continue;
        }
        const phase = y >= radius + 3 ? 4 : 3;
        let mat = t.crystal;
        if (dist > radius + 0.35) mat = t.outer;
        else if (dist > radius - 0.45) mat = t.mid;
        else mat = rng.chance(0.18) ? t.mid : t.crystal;
        b.set(dx, y, dz, mat, { phase, role: phase === 4 ? 'roof' : 'wall', exteriorWall: true });
      }
    }
  }

  // Circular amethyst & gold archway ring framing the front South cutaway
  for (let a = 0; a < 36; a++) {
    const ang = (a / 36) * Math.PI * 2;
    const ax = Math.round(Math.cos(ang) * (radius * 0.62));
    const ay = Math.round(5.5 + Math.sin(ang) * (radius * 0.62));
    if (ay >= 2 && ay <= radius * 2 - 2) {
      const az = Math.round(Math.sqrt(Math.max(1, radius * radius - ax * ax - (ay - cy) * (ay - cy))));
      b.set(ax, ay, az, a % 3 === 0 ? t.accent : t.crystal, { phase: 3, role: 'trim' });
    }
  }

  // === PHASE 4: Crown Oculus & Ribbed Top Vault ===
  b.phase(4);
  const topY = cy + radius;
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d <= 2.5) {
        b.set(dx, topY, dz, t.glass, { phase: 4, role: 'glass' });
      } else if (d <= 3.6) {
        b.set(dx, topY, dz, t.accent, { phase: 4, role: 'roofTrim' });
      }
    }
  }

  // === PHASE 5: Jagged Crystal Spires, Hanging Chains & Base Outcrops ===
  b.phase(5);
  for (let i = 0; i < spires; i++) {
    const ang = -Math.PI * 0.85 + (i / Math.max(1, spires - 1)) * Math.PI * 1.1;
    const sx = Math.round(Math.cos(ang) * (radius - 1.5));
    const sz = Math.round(Math.sin(ang) * (radius - 1.5));
    const sy = rng.int(4, radius + 2);
    const tx = Math.round(Math.cos(ang) * (radius - 5.2));
    const tz = Math.round(Math.sin(ang) * (radius - 5.2));
    const ty = sy + rng.int(-2, 2);
    drawLine3D(b, sx, sy, sz, tx, ty, tz, t.crystal, 5, 'accent');
    b.set(tx, ty, tz, t.light, { phase: 5, role: 'light' });
  }
  // Hanging chain lanterns from the geode crown
  for (const [lx, lz] of [[-4, -2], [4, -2], [0, -5], [-3, 3], [3, 3]]) {
    for (let y = topY - 1; y >= mezzY + 4; y--) {
      b.set(lx, y, lz, 'chain', { phase: 5 });
    }
    b.set(lx, mezzY + 3, lz, theme === 'obsidian' ? 'soul_lantern' : 'lantern', { phase: 5, half: 'top', role: 'light' });
  }
  // Exterior geode crystal outcrops at base
  for (const [ox, oz] of [[-radius, 4], [radius, 4], [-radius + 2, -radius + 3], [radius - 2, -radius + 3]]) {
    b.set(ox, 1, oz, t.outer, { phase: 5 });
    b.set(ox, 2, oz, t.crystal, { phase: 5 });
    b.set(ox, 3, oz, t.crystal, { phase: 5 });
    if (theme === 'lush') b.set(ox, 4, oz, 'azalea_leaves', { phase: 5 });
  }

  // === PHASE 6: Floating Enchanting Core & Geode Sanctuary Interiors ===
  b.phase(6);
  // Central level-30 enchanting dais at y=3
  b.set(0, 3, 0, 'enchanting_table');
  const bookOffsets: [number, number][] = [
    [-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2],
    [-2, -1], [-2, 0], [-2, 1], [2, -1], [2, 0], [2, 1],
    [-2, 2], [2, 2],
  ];
  for (const [bx, bz] of bookOffsets) {
    b.set(bx, 3, bz, 'bookshelf');
    if (Math.abs(bx) === 2 && bz <= 0) b.set(bx, 4, bz, 'bookshelf');
  }
  b.set(-1, 3, 0, t.carpet);
  b.set(1, 3, 0, t.carpet);
  b.set(0, 3, 1, t.carpet);
  b.set(0, 3, -1, t.carpet);

  // Floating Arcane Core hovering above the enchanting table!
  const coreY = mezzY + 2;
  b.set(0, coreY, 0, t.light, { role: 'light' });
  if (coreStyle === 'octahedron' || coreStyle === 'lotus') {
    for (const [dx, dy, dz] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]]) {
      b.set(dx, coreY + dy, dz, t.crystal);
    }
    b.set(0, coreY + 2, 0, t.accent);
    b.set(0, coreY - 2, 0, t.accent);
    if (coreStyle === 'lotus') {
      for (const [dx, dz] of [[2,0],[-2,0],[0,2],[0,-2]]) b.set(dx, coreY, dz, t.accent);
    }
  } else if (coreStyle === 'rings' || coreStyle === 'conduit') {
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      b.set(Math.round(Math.cos(ang) * 2.5), coreY + Math.round(Math.sin(ang) * 1.2), Math.round(Math.sin(ang) * 2.5), a % 2 === 0 ? t.accent : t.crystal);
    }
  } else {
    // spire / beacon
    for (let dy = -2; dy <= 3; dy++) {
      b.set(0, coreY + dy, 0, dy === 0 ? t.light : t.crystal);
    }
    for (const [dx, dz] of [[1,1],[-1,1],[1,-1],[-1,-1]]) b.set(dx, coreY, dz, t.accent);
  }

  // Mezzanine storage, alchemy & sleeping quarters
  b.set(-radius + 4, mezzY + 1, -2, 'bed_emerald', { facing: 'north' });
  b.set(-radius + 4, mezzY + 1, -1, 'chest', { facing: 'east' });
  b.set(-radius + 4, mezzY + 1, 0, 'barrel');
  b.set(radius - 4, mezzY + 1, -2, 'crafting_table');
  b.set(radius - 4, mezzY + 1, -1, 'blast_furnace', { facing: 'west' });
  b.set(radius - 4, mezzY + 1, 0, 'anvil');
  b.set(radius - 4, mezzY + 1, 1, 'cauldron');
  b.set(0, mezzY + 1, -radius + 3, 'chest', { facing: 'south' });
  b.set(-1, mezzY + 1, -radius + 3, 'chest', { facing: 'south' });
  b.set(1, mezzY + 1, -radius + 3, 'bookshelf');

  return b;
}

// ============================================================================
// 3. DEEPSLATE VAULT BUNKER
// ============================================================================
function buildDeepslateVaultBunker(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const halfW = Number(meta.params.halfW || 10);
  const halfD = Number(meta.params.halfD || 8);
  const hallH = Number(meta.params.hallH || 8);
  const coreFluid = String(meta.params.coreFluid || 'sea_lantern');
  const wings = Number(meta.params.wings || 2);
  const theme = String(meta.params.theme || 'aegis');

  const themes: Record<string, {
    wall: string; trim: string; copper: string; floor: string; stair: string;
    slab: string; glass: string; light: string; metal: string;
  }> = {
    aegis: { wall: 'deepslate_bricks', trim: 'deepslate_tiles', copper: 'copper_block', floor: 'cobbled_deepslate', stair: 'deepslate_stairs', slab: 'deepslate_slab', glass: 'tinted_glass', light: 'sea_lantern', metal: 'iron_block' },
    fallout: { wall: 'gray_concrete', trim: 'light_gray_concrete', copper: 'iron_block', floor: 'andesite', stair: 'stone_brick_stairs', slab: 'stone_brick_slab', glass: 'glass_block', light: 'redstone_lamp', metal: 'iron_block' },
    magma: { wall: 'basalt_pillar', trim: 'blackstone_bricks', copper: 'copper_warm', floor: 'blackstone_bricks', stair: 'blackstone_stairs', slab: 'blackstone_slab', glass: 'amber_glass', light: 'glowstone', metal: 'gold_block' },
    cryo: { wall: 'deepslate_tiles', trim: 'quartz_block', copper: 'cyan_glass', floor: 'white_concrete', stair: 'quartz_stairs', slab: 'quartz_slab', glass: 'cyan_glass', light: 'sea_lantern', metal: 'iron_block' },
    steampunk: { wall: 'tuff_bricks', trim: 'copper_warm', copper: 'copper_block', floor: 'deepslate_bricks', stair: 'copper_stairs', slab: 'copper_slab', glass: 'amber_glass', light: 'lantern', metal: 'copper_warm' },
    citadel: { wall: 'blackstone_bricks', trim: 'obsidian', copper: 'gold_block', floor: 'deepslate_tiles', stair: 'blackstone_stairs', slab: 'blackstone_slab', glass: 'tinted_glass', light: 'soul_lantern', metal: 'gold_block' },
  };
  const t = themes[theme] || themes.aegis;

  const b = new VoxelBuilder({
    foundation: t.wall,
    wall: t.wall,
    wallAlt: t.trim,
    trim: t.copper,
    pillar: t.trim,
    roof: t.trim,
    roofStair: t.stair,
    roofSlab: t.slab,
    floor: t.floor,
    accent: t.copper,
    glass: t.glass,
    fence: 'iron_bars',
    light: t.light,
    door: 'iron_door',
    carpet: 'carpet_blue',
  });

  const wingW = 6;
  const wingHalfD = Math.max(4, halfD - 2);

  // === PHASE 1: Armored Sub-Slab, Hydroponic Pads & Conduit Trenches ===
  b.phase(1);
  b.fill(-halfW - 1, 0, -halfD - 1, halfW + 1, 0, halfD + 2, t.wall, { role: 'foundation' });
  // West & East Hydroponic wing foundations
  b.fill(-halfW - wingW, 0, -wingHalfD, -halfW, 0, wingHalfD, t.wall, { role: 'foundation' });
  b.fill(halfW, 0, -wingHalfD, halfW + wingW, 0, wingHalfD, t.wall, { role: 'foundation' });
  // Optional 3rd North Armory/Command extension wing
  if (wings >= 3) {
    b.fill(-5, 0, -halfD - 6, 5, 0, -halfD, t.wall, { role: 'foundation' });
  }
  // Sub-floor glowing reactor cooling sump
  b.circleFloor(0, 0, 0, 3.2, coreFluid === 'lava' ? 'lava' : 'water', { phase: 1 });
  b.set(0, 0, 0, t.metal, { phase: 1 });

  // === PHASE 2: Main Deck, Catwalk Mezzanine, Entry Ramp & Grow-Bed Curbs ===
  b.phase(2);
  b.fill(-halfW, 1, -halfD, halfW, 1, halfD, t.floor, { role: 'floor' });
  b.fill(-halfW - wingW + 1, 1, -wingHalfD + 1, -halfW, 1, wingHalfD - 1, t.floor, { role: 'floor' });
  b.fill(halfW, 1, -wingHalfD + 1, halfW + wingW - 1, 1, wingHalfD - 1, t.floor, { role: 'floor' });
  if (wings >= 3) {
    b.fill(-4, 1, -halfD - 5, 4, 1, -halfD, t.floor, { role: 'floor' });
  }
  // Reactor pit opening in center floor
  b.clear(-2, 1, -2, 2, 1, 2);
  // Armored South entry ramp
  for (let x = -2; x <= 2; x++) {
    b.set(x, 1, halfD + 1, t.trim, { role: 'floor' });
    b.set(x, 1, halfD + 2, t.stair, { facing: 'north', half: 'bottom', role: 'floor' });
  }
  // Elevated perimeter catwalk at y=5
  const catY = Math.min(hallH - 3, 5);
  for (let x = -halfW + 1; x <= halfW - 1; x++) {
    for (let z = -halfD + 1; z <= halfD - 1; z++) {
      if (Math.abs(x) >= halfW - 2 || Math.abs(z) >= halfD - 2) {
        b.set(x, catY, z, t.slab, { half: 'top', role: 'floor' });
      }
    }
  }
  // Stairs up to catwalk on NW & NE corners
  for (let s = 0; s < catY - 1; s++) {
    b.set(-halfW + 2, 2 + s, -halfD + 2 + s, t.stair, { facing: 'south', role: 'floor' });
    b.set(halfW - 2, 2 + s, -halfD + 2 + s, t.stair, { facing: 'south', role: 'floor' });
  }

  // === PHASE 3: Brutalist Bunker Shell, Piston Blast Door & Glazed Hydroponic Bays ===
  b.phase(3);
  b.hollowBox(-halfW, 2, -halfD, halfW, hallH, halfD, t.wall, { role: 'wall', exteriorWall: true });
  // Heavy copper/metal corner & bay structural ribs
  for (let x = -halfW; x <= halfW; x += 4) {
    for (let y = 2; y <= hallH; y++) {
      b.set(x, y, -halfD, t.trim, { role: 'pillar', exteriorWall: true });
      b.set(x, y, halfD, t.trim, { role: 'pillar', exteriorWall: true });
    }
  }
  // Horizontal copper armor belt
  for (let x = -halfW; x <= halfW; x++) {
    b.set(x, 4, -halfD, t.copper, { role: 'trim', exteriorWall: true });
    b.set(x, 4, halfD, t.copper, { role: 'trim', exteriorWall: true });
  }

  // Monumental Front South PISTON BLAST DOOR Portal!
  b.clear(-2, 2, halfD, 2, 5, halfD);
  for (let y = 2; y <= 5; y++) {
    b.set(-3, y, halfD + 1, t.copper, { role: 'trim' });
    b.set(3, y, halfD + 1, t.copper, { role: 'trim' });
    // Exposed sticky pistons framing the blast door!
    b.set(-2, y, halfD, 'piston', { facing: 'east' });
    b.set(2, y, halfD, 'piston', { facing: 'west' });
  }
  b.fill(-3, 6, halfD + 1, 3, 6, halfD + 1, t.copper, { role: 'trim' });
  b.set(-1, 2, halfD, 'iron_door', { facing: 'south' });
  b.set(1, 2, halfD, 'iron_door', { facing: 'south' });
  b.set(0, 6, halfD + 1, 'redstone_lamp');
  b.set(-2, 6, halfD + 1, 'redstone_lamp');
  b.set(2, 6, halfD + 1, 'redstone_lamp');

  // Flanking Hydroponic Wings (West & East) with wide arched entryways & glass walls
  const wingH = Math.min(hallH - 1, 6);
  for (const side of [-1, 1]) {
    const xMin = side === -1 ? -halfW - wingW : halfW;
    const xMax = side === -1 ? -halfW : halfW + wingW;
    b.hollowBox(xMin, 2, -wingHalfD, xMax, wingH, wingHalfD, t.wall, { role: 'wall', exteriorWall: true });
    // Glazed hydroponic viewing windows along South & North wing faces
    for (let x = xMin + 1; x <= xMax - 1; x++) {
      for (let y = 3; y <= wingH - 1; y++) {
        b.set(x, y, wingHalfD, t.glass, { role: 'glass', exteriorWall: true });
        b.set(x, y, -wingHalfD, t.glass, { role: 'glass', exteriorWall: true });
      }
    }
    // Clear interior hallway opening from central hall into wing
    b.clear(side * halfW, 2, -2, side * halfW, 4, 2);
  }

  // Optional 3rd North Armory/Command Wing
  if (wings >= 3) {
    b.hollowBox(-5, 2, -halfD - 6, 5, wingH, -halfD, t.wall, { role: 'wall', exteriorWall: true });
    b.clear(-2, 2, -halfD, 2, 4, -halfD);
    for (let x = -3; x <= 3; x++) {
      b.set(x, 3, -halfD - 6, t.glass, { role: 'glass', exteriorWall: true });
      b.set(x, 4, -halfD - 6, t.glass, { role: 'glass', exteriorWall: true });
    }
  }

  // === PHASE 4: Sloped Brutalist Ribbed Roof, Skylights & Exhaust Shafts ===
  b.phase(4);
  b.fill(-halfW, hallH + 1, -halfD, halfW, hallH + 1, halfD, t.trim, { role: 'roof' });
  b.fill(-halfW + 2, hallH + 2, -halfD + 2, halfW - 2, hallH + 2, halfD - 2, t.wall, { role: 'roof' });
  // Armored skylight over central reactor
  b.fill(-2, hallH + 1, -2, 2, hallH + 2, 2, t.glass, { role: 'glass' });
  // Transverse copper roof ribs
  for (let x = -halfW; x <= halfW; x += 4) {
    b.fill(x, hallH + 2, -halfD + 1, x, hallH + 2, halfD - 1, t.copper, { role: 'roofTrim' });
  }
  // Wing roofs with glass grow skylights
  for (const side of [-1, 1]) {
    const xMin = side === -1 ? -halfW - wingW : halfW;
    const xMax = side === -1 ? -halfW : halfW + wingW;
    b.fill(xMin, wingH + 1, -wingHalfD, xMax, wingH + 1, wingHalfD, t.trim, { role: 'roof' });
    b.fill(xMin + 1, wingH + 1, -wingHalfD + 2, xMax - 1, wingH + 1, wingHalfD - 2, t.glass, { role: 'glass' });
  }
  if (wings >= 3) {
    b.fill(-5, wingH + 1, -halfD - 6, 5, wingH + 1, -halfD, t.trim, { role: 'roof' });
  }

  // === PHASE 5: External Copper Pipes, Ventilation Shafts & Blast Beacons ===
  b.phase(5);
  // Roof ventilation towers
  for (const [vx, vz] of [[-halfW + 3, -halfD + 2], [halfW - 3, -halfD + 2]]) {
    b.fill(vx, hallH + 2, vz, vx + 1, hallH + 4, vz + 1, t.wall);
    b.fill(vx, hallH + 5, vz, vx + 1, hallH + 5, vz + 1, 'iron_bars');
    b.set(vx, hallH + 3, vz, 'campfire');
  }
  // Exposed redstone trigger conduit along front entrance flank
  for (let x = -5; x <= -3; x++) {
    b.set(x, 1, halfD + 1, t.trim);
    b.set(x, 2, halfD + 1, x === -4 ? 'repeater' : 'redstone_dust', { facing: 'east' });
  }
  for (let x = 3; x <= 5; x++) {
    b.set(x, 1, halfD + 1, t.trim);
    b.set(x, 2, halfD + 1, x === 4 ? 'repeater' : 'redstone_dust', { facing: 'west' });
  }
  // Entry security bollards & lights
  for (const sx of [-4, 4]) {
    b.set(sx, 2, halfD + 2, t.copper);
    b.set(sx, 3, halfD + 2, 'iron_bars');
    b.set(sx, 4, halfD + 2, t.light, { half: 'bottom', role: 'light' });
  }
  // Catwalk safety railings
  for (let x = -halfW + 2; x <= halfW - 2; x++) {
    b.setIfEmpty(x, catY + 1, -halfD + 2, 'iron_bars', { role: 'fence' });
    b.setIfEmpty(x, catY + 1, halfD - 2, 'iron_bars', { role: 'fence' });
  }

  // === PHASE 6: Central Glowing Reactor Core, Hydroponic Farms & Command Vault ===
  b.phase(6);
  // Central glowing reactor column from y=1..hallH
  for (let y = 1; y <= hallH; y++) {
    b.set(0, y, 0, coreFluid);
    const isCoil = y % 2 === 0;
    for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      b.set(dx, y, dz, isCoil ? t.copper : t.glass);
    }
    if (isCoil) {
      for (const [dx, dz] of [[1,1],[-1,1],[1,-1],[-1,-1]]) {
        b.set(dx, y, dz, 'iron_bars');
      }
    }
  }

  // Both Hydroponic Bays populated with irrigated crops + overhead grow-lights
  for (const side of [-1, 1]) {
    const xStart = side === -1 ? -halfW - wingW + 1 : halfW + 1;
    const xEnd = side === -1 ? -halfW - 1 : halfW + wingW - 1;
    for (let x = xStart; x <= xEnd; x++) {
      b.set(x, 1, 0, 'water');
      for (const z of [-2, -1, 1, 2]) {
        if (Math.abs(z) <= wingHalfD - 1) {
          b.set(x, 1, z, 'farmland');
          b.set(x, 2, z, side === -1 ? 'wheat' : 'carrot_crop');
        }
      }
      if (x % 2 === 0) {
        b.set(x, wingH, 0, 'sea_lantern', { role: 'light' });
      }
    }
  }

  // Command Ops Console & Storage Wall along North side
  for (let x = -4; x <= 4; x++) {
    b.set(x, 2, -halfD + 1, Math.abs(x) <= 1 ? 'crafting_table' : 'chest', { facing: 'south' });
    b.set(x, 3, -halfD + 1, Math.abs(x) <= 1 ? 'redstone_lamp' : 'barrel');
    if (x % 2 === 0) b.set(x, 4, -halfD + 1, 'hopper', { facing: 'south' });
  }
  b.set(-halfW + 1, 2, halfD - 2, 'bed_red', { facing: 'north' });
  b.set(-halfW + 1, 2, halfD - 3, 'blast_furnace', { facing: 'east' });
  b.set(halfW - 1, 2, halfD - 2, 'anvil');
  b.set(halfW - 1, 2, halfD - 3, 'enchanting_table');
  b.set(0, 2, -halfD + 3, 'table');
  b.set(-1, 2, -halfD + 3, 'chair', { facing: 'east' });
  b.set(1, 2, -halfD + 3, 'chair', { facing: 'west' });
  if (rng.chance(1)) {
    b.set(0, 3, -halfD + 1, 'painting', { facing: 'south' });
  }

  return b;
}

// ============================================================================
// 4. SUBTERRANEAN DWARF FORGE HALL
// ============================================================================
function buildSubterraneanDwarfForgeHall(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const bays = Number(meta.params.bays || 4);
  const halfW = Number(meta.params.halfW || 8);
  const archH = Number(meta.params.archH || 14);
  const lavaFalls = Boolean(meta.params.lavaFalls);
  const theme = String(meta.params.theme || 'khazad');

  const themes: Record<string, {
    stone: string; dark: string; trim: string; stair: string; slab: string;
    gold: string; banner: string; carpet: string; light: string;
  }> = {
    khazad: { stone: 'deepslate_bricks', dark: 'deepslate_tiles', trim: 'cobbled_deepslate', stair: 'deepslate_stairs', slab: 'deepslate_slab', gold: 'gold_block', banner: 'banner_gold', carpet: 'carpet_red', light: 'lantern' },
    ironcrown: { stone: 'stone_bricks', dark: 'cracked_stone_bricks', trim: 'andesite', stair: 'stone_brick_stairs', slab: 'stone_brick_slab', gold: 'iron_block', banner: 'banner_red', carpet: 'carpet_red', light: 'lantern' },
    abyssal: { stone: 'blackstone_bricks', dark: 'basalt_pillar', trim: 'obsidian', stair: 'blackstone_stairs', slab: 'blackstone_slab', gold: 'gold_block', banner: 'banner_red', carpet: 'carpet_red', light: 'soul_lantern' },
    coppervein: { stone: 'tuff_bricks', dark: 'deepslate_bricks', trim: 'copper_warm', stair: 'copper_stairs', slab: 'copper_slab', gold: 'copper_warm', banner: 'banner_gold', carpet: 'carpet_gold', light: 'lantern' },
    mithril: { stone: 'granite', dark: 'stone_bricks', trim: 'diorite', stair: 'stone_brick_stairs', slab: 'stone_brick_slab', gold: 'gold_block', banner: 'banner_gold', carpet: 'carpet_blue', light: 'sea_lantern' },
    crimson: { stone: 'nether_bricks', dark: 'blackstone_bricks', trim: 'crimson_stem', stair: 'red_nether_stairs', slab: 'blackstone_slab', gold: 'gold_block', banner: 'banner_red', carpet: 'carpet_gold', light: 'soul_lantern' },
  };
  const t = themes[theme] || themes.khazad;

  const b = new VoxelBuilder({
    foundation: t.dark,
    wall: t.stone,
    wallAlt: t.trim,
    pillar: t.dark,
    roof: t.dark,
    roofStair: t.stair,
    roofSlab: t.slab,
    floor: t.stone,
    accent: t.gold,
    fence: 'iron_bars',
    light: t.light,
    carpet: t.carpet,
  });

  const bayLen = 5;
  const halfL = Math.floor((bays * bayLen) / 2) + 2;
  const lavaX = halfW - 3;

  // === PHASE 1: Hall Sub-Floor & Twin Glowing Molten Lava Channels ===
  b.phase(1);
  b.fill(-halfW - 1, -1, -halfL - 1, halfW + 1, -1, halfL + 1, t.dark, { role: 'foundation' });
  b.fill(-halfW - 1, 0, -halfL - 1, halfW + 1, 0, halfL + 1, t.stone, { role: 'foundation' });
  // Twin sunken molten lava troughs flanking the ceremonial nave!
  for (let z = -halfL + 2; z <= halfL - 1; z++) {
    b.set(-lavaX, 0, z, 'lava');
    b.set(-lavaX + 1, 0, z, 'lava');
    b.set(lavaX, 0, z, 'lava');
    b.set(lavaX - 1, 0, z, 'lava');
  }
  // Cross lava trough behind throne dais
  for (let x = -lavaX; x <= lavaX; x++) {
    b.set(x, 0, -halfL + 2, 'lava');
  }

  // === PHASE 2: Ceremonial Bridge Aisle, Side Walkways & Stepped Throne Dais ===
  b.phase(2);
  // Central raised ceremonial stone aisle
  b.fill(-lavaX + 2, 1, -halfL + 3, lavaX - 2, 1, halfL + 1, t.stone, { role: 'floor' });
  // Side smelter ledges
  b.fill(-halfW, 1, -halfL + 1, -lavaX - 1, 1, halfL, t.dark, { role: 'floor' });
  b.fill(lavaX + 1, 1, -halfL + 1, halfW, 1, halfL, t.dark, { role: 'floor' });
  // Transverse bridges crossing the lava troughs at each pillar bay
  for (let bi = 0; bi <= bays; bi++) {
    const bz = -halfL + 3 + bi * bayLen;
    if (bz > halfL - 1) continue;
    b.fill(-lavaX - 1, 1, bz - 1, lavaX + 1, 1, bz + 1, t.trim, { role: 'floor' });
  }
  // Grand Stepped Dwarven Throne & Anvil Dais at North end (-z)
  b.fill(-4, 2, -halfL + 3, 4, 2, -halfL + 7, t.dark, { role: 'floor' });
  b.fill(-3, 3, -halfL + 3, 3, 3, -halfL + 5, t.stone, { role: 'floor' });
  for (let x = -2; x <= 2; x++) {
    b.set(x, 2, -halfL + 8, t.stair, { facing: 'north', role: 'floor' });
    b.set(x, 3, -halfL + 6, t.stair, { facing: 'north', role: 'floor' });
  }

  // === PHASE 3: Colossal Dwarven Pillars, Smelter Alcoves & Carved Back Wall ===
  b.phase(3);
  // Outer hall retaining walls (South end left grandly arched open for dramatic viewing!)
  b.fill(-halfW - 1, 1, -halfL - 1, -halfW - 1, archH - 2, halfL, t.stone, { role: 'wall', exteriorWall: true });
  b.fill(halfW + 1, 1, -halfL - 1, halfW + 1, archH - 2, halfL, t.stone, { role: 'wall', exteriorWall: true });
  b.fill(-halfW - 1, 1, -halfL - 1, halfW + 1, archH + 1, -halfL - 1, t.dark, { role: 'wall', exteriorWall: true });

  // Colossal stepped dwarven columns at every bay
  const colX = lavaX - 2;
  for (let bi = 0; bi <= bays; bi++) {
    const bz = -halfL + 3 + bi * bayLen;
    if (bz > halfL) continue;
    for (const side of [-1, 1]) {
      const px = side * colX;
      for (let y = 2; y <= archH - 3; y++) {
        b.set(px, y, bz, y % 4 === 0 ? t.gold : t.dark, { role: 'pillar' });
        b.set(px + side, y, bz, t.stone, { role: 'pillar' });
      }
      // Carved stepped pillar bases & capitals
      b.set(px - side, 2, bz, t.stair, { facing: side === -1 ? 'west' : 'east', role: 'trim' });
      b.set(px - side, archH - 4, bz, t.stair, { facing: side === -1 ? 'west' : 'east', half: 'top', role: 'trim' });
      b.set(px, 2, bz - 1, t.trim);
      b.set(px, 2, bz + 1, t.trim);
    }
    // Hooded wall smelter alcove partitions between bays
    if (bi < bays) {
      const midZ = bz + Math.floor(bayLen / 2);
      for (const side of [-1, 1]) {
        const wx = side * halfW;
        b.fill(wx, 5, midZ - 1, wx, 7, midZ + 1, t.dark, { role: 'trim' });
        b.set(wx - side, 5, midZ - 1, t.stair, { facing: side === -1 ? 'west' : 'east', half: 'top' });
        b.set(wx - side, 5, midZ + 1, t.stair, { facing: side === -1 ? 'west' : 'east', half: 'top' });
        b.set(wx, 4, midZ, 'iron_bars');
      }
    }
  }

  // Grand geometric carved dwarfs-gate relief framing South entrance
  for (let y = 2; y <= archH - 2; y++) {
    b.set(-halfW, y, halfL, t.dark, { role: 'pillar', exteriorWall: true });
    b.set(halfW, y, halfL, t.dark, { role: 'pillar', exteriorWall: true });
  }
  b.fill(-halfW, archH - 2, halfL, halfW, archH, halfL, t.gold, { role: 'trim', exteriorWall: true });

  // === PHASE 4: Ribbed Vaulted Barrel Ceiling & Transverse Arches ===
  b.phase(4);
  for (let z = -halfL; z <= halfL; z++) {
    const isRib = (z - (-halfL + 3)) % bayLen === 0;
    for (let x = -halfW - 1; x <= halfW + 1; x++) {
      const u = x / (halfW + 1);
      const vaultY = Math.round(archH - 4 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.2);
      b.set(x, vaultY, z, isRib ? (Math.abs(x) <= 1 ? t.gold : t.dark) : t.stone, { role: isRib ? 'roofTrim' : 'roof', exteriorWall: true });
      if (isRib && Math.abs(x) <= halfW - 1) {
        b.set(x, vaultY - 1, z, t.trim, { role: 'roofTrim' });
      }
    }
  }

  // === PHASE 5: Hanging Crucible Chains, Banners & Rear Magma Falls ===
  b.phase(5);
  for (let bi = 0; bi < bays; bi++) {
    const midZ = -halfL + 3 + bi * bayLen + Math.floor(bayLen / 2);
    if (midZ > halfL - 2) continue;
    // Center hanging chandelier brazier
    placeChandelier(b, 0, archH, midZ, 3, t.dark, t.light, false, 5);
    // Flanking crucible chains hanging over lava troughs
    for (const side of [-1, 1]) {
      for (let y = archH - 2; y >= 5; y--) {
        b.set(side * lavaX, y, midZ, 'chain');
      }
      b.set(side * lavaX, 4, midZ, 'cauldron');
      // Pillar banners
      b.set(side * (colX - 1), 6, midZ - 2, t.banner);
      b.set(side * (colX - 1), 5, midZ - 2, t.banner);
    }
  }
  if (lavaFalls) {
    for (const sx of [-lavaX, lavaX]) {
      for (let y = 1; y <= archH - 3; y++) {
        b.set(sx, y, -halfL, 'lava');
      }
    }
  }
  // Entrance brazier torches
  for (const sx of [-colX, colX]) {
    b.set(sx, 2, halfL + 1, t.dark);
    b.set(sx, 3, halfL + 1, 'campfire');
  }

  // === PHASE 6: Blast Furnace Batteries, Royal Dwarf Throne & Gold Treasure ===
  b.phase(6);
  // Ceremonial carpet runner down the center bridge
  for (let z = -halfL + 8; z <= halfL; z++) {
    b.set(0, 2, z, t.carpet);
    b.set(-1, 2, z, t.carpet);
    b.set(1, 2, z, t.carpet);
  }
  // Smelter alcoves along both walls
  for (let bi = 0; bi < bays; bi++) {
    const midZ = -halfL + 3 + bi * bayLen + Math.floor(bayLen / 2);
    if (midZ > halfL - 2) continue;
    for (const side of [-1, 1]) {
      const fx = side * halfW;
      const face: BlockFacing = side === -1 ? 'east' : 'west';
      b.set(fx, 2, midZ - 1, 'blast_furnace', { facing: face });
      b.set(fx, 2, midZ, 'blast_furnace', { facing: face });
      b.set(fx, 2, midZ + 1, 'furnace', { facing: face });
      b.set(fx, 3, midZ - 1, 'barrel');
      b.set(fx, 3, midZ + 1, 'hopper', { facing: face });
      b.set(fx - side, 2, midZ, 'anvil');
      b.set(fx - side, 2, midZ + 1, 'chest', { facing: face });
    }
  }
  // Royal Dwarven Throne & Treasure Hoard on North Dais
  b.fill(-1, 4, -halfL + 3, 1, 7, -halfL + 3, t.gold);
  b.set(0, 4, -halfL + 4, t.stair, { facing: 'south' });
  b.set(-1, 4, -halfL + 4, t.gold);
  b.set(1, 4, -halfL + 4, t.gold);
  b.set(0, 8, -halfL + 3, t.light, { half: 'bottom' });
  // Flanking treasure mounds & master forge
  for (const sx of [-3, 3]) {
    b.set(sx, 3, -halfL + 5, t.gold);
    b.set(sx, 3, -halfL + 6, rng.chance(0.5) ? t.gold : 'chest', { facing: 'south' });
    b.set(sx, 4, -halfL + 5, t.gold);
  }
  b.set(-2, 4, -halfL + 4, 'anvil');
  b.set(2, 4, -halfL + 4, 'crafting_table');

  return b;
}

// ============================================================================
// 5. UNDERWATER ATLANTIS DOME COMPLEX (contiguous)
// ============================================================================
function buildUnderwaterAtlantisDomeComplex(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const mainR = Number(meta.params.mainR || 9);
  const satR = Number(meta.params.satR || 5);
  const layout = String(meta.params.layout || 'linear');
  const tunnelLen = Number(meta.params.tunnelLen || 6);
  const theme = String(meta.params.theme || 'atlantis');

  const themes: Record<string, {
    stone: string; trim: string; glass: string; floor: string; pillar: string;
    slab: string; accent: string; light: string; bed: string; leaf: string;
  }> = {
    atlantis: { stone: 'prismarine_bricks', trim: 'gold_block', glass: 'cyan_glass', floor: 'quartz_block', pillar: 'quartz_pillar', slab: 'quartz_slab', accent: 'sea_lantern', light: 'sea_lantern', bed: 'bed_emerald', leaf: 'azalea_leaves' },
    coral: { stone: 'quartz_block', trim: 'prismarine_bricks', glass: 'glass_block', floor: 'sandstone', pillar: 'quartz_pillar', slab: 'quartz_slab', accent: 'sea_lantern', light: 'sea_lantern', bed: 'bed_red', leaf: 'azalea_leaves' },
    abyssal: { stone: 'deepslate_bricks', trim: 'copper_block', glass: 'tinted_glass', floor: 'deepslate_tiles', pillar: 'basalt_pillar', slab: 'deepslate_slab', accent: 'sea_lantern', light: 'soul_lantern', bed: 'bed_emerald', leaf: 'spruce_leaves' },
    rapture: { stone: 'copper_block', trim: 'gold_block', glass: 'cyan_glass', floor: 'deepslate_tiles', pillar: 'copper_warm', slab: 'copper_slab', accent: 'glowstone', light: 'sea_lantern', bed: 'bed_red', leaf: 'oak_leaves' },
    temple: { stone: 'sandstone', trim: 'prismarine_bricks', glass: 'cyan_glass', floor: 'cut_sandstone', pillar: 'quartz_pillar', slab: 'sandstone_slab', accent: 'gold_block', light: 'sea_lantern', bed: 'bed_emerald', leaf: 'azalea_leaves' },
    biosphere: { stone: 'quartz_block', trim: 'amethyst_block', glass: 'glass_block', floor: 'diorite', pillar: 'quartz_pillar', slab: 'quartz_slab', accent: 'amethyst_block', light: 'sea_lantern', bed: 'bed_emerald', leaf: 'cherry_leaves' },
  };
  const t = themes[theme] || themes.atlantis;

  const b = new VoxelBuilder({
    foundation: t.stone,
    wall: t.stone,
    wallAlt: t.trim,
    pillar: t.pillar,
    roof: t.glass,
    roofSlab: t.slab,
    floor: t.floor,
    accent: t.accent,
    glass: t.glass,
    fence: 'iron_bars',
    light: t.light,
    foliage: t.leaf,
    carpet: 'carpet_blue',
  });

  const dist = mainR + satR + tunnelLen - 2;
  let satA: [number, number] = [-dist, 0];
  let satB: [number, number] = [dist, 0];
  if (layout === 'triad') {
    satA = [-Math.round(dist * 0.78), -Math.round(dist * 0.58)];
    satB = [Math.round(dist * 0.78), -Math.round(dist * 0.58)];
  } else if (layout === 'angled') {
    satA = [-dist, 2];
    satB = [0, -dist];
  }

  const domes: { cx: number; cz: number; r: number; kind: 'main' | 'garden' | 'ops' }[] = [
    { cx: 0, cz: 0, r: mainR, kind: 'main' },
    { cx: satA[0], cz: satA[1], r: satR, kind: 'garden' },
    { cx: satB[0], cz: satB[1], r: satR, kind: 'ops' },
  ];

  // Helper to build a ribbed glass tunnel connecting two dome centers
  const buildGlassTunnel = (x1: number, z1: number, x2: number, z2: number, r1: number, r2: number) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const totalLen = Math.sqrt(dx * dx + dz * dz);
    const ux = dx / totalLen;
    const uz = dz / totalLen;
    const px = -uz;
    const pz = ux;
    const steps = Math.ceil(totalLen * 1.4);

    for (let i = 0; i <= steps; i++) {
      const dAlong = (i / steps) * totalLen;
      if (dAlong < r1 - 1.5 || dAlong > totalLen - r2 + 1.5) continue;
      const cx = x1 + ux * dAlong;
      const cz = z1 + uz * dAlong;
      const isRib = Math.round(dAlong) % 3 === 0;

      // Phase 1 & 2: Tunnel foundation & glowing deck
      for (let w = -2; w <= 2; w++) {
        const tx = Math.round(cx + px * w);
        const tz = Math.round(cz + pz * w);
        b.set(tx, 0, tz, t.stone, { phase: 1, role: 'foundation' });
        b.set(tx, 1, tz, Math.abs(w) === 2 ? t.light : t.floor, { phase: 2, role: 'floor' });
        // Clear interior corridor air
        if (Math.abs(w) <= 1) {
          b.clear(tx, 2, tz, tx, 4, tz);
        }
      }
      // Phase 3 & 4: Tunnel arched glass shell & structural rings
      for (const s of [-2, 2]) {
        const wx = Math.round(cx + px * s);
        const wz = Math.round(cz + pz * s);
        b.set(wx, 2, wz, isRib ? t.stone : t.glass, { phase: 3, role: isRib ? 'pillar' : 'glass', exteriorWall: true });
        b.set(wx, 3, wz, isRib ? t.trim : t.glass, { phase: 3, role: isRib ? 'trim' : 'glass', exteriorWall: true });
        b.set(wx, 4, wz, isRib ? t.stone : t.glass, { phase: 4, role: isRib ? 'roofTrim' : 'glass', exteriorWall: true });
      }
      for (let w = -1; w <= 1; w++) {
        const rx = Math.round(cx + px * w);
        const rz = Math.round(cz + pz * w);
        b.set(rx, 5, rz, isRib ? t.stone : t.glass, { phase: 4, role: isRib ? 'roofTrim' : 'glass', exteriorWall: true });
      }
    }
  };

  // === PHASE 1: Seabed Base Pads & Main Conduit Pool ===
  b.phase(1);
  for (const dm of domes) {
    b.circleFloor(dm.cx, 0, dm.cz, dm.r + 1.5, 'sand', { phase: 1 });
    b.circleFloor(dm.cx, 0, dm.cz, dm.r + 0.5, t.stone, { phase: 1, role: 'foundation' });
  }
  // Glowing conduit reflecting basin in main dome
  b.circleFloor(0, 1, 0, 3.6, 'water', { phase: 1 });
  b.circleFloor(0, 0, 0, 3.6, t.stone, { phase: 1, role: 'foundation' });
  b.set(0, 0, 0, 'sea_lantern', { phase: 1 });

  // === PHASE 2: Dome Floors & Central Gallery Ring ===
  b.phase(2);
  for (const dm of domes) {
    for (let dx = -dm.r; dx <= dm.r; dx++) {
      for (let dz = -dm.r; dz <= dm.r; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d > dm.r - 0.5) continue;
        if (dm.kind === 'main' && d <= 3.6) continue;
        const pat = (Math.abs(dx) + Math.abs(dz)) % 4 === 0 ? t.stone : t.floor;
        b.set(dm.cx + dx, 1, dm.cz + dz, d > dm.r - 1.5 ? t.light : pat, { phase: 2, role: 'floor' });
      }
    }
  }
  // Four bridges over the central conduit pool
  for (let r = 2; r <= 4; r++) {
    b.set(r, 1, 0, t.slab, { phase: 2, half: 'top' });
    b.set(-r, 1, 0, t.slab, { phase: 2, half: 'top' });
    b.set(0, 1, r, t.slab, { phase: 2, half: 'top' });
    b.set(0, 1, -r, t.slab, { phase: 2, half: 'top' });
  }

  // === PHASE 3 & 4: Three Geodesic Glass Domes with Meridian Ribs ===
  for (const dm of domes) {
    // Phase 3: Lower prismarine/stone perimeter collar & interior temple columns
    b.phase(3);
    b.cylinder(dm.cx, 2, dm.cz, dm.r, 1, t.stone, true, { phase: 3, role: 'wall', exteriorWall: true });
    if (dm.kind === 'main') {
      // 8 classical Atlantis interior columns ringing the conduit pool
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const px = Math.round(Math.cos(ang) * (dm.r - 3.2));
        const pz = Math.round(Math.sin(ang) * (dm.r - 3.2));
        for (let y = 2; y <= 6; y++) {
          b.set(px, y, pz, y === 6 ? t.trim : t.pillar, { phase: 3, axis: 'y', role: 'pillar' });
        }
      }
    }

    // Phase 4: Full hemispherical geodesic glass dome with structural ribs
    b.phase(4);
    for (let dy = 1; dy <= dm.r; dy++) {
      for (let dx = -dm.r; dx <= dm.r; dx++) {
        for (let dz = -dm.r; dz <= dm.r; dz++) {
          const dist3 = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist3 > dm.r + 0.35 || dist3 < dm.r - 0.85) continue;
          const onAxis = Math.abs(dx) === 0 || Math.abs(dz) === 0 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0;
          const isRib = onAxis && (dy % 2 === 0 || dy >= dm.r - 1);
          b.set(dm.cx + dx, 2 + dy, dm.cz + dz, isRib ? t.stone : t.glass, {
            phase: dy <= 2 ? 3 : 4,
            role: isRib ? 'roofTrim' : 'glass',
            exteriorWall: true,
          });
        }
      }
    }
    // Crown sea-lantern finial atop each dome
    b.set(dm.cx, dm.r + 3, dm.cz, t.trim, { phase: 4, role: 'roofTrim' });
    b.set(dm.cx, dm.r + 4, dm.cz, t.light, { phase: 4, role: 'light' });
  }

  // Connect central dome to both satellite domes with glowing glass tunnels (clears dome shell at joints!)
  buildGlassTunnel(0, 0, satA[0], satA[1], mainR, satR);
  buildGlassTunnel(0, 0, satB[0], satB[1], mainR, satR);

  // Front South pressurized entry airlock on main dome
  b.phase(3);
  for (let z = mainR - 1; z <= mainR + 2; z++) {
    b.fill(-2, 1, z, 2, 1, z, t.floor, { phase: 2 });
    b.fill(-2, 2, z, 2, 4, z, t.stone, { phase: 3 });
    b.clear(-1, 2, z, 1, 3, z);
  }
  b.set(0, 2, mainR + 2, 'iron_door', { phase: 3, facing: 'south' });
  b.set(0, 5, mainR + 2, 'sea_lantern', { phase: 5, role: 'light' });

  // === PHASE 5: Exterior Seabed Reef, Navigation Beacons & Kelp ===
  b.phase(5);
  const beaconSpots: [number, number][] = [
    [-mainR + 2, mainR + 2],
    [mainR - 2, mainR + 2],
    [satA[0], satA[1] + satR + 2],
    [satB[0], satB[1] + satR + 2],
  ];
  for (const [bx, bz] of beaconSpots) {
    for (let y = 1; y <= 5; y++) {
      b.set(bx, y, bz, y === 5 ? 'sea_lantern' : t.stone);
    }
    b.set(bx, 6, bz, t.slab, { half: 'bottom' });
  }
  // Seabed kelp & coral clusters outside domes
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const kr = mainR + rng.int(2, 4);
    const kx = Math.round(Math.cos(ang) * kr);
    const kz = Math.round(Math.sin(ang) * kr);
    if (b.has(kx, 2, kz)) continue;
    b.setIfEmpty(kx, 0, kz, 'sand');
    if (i % 2 === 0) {
      for (let h = 1; h <= rng.int(2, 4); h++) b.setIfEmpty(kx, h, kz, 'sugar_cane');
    } else {
      b.setIfEmpty(kx, 1, kz, rng.pick(['amethyst_block', 'prismarine_bricks', 'terracotta']));
    }
  }

  // === PHASE 6: Conduit Power Core, Botanical Dome & Ops Living Dome ===
  b.phase(6);
  // Central Dome: Monumental Prismarine & Gold Conduit Core
  b.set(0, 2, 0, t.stone);
  for (let y = 3; y <= 7; y++) {
    for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      if (y === 3 || y === 7) b.set(dx, y, dz, t.stone);
      else if (y === 5) b.set(dx, y, dz, t.trim);
    }
  }
  b.set(0, 5, 0, 'sea_lantern', { role: 'light' });
  b.set(0, 4, 0, t.accent);
  b.set(0, 6, 0, t.accent);
  b.set(0, 8, 0, t.light);

  // Satellite Dome A: Lush Botanical Garden & Crop Biosphere
  const [gx, gz] = satA;
  b.set(gx, 1, gz, 'water');
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (dx === 0 && dz === 0) continue;
      if (Math.abs(dx) + Math.abs(dz) <= 3) {
        b.set(gx + dx, 1, gz + dz, 'farmland');
        b.set(gx + dx, 2, gz + dz, (dx + dz) % 2 === 0 ? 'wheat' : 'carrot_crop');
      }
    }
  }
  b.set(gx - 3, 2, gz, 'barrel');
  b.set(gx + 3, 2, gz, 'chest', { facing: 'west' });
  b.set(gx, 2, gz - 3, 'flower_blue');
  b.set(gx, 2, gz + 3, 'flower_gold');

  // Satellite Dome B: Survival Command, Enchanting & Living Quarters
  const [ox, oz] = satB;
  b.set(ox, 2, oz, 'enchanting_table');
  for (const [dx, dz] of [[-2,-1],[-2,0],[-2,1],[2,-1],[2,0],[2,1],[0,-2],[-1,-2],[1,-2]]) {
    b.set(ox + dx, 2, oz + dz, 'bookshelf');
  }
  b.set(ox - 1, 2, oz + 2, t.bed, { facing: 'east' });
  b.set(ox + 1, 2, oz + 2, 'crafting_table');
  b.set(ox + 2, 2, oz + 2, 'blast_furnace', { facing: 'north' });
  b.set(ox - 2, 2, oz + 2, 'chest', { facing: 'north' });

  return b;
}

// ============================================================================
// 6. CIRCULAR MEGA STORAGE ROTUNDA (farms)
// ============================================================================
function buildCircularMegaStorageRotunda(meta: BlueprintMeta, _rng: RNG): VoxelBuilder {
  const outerR = Number(meta.params.outerR || 13);
  const alcoves = Number(meta.params.alcoves || 12);
  const tierH = Number(meta.params.tierH || 5);
  const domeType = String(meta.params.domeType || 'glass_ribbed');
  const theme = String(meta.params.theme || 'deepslate');

  const themes: Record<string, {
    stone: string; wall: string; wood: string; pillar: string; roof: string;
    slab: string; stair: string; glass: string; accent: string; light: string; fence: string;
  }> = {
    deepslate: { stone: 'deepslate_bricks', wall: 'deepslate_tiles', wood: 'spruce_planks', pillar: 'spruce_log', roof: 'deepslate_tiles', slab: 'deepslate_slab', stair: 'spruce_stairs', glass: 'glass_block', accent: 'copper_block', light: 'lantern', fence: 'spruce_fence' },
    imperial: { stone: 'quartz_block', wall: 'diorite', wood: 'birch_planks', pillar: 'quartz_pillar', roof: 'copper_block', slab: 'quartz_slab', stair: 'quartz_stairs', glass: 'cyan_glass', accent: 'gold_block', light: 'sea_lantern', fence: 'iron_bars' },
    timber: { stone: 'stone_bricks', wall: 'white_terracotta', wood: 'oak_planks', pillar: 'oak_log', roof: 'spruce_planks', slab: 'spruce_slab', stair: 'oak_stairs', glass: 'glass_pane', accent: 'cobblestone', light: 'lantern', fence: 'oak_fence' },
    industrial: { stone: 'bricks', wall: 'deepslate_bricks', wood: 'dark_oak_planks', pillar: 'dark_oak_log', roof: 'deepslate_tiles', slab: 'dark_oak_slab', stair: 'dark_oak_stairs', glass: 'tinted_glass', accent: 'copper_warm', light: 'redstone_lamp', fence: 'iron_bars' },
    zen: { stone: 'tuff_bricks', wall: 'white_concrete', wood: 'bamboo_planks', pillar: 'bamboo_block', roof: 'copper_block', slab: 'bamboo_slab', stair: 'bamboo_stairs', glass: 'glass_block', accent: 'prismarine_bricks', light: 'lantern', fence: 'bamboo_fence' },
    blackstone: { stone: 'blackstone_bricks', wall: 'basalt_pillar', wood: 'crimson_planks', pillar: 'crimson_stem', roof: 'blackstone_bricks', slab: 'blackstone_slab', stair: 'crimson_stairs', glass: 'amber_glass', accent: 'gold_block', light: 'soul_lantern', fence: 'iron_bars' },
  };
  const t = themes[theme] || themes.deepslate;

  const b = new VoxelBuilder({
    foundation: t.stone,
    wall: t.wall,
    wallAlt: t.wood,
    pillar: t.pillar,
    roof: t.roof,
    roofSlab: t.slab,
    roofStair: t.stair,
    floor: t.wood,
    accent: t.accent,
    glass: t.glass,
    fence: t.fence,
    light: t.light,
  });

  const totalWallH = tierH * 2 + 2;

  // === PHASE 1: Circular Foundation Plinth & Sorter Utility Ring ===
  b.phase(1);
  b.circleFloor(0, 0, 0, outerR + 1.5, t.stone, { phase: 1, role: 'foundation' });
  // Front South grand entrance pad
  b.fill(-3, 0, outerR, 3, 0, outerR + 3, t.stone, { role: 'foundation' });

  // === PHASE 2: Radial Mosaic Ground Floor, Upper Gallery Ring & Twin Curved Stairs ===
  b.phase(2);
  for (let dx = -outerR; dx <= outerR; dx++) {
    for (let dz = -outerR; dz <= outerR; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d > outerR - 0.5) continue;
      const ring = Math.round(d) % 3 === 0;
      b.set(dx, 1, dz, ring ? t.stone : t.wood, { phase: 2, role: 'floor' });
    }
  }
  // 2nd-tier wrap-around gallery walkway at y = tierH + 1
  const galY = tierH + 1;
  for (let dx = -outerR + 1; dx <= outerR - 1; dx++) {
    for (let dz = -outerR + 1; dz <= outerR - 1; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d >= outerR - 5.2 && d <= outerR - 1.0) {
        // Leave open atrium above South entrance
        if (dz > outerR - 5.5 && Math.abs(dx) <= 2) continue;
        b.set(dx, galY, dz, d < outerR - 4.4 ? t.accent : t.wood, { phase: 2, role: 'floor' });
      }
    }
  }
  // Twin curved staircases climbing to Tier 2 gallery
  for (const side of [-1, 1]) {
    for (let i = 0; i < tierH * 2; i++) {
      const ang = Math.PI * 0.5 + side * (0.28 + (i / (tierH * 2)) * 0.52);
      const sr = outerR - 5.2;
      const sx = Math.round(Math.cos(ang) * sr);
      const sz = Math.round(Math.sin(ang) * sr);
      const sy = 2 + Math.floor(i / 2);
      b.set(sx, sy, sz, t.slab, { phase: 2, half: i % 2 === 0 ? 'bottom' : 'top', role: 'floor' });
      b.set(sx, sy - 1, sz, t.stone, { phase: 2 });
    }
  }

  // === PHASE 3: Rotunda Drum Wall, Radial Alcove Piers & Arched Clerestory Windows ===
  b.phase(3);
  for (let y = 2; y <= totalWallH; y++) {
    b.cylinder(0, y, 0, outerR, 1, y === galY || y === totalWallH ? t.accent : t.stone, true, {
      phase: 3,
      role: 'wall',
      exteriorWall: true,
    });
  }
  // Tall arched upper clerestory windows & South grand doorway
  for (let i = 0; i < alcoves; i++) {
    const ang = (i / alcoves) * Math.PI * 2;
    const px = Math.round(Math.cos(ang) * (outerR - 1.5));
    const pz = Math.round(Math.sin(ang) * (outerR - 1.5));
    const innerX = Math.round(Math.cos(ang) * (outerR - 3.6));
    const innerZ = Math.round(Math.sin(ang) * (outerR - 3.6));
    // Radial partition pier between storage alcoves
    for (let y = 2; y <= totalWallH; y++) {
      b.set(px, y, pz, t.pillar, { phase: 3, axis: 'y', role: 'pillar' });
      if (y <= galY - 1 || y >= galY + 1) {
        b.set(innerX, y, innerZ, t.pillar, { phase: 3, axis: 'y', role: 'pillar' });
      }
    }
    // Upper tier window centered between piers
    const midAng = ang + Math.PI / alcoves;
    const wx = Math.round(Math.cos(midAng) * outerR);
    const wz = Math.round(Math.sin(midAng) * outerR);
    for (let y = galY + 2; y <= totalWallH - 2; y++) {
      b.set(wx, y, wz, t.glass, { phase: 3, role: 'glass', exteriorWall: true });
    }
  }
  // Clear monumental South entry archway
  b.clear(-2, 2, outerR - 2, 2, 5, outerR + 1);
  b.set(-1, 2, outerR, 'wooden_door', { phase: 3, facing: 'south' });
  b.set(1, 2, outerR, 'wooden_door', { phase: 3, facing: 'south' });

  // === PHASE 4: Ribbed Vaulted Skylight Dome ===
  b.phase(4);
  const domeBaseY = totalWallH + 1;
  const domeH = domeType === 'low_dome' ? Math.round(outerR * 0.5) : domeType === 'conical_lantern' ? Math.round(outerR * 0.85) : Math.round(outerR * 0.68);
  for (let dy = 0; dy <= domeH; dy++) {
    const frac = dy / domeH;
    const rAtY =
      domeType === 'conical_lantern'
        ? outerR * (1 - frac * 0.85)
        : outerR * Math.sqrt(Math.max(0.02, 1 - frac * frac * 0.92));
    const rCeil = Math.ceil(rAtY);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d > rAtY + 0.35 || d < rAtY - 1.05) continue;
        const ang = Math.atan2(dz, dx);
        const rib = Math.abs(Math.sin(ang * (alcoves / 2))) < 0.14;
        const isGlass =
          domeType === 'glass_ribbed' || domeType === 'stepped_glass'
            ? !rib && dy > 1
            : d < 3.8;
        b.set(dx, domeBaseY + dy, dz, isGlass ? t.glass : rib ? t.accent : t.roof, {
          phase: 4,
          role: isGlass ? 'glass' : rib ? 'roofTrim' : 'roof',
          exteriorWall: true,
        });
      }
    }
  }
  // Crown skylight lantern cupola
  b.cylinder(0, domeBaseY + domeH, 0, 2.5, 3, t.glass, true, { phase: 4, role: 'glass' });
  b.circleFloor(0, domeBaseY + domeH + 3, 0, 2.8, t.accent, { phase: 4, role: 'roofTrim' });
  b.set(0, domeBaseY + domeH + 4, 0, t.light, { phase: 4, role: 'light' });

  // === PHASE 5: Exterior Buttresses, Entry Portico & Gallery Railings ===
  b.phase(5);
  for (let i = 0; i < alcoves; i++) {
    const ang = (i / alcoves) * Math.PI * 2;
    const bx = Math.round(Math.cos(ang) * (outerR + 1));
    const bz = Math.round(Math.sin(ang) * (outerR + 1));
    if (bz > outerR - 1 && Math.abs(bx) <= 3) continue;
    for (let y = 1; y <= galY + 1; y++) {
      b.set(bx, y, bz, y === galY + 1 ? t.slab : t.stone, { phase: 5, role: 'foundation' });
    }
    b.set(bx, galY + 2, bz, t.light, { phase: 5, half: 'bottom', role: 'light' });
  }
  // Grand South entrance portico
  b.pillars(-3, 1, outerR + 1, 3, 6, outerR + 3, t.pillar, { phase: 5, role: 'pillar' });
  b.fill(-3, 6, outerR + 1, 3, 6, outerR + 3, t.accent, { phase: 5, role: 'roofTrim' });
  b.set(-3, 5, outerR + 3, t.light, { phase: 5, half: 'top' });
  b.set(3, 5, outerR + 3, t.light, { phase: 5, half: 'top' });
  // Interior gallery fence railings
  for (let dx = -outerR; dx <= outerR; dx++) {
    for (let dz = -outerR; dz <= outerR; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d >= outerR - 5.4 && d <= outerR - 4.5 && !(dz > outerR - 6 && Math.abs(dx) <= 3)) {
        b.setIfEmpty(dx, galY + 1, dz, t.fence, { phase: 5, role: 'fence' });
      }
    }
  }

  // === PHASE 6: Radial Double-Chest Alcoves, Hopper Sorters & Central Beacon Spire ===
  b.phase(6);
  for (let i = 0; i < alcoves; i++) {
    const midAng = ((i + 0.5) / alcoves) * Math.PI * 2;
    // Skip South entrance doorway alcove on Tier 1
    const isEntry = Math.sin(midAng) > 0.85 && Math.abs(Math.cos(midAng)) < 0.35;
    const face: BlockFacing =
      Math.abs(Math.cos(midAng)) > Math.abs(Math.sin(midAng))
        ? Math.cos(midAng) > 0 ? 'west' : 'east'
        : Math.sin(midAng) > 0 ? 'north' : 'south';

    for (const tierBase of [2, galY + 1]) {
      if (tierBase === 2 && isEntry) continue;
      const cx = Math.round(Math.cos(midAng) * (outerR - 2.6));
      const cz = Math.round(Math.sin(midAng) * (outerR - 2.6));
      const hx = Math.round(Math.cos(midAng) * (outerR - 1.5));
      const hz = Math.round(Math.sin(midAng) * (outerR - 1.5));

      // 3-high chest/barrel storage column
      b.set(cx, tierBase, cz, 'chest', { facing: face });
      b.set(cx, tierBase + 1, cz, 'chest', { facing: face });
      b.set(cx, tierBase + 2, cz, 'barrel');
      // Rear auto-sorter hopper & redstone repeater/dust conduit
      b.set(hx, tierBase, hz, 'hopper', { facing: face });
      b.set(hx, tierBase + 1, hz, 'repeater', { facing: face });
      b.set(hx, tierBase + 2, hz, 'redstone_dust');
    }
  }

  // Towering Central Sorter & Crafting Beacon Spire
  b.circleFloor(0, 2, 0, 2.3, t.stone, { phase: 6 });
  for (let y = 2; y <= domeBaseY + domeH - 1; y++) {
    b.set(0, y, 0, y % 3 === 0 ? t.light : t.glass);
    if (y === 2 || y === galY || y === totalWallH) {
      for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) b.set(dx, y, dz, t.accent);
    }
  }
  b.set(1, 2, 1, 'crafting_table');
  b.set(-1, 2, 1, 'anvil');
  b.set(1, 2, -1, 'blast_furnace', { facing: 'south' });
  b.set(-1, 2, -1, 'enchanting_table');
  b.set(2, 2, 0, 'barrel');
  b.set(-2, 2, 0, 'barrel');

  return b;
}

// ============================================================================
// 7. CATHEDRAL VILLAGER TRADING HALL (farms)
// ============================================================================
function buildCathedralVillagerTradingHall(meta: BlueprintMeta, _rng: RNG): VoxelBuilder {
  const stallsPerSide = Number(meta.params.stallsPerSide || 10);
  const halfW = Number(meta.params.halfW || 8);
  const naveH = Number(meta.params.naveH || 11);
  const centerFeature = String(meta.params.centerFeature || 'fountain');
  const theme = String(meta.params.theme || 'quartz_timber');

  const themes: Record<string, {
    stone: string; wall: string; wood: string; pillar: string; roof: string;
    roofStair: string; roofSlab: string; trim: string; glass: string; carpet: string; light: string;
  }> = {
    quartz_timber: { stone: 'quartz_block', wall: 'white_terracotta', wood: 'spruce_planks', pillar: 'spruce_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', trim: 'quartz_pillar', glass: 'amber_glass', carpet: 'carpet_emerald', light: 'lantern' },
    gothic: { stone: 'stone_bricks', wall: 'andesite', wood: 'dark_oak_planks', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', trim: 'stone_bricks', glass: 'cyan_glass', carpet: 'carpet_red', light: 'lantern' },
    bazaar: { stone: 'sandstone', wall: 'cut_sandstone', wood: 'birch_planks', pillar: 'quartz_pillar', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', trim: 'terracotta', glass: 'amber_glass', carpet: 'carpet_gold', light: 'lantern' },
    sakura: { stone: 'diorite', wall: 'quartz_block', wood: 'cherry_planks', pillar: 'cherry_log', roof: 'cherry_planks', roofStair: 'cherry_stairs', roofSlab: 'cherry_slab', trim: 'cherry_planks', glass: 'glass_pane', carpet: 'carpet_cream', light: 'lantern' },
    imperial: { stone: 'deepslate_bricks', wall: 'tuff_bricks', wood: 'oak_planks', pillar: 'basalt_pillar', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', trim: 'copper_warm', glass: 'cyan_glass', carpet: 'carpet_emerald', light: 'sea_lantern' },
    abbey: { stone: 'bricks', wall: 'white_terracotta', wood: 'oak_planks', pillar: 'oak_log', roof: 'dark_oak_planks', roofStair: 'dark_oak_stairs', roofSlab: 'dark_oak_slab', trim: 'stone_bricks', glass: 'amber_glass', carpet: 'carpet_red', light: 'lantern' },
  };
  const t = themes[theme] || themes.quartz_timber;

  const b = new VoxelBuilder({
    foundation: t.stone,
    wall: t.wall,
    wallAlt: t.stone,
    trim: t.trim,
    pillar: t.pillar,
    roof: t.roof,
    roofStair: t.roofStair,
    roofSlab: t.roofSlab,
    roofTrim: t.trim,
    roofTrimSlab: t.roofSlab,
    floor: t.wood,
    accent: t.trim,
    glass: t.glass,
    fence: 'oak_fence',
    light: t.light,
    carpet: t.carpet,
  });

  const halfL = stallsPerSide + 2;

  // === PHASE 1: Cathedral Plinth & Entry Steps ===
  b.phase(1);
  b.fill(-halfW - 1, 0, -halfL - 1, halfW + 1, 0, halfL + 1, t.stone, { role: 'foundation' });
  b.fill(-3, 0, halfL + 2, 3, 0, halfL + 3, t.stone, { role: 'foundation' });

  // === PHASE 2: Nave Floor, Central Feature & Upper Balcony Loft ===
  b.phase(2);
  for (let x = -halfW; x <= halfW; x++) {
    for (let z = -halfL; z <= halfL; z++) {
      const check = (x + z) % 2 === 0;
      b.set(x, 1, z, Math.abs(x) >= halfW - 2 ? t.wood : check ? t.stone : t.wall, { role: 'floor' });
    }
  }
  // Upper balcony loft at y = 6 along both flanks + rear North bridge
  const loftY = 6;
  b.fill(-halfW + 1, loftY, -halfL + 1, -halfW + 3, loftY, halfL - 1, t.wood, { role: 'floor' });
  b.fill(halfW - 3, loftY, -halfL + 1, halfW - 1, loftY, halfL - 1, t.wood, { role: 'floor' });
  b.fill(-halfW + 1, loftY, -halfL + 1, halfW - 1, loftY, -halfL + 3, t.wood, { role: 'floor' });
  // Twin stairs up to mezzanine loft at North end
  for (let s = 0; s < 5; s++) {
    b.set(-halfW + 4, 2 + s, -halfL + 4 + s, 'spruce_stairs', { facing: 'north', role: 'floor' });
    b.set(halfW - 4, 2 + s, -halfL + 4 + s, 'spruce_stairs', { facing: 'north', role: 'floor' });
  }
  // Central nave water trough / fountain basin
  if (centerFeature === 'fountain') {
    b.fill(-2, 1, -2, 2, 1, 2, t.stone);
    b.fill(-1, 1, -1, 1, 1, 1, 'water');
    b.set(0, 2, 0, t.trim);
    b.set(0, 3, 0, t.trim);
    b.set(0, 4, 0, 'water');
  } else if (centerFeature === 'water_trough') {
    for (let z = -halfL + 5; z <= halfL - 4; z++) {
      b.set(0, 1, z, 'water');
    }
  }

  // === PHASE 3: Cathedral Walls, 16-24 Recessed Stall Arches, Clerestory & Rose Window ===
  b.phase(3);
  b.hollowBox(-halfW, 2, -halfL, halfW, naveH, halfL, t.wall, { role: 'wall', exteriorWall: true });
  // Heavy rhythm pillars every 2 blocks defining each villager stall bay!
  for (let i = 0; i <= stallsPerSide; i++) {
    const z = -halfL + 2 + i * 2;
    if (z > halfL - 1) break;
    for (const side of [-1, 1]) {
      for (let y = 2; y <= naveH; y++) {
        b.set(side * halfW, y, z, t.pillar, { axis: 'y', role: 'pillar', exteriorWall: true });
        if (y <= 5) b.set(side * (halfW - 2), y, z, t.trim, { axis: 'y', role: 'pillar' });
      }
      // Arch header over stall opening
      if (i < stallsPerSide) {
        b.set(side * (halfW - 2), 5, z + 1, t.roofSlab, { half: 'top', role: 'trim' });
        // Tall clerestory stained-glass window above mezzanine
        for (let wy = loftY + 2; wy <= naveH - 2; wy++) {
          b.set(side * halfW, wy, z + 1, t.glass, { role: 'glass', exteriorWall: true });
        }
      }
    }
  }
  // Grand South arched cathedral entrance + circular Rose Window above!
  b.clear(-2, 2, halfL, 2, 5, halfL);
  b.set(-1, 2, halfL, 'wooden_door', { facing: 'south' });
  b.set(1, 2, halfL, 'wooden_door', { facing: 'south' });
  const roseY = naveH - 2;
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      if (dx * dx + dy * dy <= 5) {
        b.set(dx, roseY + dy, halfL, (dx === 0 || dy === 0) ? t.trim : t.glass, { role: 'glass', exteriorWall: true });
      }
    }
  }
  // North Apse stained glass triptych
  for (const ax of [-2, 0, 2]) {
    for (let y = 7; y <= naveH - 1; y++) {
      b.set(ax, y, -halfL, t.glass, { role: 'glass', exteriorWall: true });
    }
  }

  // === PHASE 4: Steep Vaulted Cathedral Roof, Interior Trusses & Bell Spire ===
  b.phase(4);
  b.gabledRoof(-halfW, naveH + 1, -halfL, halfW, halfL, 'z', 1, false);
  // Exposed interior vaulted trusses every 4 blocks
  for (let z = -halfL + 3; z <= halfL - 3; z += 4) {
    for (let x = -halfW + 1; x <= halfW - 1; x++) {
      const archY = naveH + Math.round((1 - Math.abs(x) / halfW) * (halfW - 2));
      b.set(x, archY, z, t.wood, { role: 'roofTrim' });
    }
  }
  // Central ridge bell-spire lantern
  const peakY = naveH + Math.ceil(halfW) + 1;
  b.pillars(-1, peakY, -1, 1, peakY + 4, 1, t.pillar, { phase: 4 });
  b.set(0, peakY + 2, 0, 'gold_block', { phase: 4 });
  b.fill(-1, peakY + 5, -1, 1, peakY + 5, 1, t.roofSlab, { phase: 4, half: 'bottom' });
  b.set(0, peakY + 6, 0, t.light, { phase: 4, half: 'bottom' });

  // === PHASE 5: Exterior Flying Buttresses, Facade Pinnacles & Balcony Railings ===
  b.phase(5);
  for (let z = -halfL + 2; z <= halfL - 2; z += 4) {
    for (const side of [-1, 1]) {
      for (let y = 1; y <= naveH - 2; y++) {
        b.set(side * (halfW + 1), y, z, t.stone, { role: 'foundation' });
        if (y <= 5) b.set(side * (halfW + 2), y, z, t.stone, { role: 'foundation' });
      }
      b.set(side * (halfW + 1), naveH - 1, z, t.roofSlab, { half: 'bottom' });
    }
  }
  // Twin South facade pinnacles
  for (const sx of [-halfW, halfW]) {
    for (let y = naveH + 1; y <= naveH + 5; y++) b.set(sx, y, halfL, t.trim);
    b.set(sx, naveH + 6, halfL, t.light, { half: 'bottom' });
  }
  // Mezzanine balcony railings
  for (let z = -halfL + 4; z <= halfL - 1; z++) {
    b.set(-halfW + 3, loftY + 1, z, 'oak_fence', { role: 'fence' });
    b.set(halfW - 3, loftY + 1, z, 'oak_fence', { role: 'fence' });
  }
  for (let x = -halfW + 3; x <= halfW - 3; x++) {
    b.set(x, loftY + 1, -halfL + 3, 'oak_fence', { role: 'fence' });
  }

  // === PHASE 6: 16-24 Recessed Villager Workstation Stalls, Chandeliers & Loft ===
  b.phase(6);
  const workstations = ['bookshelf', 'barrel', 'blast_furnace', 'crafting_table', 'cauldron', 'anvil', 'furnace', 'bookshelf'];
  for (let i = 0; i < stallsPerSide; i++) {
    const z = -halfL + 3 + i * 2;
    if (z > halfL - 2) break;
    const ws = workstations[i % workstations.length];
    for (const side of [-1, 1]) {
      const face: BlockFacing = side === -1 ? 'east' : 'west';
      // Recessed villager booth (bed/storage behind + workstation + trapdoor counter)
      b.set(side * (halfW - 1), 2, z, t.carpet);
      b.set(side * (halfW - 1), 4, z, t.light, { half: 'top', role: 'light' });
      b.set(side * (halfW - 2), 2, z, ws, { facing: face });
      b.set(side * (halfW - 2), 4, z, 'trapdoor', { half: 'top' });
      // Upper balcony loft bookshelf & storage banks
      b.set(side * (halfW - 1), loftY + 1, z, i % 2 === 0 ? 'bookshelf' : 'chest', { facing: face });
      b.set(side * (halfW - 1), loftY + 2, z, 'bookshelf');
    }
  }
  // Ceremonial carpet aisle & hanging nave chandeliers
  for (let z = -halfL + 4; z <= halfL - 1; z++) {
    if (centerFeature === 'fountain' && Math.abs(z) <= 2) continue;
    if (centerFeature === 'water_trough') {
      b.set(-1, 2, z, t.carpet);
      b.set(1, 2, z, t.carpet);
    } else {
      b.set(0, 2, z, t.carpet);
      b.set(-1, 2, z, t.carpet);
      b.set(1, 2, z, t.carpet);
    }
  }
  placeChandelier(b, 0, naveH + 2, -Math.floor(halfL / 2), 3, t.wood, t.light, true);
  placeChandelier(b, 0, naveH + 2, Math.floor(halfL / 2), 3, t.wood, t.light, true);
  // North apse grand enchanting & emerald trade desk
  b.set(0, loftY + 1, -halfL + 1, 'enchanting_table');
  b.set(-2, loftY + 1, -halfL + 1, 'chest', { facing: 'south' });
  b.set(2, loftY + 1, -halfL + 1, 'chest', { facing: 'south' });

  return b;
}

// ============================================================================
// 8. TIERED WATERWHEEL CROP TOWER (farms)
// ============================================================================
function buildTieredWaterwheelCropTower(meta: BlueprintMeta, _rng: RNG): VoxelBuilder {
  const tiers = Number(meta.params.tiers || 4);
  const baseR = Number(meta.params.baseR || 8);
  const wheelR = Number(meta.params.wheelR || 5);
  const sailLen = Number(meta.params.sailLen || 7);
  const dualWheel = Boolean(meta.params.dualWheel);
  const theme = String(meta.params.theme || 'medieval');

  const themes: Record<string, {
    stone: string; stoneAlt: string; wood: string; log: string; roof: string;
    roofStair: string; roofSlab: string; sail: string; fence: string; light: string;
  }> = {
    medieval: { stone: 'cobblestone', stoneAlt: 'stone_bricks', wood: 'oak_planks', log: 'oak_log', roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab', sail: 'white_concrete', fence: 'oak_fence', light: 'lantern' },
    nordic: { stone: 'cobbled_deepslate', stoneAlt: 'deepslate_bricks', wood: 'spruce_planks', log: 'spruce_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', sail: 'white_concrete', fence: 'spruce_fence', light: 'lantern' },
    oasis: { stone: 'sandstone', stoneAlt: 'cut_sandstone', wood: 'birch_planks', log: 'oak_log', roof: 'terracotta', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab', sail: 'white_terracotta', fence: 'birch_fence', light: 'lantern' },
    brick: { stone: 'bricks', stoneAlt: 'stone_bricks', wood: 'dark_oak_planks', log: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', sail: 'white_concrete', fence: 'dark_oak_fence', light: 'lantern' },
    sakura: { stone: 'stone_bricks', stoneAlt: 'diorite', wood: 'cherry_planks', log: 'cherry_log', roof: 'cherry_planks', roofStair: 'cherry_stairs', roofSlab: 'cherry_slab', sail: 'quartz_block', fence: 'cherry_fence', light: 'lantern' },
    highland: { stone: 'mossy_cobblestone', stoneAlt: 'cobblestone', wood: 'oak_planks', log: 'spruce_log', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', sail: 'white_concrete', fence: 'oak_fence', light: 'lantern' },
  };
  const t = themes[theme] || themes.medieval;

  const b = new VoxelBuilder({
    foundation: t.stone,
    wall: t.stoneAlt,
    wallAlt: t.wood,
    pillar: t.log,
    roof: t.roof,
    roofStair: t.roofStair,
    roofSlab: t.roofSlab,
    floor: t.wood,
    accent: t.stone,
    glass: 'glass_pane',
    fence: t.fence,
    light: t.light,
  });

  const tierStepH = 4;
  const topKeepY = tiers * tierStepH + 1;

  // === PHASE 1: Millpond Channel & Stepped Stone Tower Base ===
  b.phase(1);
  b.circleFloor(0, 0, 0, baseR + 1.5, t.stone, { phase: 1, role: 'foundation' });
  // East millpond water trough beneath the giant waterwheel
  const wheelSides = dualWheel ? [-1, 1] : [1];
  for (const side of wheelSides) {
    const wx = side * (baseR + 2);
    b.fill(wx - 2, -1, -wheelR - 1, wx + 2, 0, wheelR + 1, t.stone, { role: 'foundation' });
    b.fill(wx - 1, 0, -wheelR, wx + 1, 0, wheelR, 'water');
  }

  // === PHASE 2: 3-4 Stepped Terraced Farmland Rings & Interior Spiral Stairs ===
  b.phase(2);
  b.circleFloor(0, 1, 0, baseR, t.wood, { phase: 2, role: 'floor' });
  for (let ti = 0; ti < tiers; ti++) {
    const ty = 1 + ti * tierStepH;
    const rOuter = Math.max(4.5, baseR - ti * 1.15);
    const rInner = Math.max(2.6, rOuter - 2.4);
    for (let dx = -Math.ceil(rOuter); dx <= Math.ceil(rOuter); dx++) {
      for (let dz = -Math.ceil(rOuter); dz <= Math.ceil(rOuter); dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= rOuter + 0.2 && d >= rInner) {
          b.set(dx, ty, dz, d > rOuter - 0.8 ? t.stoneAlt : 'farmland', { phase: 2 });
          if (ti > 0) b.set(dx, ty - 1, dz, t.stone, { phase: 2, role: 'foundation' });
        } else if (d < rInner && d >= rInner - 0.9) {
          b.set(dx, ty, dz, 'water', { phase: 2 });
          if (ti > 0) b.set(dx, ty - 1, dz, t.stone, { phase: 2 });
        }
      }
    }
  }
  // Central spiral stairs climbing through the keep core
  for (let y = 2; y <= topKeepY + 3; y++) {
    const ang = y * 0.65;
    const sx = Math.round(Math.cos(ang) * 1.8);
    const sz = Math.round(Math.sin(ang) * 1.8);
    b.set(sx, y, sz, t.roofSlab, { phase: 2, half: y % 2 === 0 ? 'bottom' : 'top', role: 'floor' });
  }

  // === PHASE 3: Central Stone Agricultural Keep & Upper Timber Millhouse ===
  b.phase(3);
  const coreR = Math.max(3.2, baseR - tiers * 1.0);
  for (let y = 1; y <= topKeepY; y++) {
    b.cylinder(0, y, 0, coreR, 1, y % 4 === 0 ? t.log : t.stoneAlt, true, {
      phase: 3,
      role: 'wall',
      exteriorWall: true,
    });
  }
  // Overhanging timber upper millhouse drum
  const millR = coreR + 0.8;
  b.circleFloor(0, topKeepY, 0, millR, t.wood, { phase: 2, role: 'floor' });
  for (let y = topKeepY + 1; y <= topKeepY + 5; y++) {
    b.cylinder(0, y, 0, millR, 1, y === topKeepY + 3 ? 'glass_pane' : t.wood, true, {
      phase: 3,
      role: y === topKeepY + 3 ? 'glass' : 'wallAlt',
      exteriorWall: true,
    });
  }
  // Timber corner frame logs on upper millhouse
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const px = Math.round(Math.cos(ang) * millR);
    const pz = Math.round(Math.sin(ang) * millR);
    for (let y = topKeepY; y <= topKeepY + 5; y++) {
      b.set(px, y, pz, t.log, { phase: 3, axis: 'y', role: 'pillar' });
    }
  }
  // South ground doorway into collection cellar
  b.clear(-1, 2, Math.floor(coreR) - 1, 1, 3, baseR + 1);
  b.set(0, 2, Math.round(coreR), 'wooden_door', { phase: 3, facing: 'south' });

  // === PHASE 4: Steep Conical Windmill Cap ===
  b.phase(4);
  b.conicalSpire(0, topKeepY + 6, 0, millR + 1.2, 8);

  // === PHASE 5: External Spoked Waterwheel(s), Cascading Millrace & 4-Blade Windmill Sails ===
  b.phase(5);
  const axleY = wheelR + 1;
  for (const side of wheelSides) {
    const wheelX = side * (baseR + 2);
    // Horizontal timber axle from keep core out to waterwheel hub
    for (let x = Math.round(coreR); x <= baseR + 3; x++) {
      b.set(side * x, axleY, 0, t.log, { axis: 'x', role: 'pillar' });
    }
    // Giant spoked vertical waterwheel in the YZ plane at x = wheelX
    for (let a = 0; a < 32; a++) {
      const ang = (a / 32) * Math.PI * 2;
      const wy = Math.round(axleY + Math.sin(ang) * wheelR);
      const wz = Math.round(Math.cos(ang) * wheelR);
      b.set(wheelX, wy, wz, a % 2 === 0 ? t.wood : t.roofStair, { role: 'trim' });
      b.set(wheelX - side, wy, wz, t.wood, { role: 'trim' });
    }
    // 8 radial timber spokes
    for (let s = 0; s < 8; s++) {
      const ang = (s / 8) * Math.PI * 2;
      drawLine3D(
        b,
        wheelX, axleY, 0,
        wheelX, Math.round(axleY + Math.sin(ang) * (wheelR - 1)), Math.round(Math.cos(ang) * (wheelR - 1)),
        t.fence, 5, 'fence',
      );
    }
    // Elevated stone aqueduct flume pouring waterfall onto top of waterwheel!
    const flumeY = axleY + wheelR + 2;
    for (let x = Math.round(coreR); x <= baseR + 2; x++) {
      b.set(side * x, flumeY, 0, 'water');
      b.set(side * x, flumeY - 1, 0, t.stone);
      b.set(side * x, flumeY, -1, t.stone);
      b.set(side * x, flumeY, 1, t.stone);
    }
    for (let y = 1; y <= flumeY; y++) {
      b.set(wheelX, y, -1, 'water');
    }
  }

  // Sweeping 4-Blade Windmill Sails projecting from the South millhouse hub!
  const hubY = topKeepY + 3;
  const hubZ = Math.round(millR) + 2;
  for (let z = Math.round(millR); z <= hubZ; z++) {
    b.set(0, hubY, z, t.log, { axis: 'z', role: 'pillar' });
  }
  // 4 diagonal blades angled at 45° for dynamic silhouette
  const bladeDirs: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (const [bx, by] of bladeDirs) {
    for (let step = 1; step <= sailLen; step++) {
      const sx = bx * step;
      const sy = hubY + by * step;
      b.set(sx, sy, hubZ, t.log, { role: 'pillar' });
      if (step >= 2) {
        // Canvas sail lattice trailing beside spar
        b.set(sx - by, sy + bx, hubZ, step % 2 === 0 ? t.sail : t.fence, { role: 'accent' });
        if (step >= 3 && step < sailLen) {
          b.set(sx - by * 2, sy + bx * 2, hubZ, t.sail, { role: 'accent' });
        }
      }
    }
  }

  // Terrace railing lanterns
  for (let ti = 0; ti < tiers; ti++) {
    const ty = 2 + ti * tierStepH;
    const rOuter = Math.max(4.5, baseR - ti * 1.15);
    for (const [lx, lz] of [[0, Math.round(rOuter)], [0, -Math.round(rOuter)], [-Math.round(rOuter), 0]]) {
      b.set(lx, ty, lz, t.fence, { role: 'fence' });
      b.set(lx, ty + 1, lz, t.light, { half: 'bottom', role: 'light' });
    }
  }

  // === PHASE 6: Terraced Crops, Hay Bales & Grain Hopper Cellar ===
  b.phase(6);
  for (let ti = 0; ti < tiers; ti++) {
    const ty = 1 + ti * tierStepH;
    const rOuter = Math.max(4.5, baseR - ti * 1.15);
    for (let dx = -Math.ceil(rOuter); dx <= Math.ceil(rOuter); dx++) {
      for (let dz = -Math.ceil(rOuter); dz <= Math.ceil(rOuter); dz++) {
        if (b.get(dx, ty, dz)?.blockId === 'farmland') {
          b.set(dx, ty + 1, dz, ti % 2 === 0 ? 'wheat' : 'carrot_crop');
        }
      }
    }
  }
  // Ground-floor grain sorting cellar & hay bales
  b.set(-1, 2, -1, 'chest', { facing: 'south' });
  b.set(1, 2, -1, 'chest', { facing: 'south' });
  b.set(-1, 3, -1, 'hopper', { facing: 'south' });
  b.set(1, 3, -1, 'hopper', { facing: 'south' });
  b.set(0, 2, -2, 'crafting_table');
  b.set(-2, 2, 0, 'barrel');
  b.set(2, 2, 0, 'furnace', { facing: 'west' });
  // Hay bales on ground courtyard edge
  b.set(-baseR + 1, 2, baseR - 2, 'hay_block');
  b.set(-baseR + 2, 2, baseR - 2, 'hay_block');
  b.set(-baseR + 1, 3, baseR - 2, 'hay_block');
  // Upper millhouse miller's loft
  b.set(0, topKeepY + 1, -1, 'bed_red', { facing: 'north' });
  b.set(-1, topKeepY + 1, 0, 'barrel');
  b.set(1, topKeepY + 1, 0, 'chest', { facing: 'west' });
  b.set(0, topKeepY + 4, 0, t.light, { half: 'top', role: 'light' });

  return b;
}

// ============================================================================
// 9. BOTANICAL BEEHIVE GREENHOUSE DOME (farms)
// ============================================================================
function buildBotanicalBeehiveGreenhouseDome(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const domeR = Number(meta.params.domeR || 7);
  const wingLen = Number(meta.params.wingLen || 6);
  const cruciform = Boolean(meta.params.cruciform);
  const glassId = String(meta.params.glassId || 'glass_block');
  const theme = String(meta.params.theme || 'kew');

  const themes: Record<string, {
    base: string; frame: string; rib: string; floor: string; leaf: string;
    light: string; flowerA: string; flowerB: string; treeStyle: 'oak' | 'spruce' | 'cherry';
  }> = {
    kew: { base: 'stone_bricks', frame: 'quartz_block', rib: 'iron_block', floor: 'diorite', leaf: 'azalea_leaves', light: 'lantern', flowerA: 'flower_red', flowerB: 'flower_blue', treeStyle: 'oak' },
    apiary: { base: 'bricks', frame: 'copper_warm', rib: 'gold_block', floor: 'birch_planks', leaf: 'oak_leaves', light: 'glowstone', flowerA: 'flower_gold', flowerB: 'flower_red', treeStyle: 'oak' },
    sakura: { base: 'quartz_block', frame: 'white_concrete', rib: 'cherry_planks', floor: 'quartz_block', leaf: 'cherry_leaves', light: 'lantern', flowerA: 'flower_red', flowerB: 'flower_blue', treeStyle: 'cherry' },
    verdigris: { base: 'tuff_bricks', frame: 'copper_block', rib: 'copper_warm', floor: 'stone_bricks', leaf: 'azalea_leaves', light: 'sea_lantern', flowerA: 'flower_blue', flowerB: 'flower_gold', treeStyle: 'oak' },
    nightbloom: { base: 'deepslate_bricks', frame: 'deepslate_tiles', rib: 'amethyst_block', floor: 'deepslate_tiles', leaf: 'azalea_leaves', light: 'soul_lantern', flowerA: 'flower_blue', flowerB: 'flower_red', treeStyle: 'spruce' },
    sundome: { base: 'sandstone', frame: 'cut_sandstone', rib: 'copper_warm', floor: 'sandstone', leaf: 'azalea_leaves', light: 'glowstone', flowerA: 'flower_gold', flowerB: 'flower_red', treeStyle: 'oak' },
  };
  const t = themes[theme] || themes.kew;

  const b = new VoxelBuilder({
    foundation: t.base,
    wall: t.frame,
    wallAlt: t.rib,
    pillar: t.frame,
    roof: glassId,
    roofTrim: t.rib,
    floor: t.floor,
    accent: t.rib,
    glass: glassId,
    fence: 'iron_bars',
    foliage: t.leaf,
    light: t.light,
  });

  const wallH = 6;
  const wingHalfW = 4;

  // === PHASE 1: Dwarf Stone Wall Footprint & Central Koi Pond ===
  b.phase(1);
  b.circleFloor(0, 0, 0, domeR + 1, t.base, { phase: 1, role: 'foundation' });
  // East & West greenhouse wing foundations
  b.fill(-domeR - wingLen, 0, -wingHalfW, domeR + wingLen, 0, wingHalfW, t.base, { role: 'foundation' });
  if (cruciform) {
    b.fill(-wingHalfW, 0, -domeR - wingLen, wingHalfW, 0, domeR + wingLen, t.base, { role: 'foundation' });
  }
  // Central koi pond basin
  b.circleFloor(0, 0, 0, 2.8, t.base, { phase: 1 });
  b.circleFloor(0, 1, 0, 2.5, 'water', { phase: 1 });
  b.set(0, 0, 0, 'sea_lantern', { phase: 1 });

  // === PHASE 2: Checkerboard Promenades & Raised Botanical Planter Beds ===
  b.phase(2);
  for (let x = -domeR - wingLen + 1; x <= domeR + wingLen - 1; x++) {
    for (let z = -wingHalfW + 1; z <= wingHalfW - 1; z++) {
      if (Math.sqrt(x * x + z * z) <= 2.6) continue;
      if (Math.abs(z) <= 1) {
        b.set(x, 1, z, (x + z) % 2 === 0 ? t.floor : t.base, { role: 'floor' });
      } else {
        b.set(x, 1, z, Math.abs(x) % 3 === 0 ? 'water' : 'farmland', { role: 'floor' });
      }
    }
  }
  if (cruciform) {
    for (let z = -domeR - wingLen + 1; z <= domeR + wingLen - 1; z++) {
      for (let x = -wingHalfW + 1; x <= wingHalfW - 1; x++) {
        if (Math.sqrt(x * x + z * z) <= 2.6) continue;
        if (Math.abs(x) <= 1) {
          b.set(x, 1, z, (x + z) % 2 === 0 ? t.floor : t.base, { role: 'floor' });
        } else if (Math.abs(z) > wingHalfW) {
          b.set(x, 1, z, Math.abs(z) % 3 === 0 ? 'water' : 'farmland', { role: 'floor' });
        }
      }
    }
  }
  // Circular garden promenade around the central koi pond
  for (let dx = -domeR + 1; dx <= domeR - 1; dx++) {
    for (let dz = -domeR + 1; dz <= domeR - 1; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d > 2.6 && d <= domeR - 0.8) {
        b.setIfEmpty(dx, 1, dz, d < 4.3 ? t.floor : 'moss_block', { phase: 2, role: 'floor' });
      }
    }
  }

  // === PHASE 3: Victorian Iron-and-Glass Curtain Walls & Arched Wing Bays ===
  b.phase(3);
  // Central cylindrical glazed rotunda drum
  for (let y = 1; y <= wallH; y++) {
    for (let dx = -domeR; dx <= domeR; dx++) {
      for (let dz = -domeR; dz <= domeR; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d < domeR - 0.9 || d > domeR + 0.35) continue;
        // Open passages into East/West (and North/South) conservatory wings
        if (Math.abs(dz) <= wingHalfW - 1 && y >= 2 && y <= wallH - 1) continue;
        if (cruciform && Math.abs(dx) <= wingHalfW - 1 && y >= 2 && y <= wallH - 1) continue;
        if (!cruciform && dz > 0 && Math.abs(dx) <= 1 && y >= 2 && y <= 4) continue;
        const isMullion = Math.abs(dx) === 0 || Math.abs(dz) === 0 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0;
        b.set(dx, y, dz, y <= 2 ? t.base : isMullion ? t.frame : glassId, {
          phase: 3,
          role: y <= 2 ? 'foundation' : isMullion ? 'pillar' : 'glass',
          exteriorWall: true,
        });
      }
    }
  }

  // East & West glazed side bays
  for (const side of [-1, 1]) {
    const x1 = side === -1 ? -domeR - wingLen : domeR;
    const x2 = side === -1 ? -domeR : domeR + wingLen;
    for (let x = x1; x <= x2; x++) {
      const isRib = (x - x1) % 3 === 0;
      for (const z of [-wingHalfW, wingHalfW]) {
        b.set(x, 1, z, t.base, { role: 'foundation', exteriorWall: true });
        b.set(x, 2, z, t.base, { role: 'foundation', exteriorWall: true });
        for (let y = 3; y <= wallH - 1; y++) {
          b.set(x, y, z, isRib ? t.frame : glassId, { role: isRib ? 'pillar' : 'glass', exteriorWall: true });
        }
      }
    }
    // End gable glass walls
    const endX = side === -1 ? x1 : x2;
    for (let z = -wingHalfW; z <= wingHalfW; z++) {
      b.set(endX, 1, z, t.base, { exteriorWall: true });
      b.set(endX, 2, z, Math.abs(z) <= 1 ? t.floor : t.base, { exteriorWall: true });
      for (let y = 3; y <= wallH; y++) {
        b.set(endX, y, z, Math.abs(z) === wingHalfW || Math.abs(z) === 1 ? t.frame : glassId, { role: 'glass', exteriorWall: true });
      }
    }
    b.set(endX, 2, 0, 'wooden_door', { facing: side === -1 ? 'west' : 'east' });
  }

  // Cruciform North & South glazed bays
  if (cruciform) {
    for (const side of [-1, 1]) {
      const z1 = side === -1 ? -domeR - wingLen : domeR;
      const z2 = side === -1 ? -domeR : domeR + wingLen;
      for (let z = z1; z <= z2; z++) {
        const isRib = (z - z1) % 3 === 0;
        for (const x of [-wingHalfW, wingHalfW]) {
          b.set(x, 1, z, t.base, { role: 'foundation', exteriorWall: true });
          b.set(x, 2, z, t.base, { role: 'foundation', exteriorWall: true });
          for (let y = 3; y <= wallH - 1; y++) {
            b.set(x, y, z, isRib ? t.frame : glassId, { role: isRib ? 'pillar' : 'glass', exteriorWall: true });
          }
        }
      }
      const endZ = side === -1 ? z1 : z2;
      for (let x = -wingHalfW; x <= wingHalfW; x++) {
        b.set(x, 1, endZ, t.base, { exteriorWall: true });
        b.set(x, 2, endZ, Math.abs(x) <= 1 ? t.floor : t.base, { exteriorWall: true });
        for (let y = 3; y <= wallH; y++) {
          b.set(x, y, endZ, Math.abs(x) === wingHalfW || Math.abs(x) === 1 ? t.frame : glassId, { role: 'glass', exteriorWall: true });
        }
      }
      b.set(0, 2, endZ, 'wooden_door', { facing: side === -1 ? 'north' : 'south' });
    }
  } else {
    b.set(0, 2, domeR, 'wooden_door', { facing: 'south' });
  }

  // === PHASE 4: Soaring Ribbed Central Glass Dome & Barrel-Vaulted Wing Roofs ===
  b.phase(4);
  for (let dy = 0; dy <= domeR; dy++) {
    for (let dx = -domeR; dx <= domeR; dx++) {
      for (let dz = -domeR; dz <= domeR; dz++) {
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist > domeR + 0.35 || dist < domeR - 0.85) continue;
        const isRib = Math.abs(dx) === 0 || Math.abs(dz) === 0 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0;
        b.set(dx, wallH + dy, dz, isRib ? t.rib : glassId, {
          phase: 4,
          role: isRib ? 'roofTrim' : 'glass',
          exteriorWall: true,
        });
      }
    }
  }
  // Ventilated glass cupola finial
  b.cylinder(0, wallH + domeR, 0, 2.0, 2, glassId, true, { phase: 4, role: 'glass' });
  b.circleFloor(0, wallH + domeR + 2, 0, 2.2, t.rib, { phase: 4, role: 'roofTrim' });
  b.set(0, wallH + domeR + 3, 0, 'iron_bars', { phase: 4 });
  b.set(0, wallH + domeR + 4, 0, t.light, { phase: 4 });

  // Barrel-vaulted glass roofs over East & West wings
  for (const side of [-1, 1]) {
    const x1 = side === -1 ? -domeR - wingLen : domeR - 1;
    const x2 = side === -1 ? -domeR + 1 : domeR + wingLen;
    for (let x = x1; x <= x2; x++) {
      const isRib = (x - x1) % 3 === 0;
      for (let z = -wingHalfW; z <= wingHalfW; z++) {
        const arch = Math.round(Math.sqrt(Math.max(0, 1 - (z / wingHalfW) * (z / wingHalfW))) * 3.2);
        b.set(x, wallH + arch, z, isRib ? t.rib : glassId, { phase: 4, role: isRib ? 'roofTrim' : 'glass', exteriorWall: true });
      }
    }
  }
  if (cruciform) {
    for (const side of [-1, 1]) {
      const z1 = side === -1 ? -domeR - wingLen : domeR - 1;
      const z2 = side === -1 ? -domeR + 1 : domeR + wingLen;
      for (let z = z1; z <= z2; z++) {
        const isRib = (z - z1) % 3 === 0;
        for (let x = -wingHalfW; x <= wingHalfW; x++) {
          const arch = Math.round(Math.sqrt(Math.max(0, 1 - (x / wingHalfW) * (x / wingHalfW))) * 3.2);
          b.set(x, wallH + arch, z, isRib ? t.rib : glassId, { phase: 4, role: isRib ? 'roofTrim' : 'glass', exteriorWall: true });
        }
      }
    }
  }

  // === PHASE 5: Indoor Flowering Trees, Golden Beehive Lanterns & Exterior Hedges ===
  b.phase(5);
  // Two flowering dwarf botanical trees nestled inside the tall central dome
  b.tree(-4, 1, -4, 4, t.leaf, t.treeStyle);
  b.tree(4, 1, -4, 4, t.leaf, t.treeStyle);
  // Hanging golden beehive-lantern clusters suspended from the dome ribs
  for (const [hx, hz] of [[-2, 2], [2, 2], [0, -3], [0, 3]]) {
    for (let y = wallH + domeR - 2; y >= wallH + 1; y--) b.set(hx, y, hz, 'chain');
    b.set(hx, wallH, hz, 'gold_block');
    b.set(hx, wallH - 1, hz, t.light, { half: 'top', role: 'light' });
  }
  // Exterior ornamental garden hedges & lantern posts at wing corners
  for (const sx of [-domeR - wingLen + 1, domeR + wingLen - 1]) {
    for (const sz of [-wingHalfW - 1, wingHalfW + 1]) {
      b.bush(sx, 1, sz, t.leaf);
      b.set(sx, 1, sz + (sz > 0 ? 1 : -1), t.flowerA);
    }
  }
  b.lanternPost(-3, 0, cruciform ? domeR + wingLen + 1 : domeR + 2, 3);
  b.lanternPost(3, 0, cruciform ? domeR + wingLen + 1 : domeR + 2, 3);

  // === PHASE 6: Lush Terraced Crops, Beehive Apiaries & Gardener's Potting Station ===
  b.phase(6);
  for (let x = -domeR - wingLen + 1; x <= domeR + wingLen - 1; x++) {
    for (let z = -domeR - wingLen + 1; z <= domeR + wingLen - 1; z++) {
      if (b.get(x, 1, z)?.blockId === 'farmland') {
        const crop = (Math.abs(x) + Math.abs(z)) % 3 === 0 ? 'wheat' : (Math.abs(x) % 2 === 0 ? 'carrot_crop' : rng.pick([t.flowerA, t.flowerB]));
        b.setIfEmpty(x, 2, z, crop);
      } else if (b.get(x, 1, z)?.blockId === 'water' && Math.sqrt(x * x + z * z) <= 2.6) {
        if ((x + z) % 2 === 0) b.setIfEmpty(x, 2, z, 'lily_pad');
      }
    }
  }
  // Golden apiary beehive stacks & gardener potting benches
  for (const side of [-1, 1]) {
    const bx = side * (domeR + 2);
    b.set(bx, 2, -2, 'hay_block');
    b.set(bx, 3, -2, 'gold_block');
    b.set(bx, 2, 2, 'barrel');
    b.set(bx, 2, 3, 'chest', { facing: 'north' });
  }
  b.set(-4, 2, 4, 'crafting_table');
  b.set(-3, 2, 4, 'cauldron');
  b.set(4, 2, 4, 'table');
  b.set(3, 2, 4, 'chair', { facing: 'east' });

  return b;
}

// ============================================================================
// 10. FORTIFIED IRON GOLEM FOUNDRY (farms)
// ============================================================================
function buildFortifiedIronGolemFoundry(meta: BlueprintMeta, _rng: RNG): VoxelBuilder {
  const halfW = Number(meta.params.halfW || 8);
  const deckY = Number(meta.params.deckY || 11);
  const stacks = Number(meta.params.stacks || 1);
  const stackH = Number(meta.params.stackH || 25);
  const theme = String(meta.params.theme || 'brick_foundry');

  const themes: Record<string, {
    wall: string; trim: string; metal: string; floor: string; stair: string;
    slab: string; glass: string; light: string; accent: string;
  }> = {
    brick_foundry: { wall: 'bricks', trim: 'deepslate_bricks', metal: 'iron_block', floor: 'deepslate_tiles', stair: 'deepslate_stairs', slab: 'deepslate_slab', glass: 'glass_block', light: 'lantern', accent: 'copper_warm' },
    steelworks: { wall: 'deepslate_bricks', trim: 'andesite', metal: 'iron_block', floor: 'cobbled_deepslate', stair: 'stone_brick_stairs', slab: 'stone_brick_slab', glass: 'tinted_glass', light: 'redstone_lamp', accent: 'iron_block' },
    steampunk: { wall: 'tuff_bricks', trim: 'copper_warm', metal: 'copper_block', floor: 'deepslate_bricks', stair: 'copper_stairs', slab: 'copper_slab', glass: 'amber_glass', light: 'lantern', accent: 'gold_block' },
    blackstone: { wall: 'blackstone_bricks', trim: 'basalt_pillar', metal: 'iron_block', floor: 'obsidian', stair: 'blackstone_stairs', slab: 'blackstone_slab', glass: 'tinted_glass', light: 'soul_lantern', accent: 'gold_block' },
    stonekeep: { wall: 'stone_bricks', trim: 'cobblestone', metal: 'iron_block', floor: 'spruce_planks', stair: 'stone_brick_stairs', slab: 'stone_brick_slab', glass: 'glass_pane', light: 'lantern', accent: 'spruce_log' },
    concrete: { wall: 'gray_concrete', trim: 'light_gray_concrete', metal: 'iron_block', floor: 'white_concrete', stair: 'quartz_stairs', slab: 'quartz_slab', glass: 'cyan_glass', light: 'sea_lantern', accent: 'iron_block' },
  };
  const t = themes[theme] || themes.brick_foundry;

  const b = new VoxelBuilder({
    foundation: t.trim,
    wall: t.wall,
    wallAlt: t.trim,
    pillar: t.trim,
    roof: t.trim,
    roofStair: t.stair,
    roofSlab: t.slab,
    floor: t.floor,
    accent: t.accent,
    glass: t.glass,
    fence: 'iron_bars',
    light: t.light,
  });

  // === PHASE 1: Industrial Factory Plinth & Collection Sump ===
  b.phase(1);
  b.fill(-halfW - 1, 0, -halfW - 1, halfW + 1, 0, halfW + 1, t.trim, { role: 'foundation' });
  b.fill(-halfW, 1, -halfW, halfW, 1, halfW, t.floor, { role: 'floor' });

  // === PHASE 2: Catwalk Deck, Chute Shaft & Elevated Iron Golem Spawn Platform ===
  b.phase(2);
  // Exterior steel catwalk wrap at y = 5
  for (let x = -halfW - 2; x <= halfW + 2; x++) {
    b.set(x, 5, halfW + 1, t.slab, { half: 'top', role: 'floor' });
    b.set(x, 6, halfW + 2, 'iron_bars', { phase: 5 });
  }
  for (let s = 0; s < 5; s++) {
    b.set(-halfW - 2, 1 + s, halfW - 3 + s, t.stair, { facing: 'south', role: 'floor' });
  }
  // Elevated Iron Golem Spawning Platform Deck at y = deckY
  b.fill(-halfW + 1, deckY, -halfW + 1, halfW - 1, deckY, halfW - 1, t.trim, { role: 'floor' });
  // Central 3x3 molten kill chute opening plunging down to the collection vault
  b.clear(-1, deckY, -1, 1, deckY, 1);
  // Glass-walled vertical drop chute from y = 4..deckY
  b.hollowBox(-2, 4, -2, 2, deckY, 2, t.glass, { phase: 2, role: 'glass' });
  b.clear(-1, 4, -1, 1, deckY, 1);

  // === PHASE 3: Buttressed Industrial Factory Walls & Elevated Glass Villager Pod ===
  b.phase(3);
  b.hollowBox(-halfW, 2, -halfW, halfW, deckY + 2, halfW, t.wall, { role: 'wall', exteriorWall: true });
  b.pillars(-halfW, 1, -halfW, halfW, deckY + 3, halfW, t.trim, { role: 'pillar', exteriorWall: true });
  // Industrial arched factory windows on all 4 facades
  for (let offset = -halfW + 3; offset <= halfW - 3; offset += 4) {
    for (let y = 3; y <= deckY - 3; y++) {
      b.set(offset, y, halfW, t.glass, { role: 'glass', exteriorWall: true });
      b.set(offset + 1, y, halfW, t.glass, { role: 'glass', exteriorWall: true });
      b.set(offset, y, -halfW, t.glass, { role: 'glass', exteriorWall: true });
      b.set(halfW, y, offset, t.glass, { role: 'glass', exteriorWall: true });
      b.set(-halfW, y, offset, t.glass, { role: 'glass', exteriorWall: true });
    }
  }
  // Wide arched factory loading bay entrance on South face
  b.clear(-2, 2, halfW, 2, 4, halfW);
  b.set(-2, 5, halfW, t.stair, { facing: 'east', half: 'top' });
  b.set(2, 5, halfW, t.stair, { facing: 'west', half: 'top' });

  // Elevated Glass-Walled Villager Scare Pod hovering above the spawn deck!
  const podY = deckY + 4;
  b.fill(-3, podY, -3, 3, podY, 3, t.metal, { phase: 3 });
  b.hollowBox(-3, podY + 1, -3, 3, podY + 3, 3, t.glass, { phase: 3, role: 'glass' });
  b.pillars(-3, deckY + 1, -3, 3, podY + 3, 3, t.trim, { phase: 3, role: 'pillar' });

  // === PHASE 4: Factory Battlement Parapet, Truss Roof & Spawn-Proof Pod Cap ===
  b.phase(4);
  for (let x = -halfW; x <= halfW; x++) {
    for (const z of [-halfW, halfW]) {
      b.set(x, deckY + 3, z, x % 2 === 0 ? t.trim : t.slab, { role: 'roofTrim', half: 'bottom' });
    }
  }
  for (let z = -halfW; z <= halfW; z++) {
    for (const x of [-halfW, halfW]) {
      b.set(x, deckY + 3, z, z % 2 === 0 ? t.trim : t.slab, { role: 'roofTrim', half: 'bottom' });
    }
  }
  // Spawn-proof slab roof over the elevated villager pod
  b.fill(-4, podY + 4, -4, 4, podY + 4, 4, t.slab, { role: 'roof', half: 'bottom' });
  b.fill(-2, podY + 5, -2, 2, podY + 5, 2, t.accent, { role: 'roofTrim' });

  // === PHASE 5: Towering Industrial Smokestacks, Water Push-Streams & Lava Blade ===
  b.phase(5);
  const stackPositions: [number, number][] = stacks === 1 ? [[halfW - 1, -halfW + 1]] : [[-halfW + 1, -halfW + 1], [halfW - 1, -halfW + 1]];
  for (const [sx, sz] of stackPositions) {
    for (let y = 1; y <= stackH; y++) {
      const band = y === stackH - 2 || y === stackH - 6 || y === deckY + 2;
      const mat = band ? t.accent : t.wall;
      b.fill(sx - 1, y, sz - 1, sx + 1, y, sz + 1, mat);
      if (y > 4 && y < stackH) b.del(sx, y, sz);
    }
    b.set(sx, stackH, sz, 'campfire');
    b.set(sx - 1, stackH + 1, sz - 1, t.slab, { half: 'bottom' });
    b.set(sx + 1, stackH + 1, sz + 1, t.slab, { half: 'bottom' });
  }
  // Water push currents across the elevated spawn deck pushing golems into center chute
  for (let x = -halfW + 1; x <= halfW - 1; x++) {
    for (let z = -halfW + 1; z <= halfW - 1; z++) {
      if (Math.abs(x) <= 1 && Math.abs(z) <= 1) continue;
      if (Math.abs(x) === halfW - 1 || Math.abs(z) === halfW - 1) {
        b.set(x, deckY + 1, z, 'water');
      }
    }
  }
  // Suspended glowing lava-blade kill grate inside chute at y = 5
  b.set(0, 5, 0, 'lava');
  b.set(-1, 5, 0, 'lava');
  b.set(1, 5, 0, 'lava');
  b.set(0, 4, 0, 'iron_bars');
  // Exterior buttresses & lantern beacons
  for (const [bx, bz] of [[-halfW - 1, 0], [halfW + 1, 0], [0, -halfW - 1]]) {
    for (let y = 1; y <= deckY; y++) b.set(bx, y, bz, t.trim);
    b.set(bx, deckY + 1, bz, t.light, { half: 'bottom' });
  }

  // === PHASE 6: Hopper-Chest Sorting Cellar, Smelters, Ingot Stacks & Villager Beds ===
  b.phase(6);
  // 3x3 Hopper collection floor directly under the lava kill chute!
  for (let x = -1; x <= 1; x++) {
    for (let z = -1; z <= 1; z++) {
      b.set(x, 3, z, 'hopper', { facing: 'south' });
    }
  }
  // High-capacity double chest & barrel storage bay facing South
  for (let x = -2; x <= 2; x++) {
    b.set(x, 2, 2, 'chest', { facing: 'south' });
    b.set(x, 3, 2, 'chest', { facing: 'south' });
    b.set(x, 2, -3, 'blast_furnace', { facing: 'south' });
    b.set(x, 3, -3, 'barrel');
  }
  // Iron block ingot stacks, anvils & redstone status indicator wall
  for (const sx of [-halfW + 2, halfW - 2]) {
    b.set(sx, 2, 0, t.metal);
    b.set(sx, 2, 1, t.metal);
    b.set(sx, 3, 0, t.metal);
    b.set(sx, 2, -2, 'anvil');
    b.set(sx, 2, -3, 'crafting_table');
    b.set(sx, 4, 0, 'redstone_lamp');
    b.set(sx, 4, 1, 'repeater', { facing: 'north' });
  }
  // Villager beds & work barrels inside the elevated glass pod
  b.set(-2, podY + 1, -2, 'bed_red', { facing: 'east' });
  b.set(-2, podY + 1, 0, 'bed_emerald', { facing: 'east' });
  b.set(-2, podY + 1, 2, 'bed_red', { facing: 'east' });
  b.set(2, podY + 1, -1, 'barrel');
  b.set(2, podY + 1, 1, 'crafting_table');
  b.set(0, podY + 3, 0, t.light, { half: 'top' });

  return b;
}

// ============================================================================
// 11. ENCHANTING LIBRARY ORRERY TOWER (decor)
// ============================================================================
function buildEnchantingLibraryOrreryTower(meta: BlueprintMeta, _rng: RNG): VoxelBuilder {
  const radius = Number(meta.params.radius || 9);
  const towerH = Number(meta.params.towerH || 19);
  const rings = Number(meta.params.rings || 3);
  const domeOpen = Boolean(meta.params.domeOpen);
  const theme = String(meta.params.theme || 'celestial');

  const themes: Record<string, {
    stone: string; wall: string; pillar: string; trim: string; ringA: string;
    ringB: string; glass: string; slab: string; light: string; carpet: string;
  }> = {
    celestial: { stone: 'quartz_block', wall: 'diorite', pillar: 'quartz_pillar', trim: 'gold_block', ringA: 'gold_block', ringB: 'amethyst_block', glass: 'cyan_glass', slab: 'quartz_slab', light: 'sea_lantern', carpet: 'carpet_blue' },
    void: { stone: 'obsidian', wall: 'blackstone_bricks', pillar: 'basalt_pillar', trim: 'gold_block', ringA: 'gold_block', ringB: 'amethyst_block', glass: 'tinted_glass', slab: 'blackstone_slab', light: 'soul_lantern', carpet: 'carpet_red' },
    imperial: { stone: 'quartz_block', wall: 'white_concrete', pillar: 'quartz_pillar', trim: 'gold_block', ringA: 'gold_block', ringB: 'copper_warm', glass: 'amber_glass', slab: 'quartz_slab', light: 'glowstone', carpet: 'carpet_gold' },
    chronometer: { stone: 'deepslate_bricks', wall: 'spruce_planks', pillar: 'spruce_log', trim: 'copper_block', ringA: 'copper_warm', ringB: 'copper_block', glass: 'amber_glass', slab: 'copper_slab', light: 'lantern', carpet: 'carpet_emerald' },
    sakura: { stone: 'diorite', wall: 'cherry_planks', pillar: 'cherry_log', trim: 'quartz_block', ringA: 'gold_block', ringB: 'cyan_glass', glass: 'glass_block', slab: 'cherry_slab', light: 'lantern', carpet: 'carpet_cream' },
    archmage: { stone: 'deepslate_bricks', wall: 'deepslate_tiles', pillar: 'deepslate_bricks', trim: 'amethyst_block', ringA: 'amethyst_block', ringB: 'gold_block', glass: 'cyan_glass', slab: 'deepslate_slab', light: 'soul_lantern', carpet: 'carpet_blue' },
  };
  const t = themes[theme] || themes.celestial;

  const b = new VoxelBuilder({
    foundation: t.stone,
    wall: t.wall,
    wallAlt: t.stone,
    pillar: t.pillar,
    roof: t.stone,
    roofSlab: t.slab,
    roofTrim: t.trim,
    floor: t.stone,
    accent: t.trim,
    glass: t.glass,
    fence: 'iron_bars',
    light: t.light,
    carpet: t.carpet,
  });

  const drumTopY = towerH - 4;

  // === PHASE 1: Star-Compass Circular Plinth ===
  b.phase(1);
  b.circleFloor(0, 0, 0, radius + 2, t.stone, { phase: 1, role: 'foundation' });
  for (let r = -radius - 1; r <= radius + 1; r++) {
    b.set(r, 0, 0, t.light, { phase: 1 });
    b.set(0, 0, r, t.light, { phase: 1 });
  }

  // === PHASE 2: Ground Library Floor, Raised Dais & Double-Helix Spiral Walkways ===
  b.phase(2);
  b.circleFloor(0, 1, 0, radius, t.wall, { phase: 2, role: 'floor' });
  b.circleFloor(0, 2, 0, 3.6, t.stone, { phase: 2, role: 'floor' });

  // Double-Helix Spiral Staircases climbing 360° from y=2 up to drumTopY - 2!
  const helixSteps = (drumTopY - 4) * 3;
  for (let strand = 0; strand < 2; strand++) {
    const phaseOff = strand * Math.PI;
    for (let i = 0; i <= helixSteps; i++) {
      const frac = i / helixSteps;
      const ang = phaseOff + frac * Math.PI * 2.1;
      const sy = 2 + Math.floor(frac * (drumTopY - 4));
      for (const rOff of [radius - 2.3, radius - 3.2]) {
        const sx = Math.round(Math.cos(ang) * rOff);
        const sz = Math.round(Math.sin(ang) * rOff);
        b.set(sx, sy, sz, t.slab, { phase: 2, half: i % 2 === 0 ? 'bottom' : 'top', role: 'floor' });
      }
    }
  }
  // Upper observatory circular balcony ring at y = drumTopY - 2
  const obsY = drumTopY - 2;
  for (let dx = -radius + 1; dx <= radius - 1; dx++) {
    for (let dz = -radius + 1; dz <= radius - 1; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d >= radius - 3.2 && d <= radius - 1.2) {
        b.set(dx, obsY, dz, t.stone, { phase: 2, role: 'floor' });
      }
    }
  }

  // === PHASE 3: Arched Rotunda Library Walls & Tall Lancet Stained Glass ===
  b.phase(3);
  for (let y = 2; y <= drumTopY; y++) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d < radius - 0.9 || d > radius + 0.35) continue;
        // Grand open South archway & tall viewing cutout
        if (dz > radius * 0.65 && Math.abs(dx) <= 2 && y <= 6) continue;
        const ang = Math.atan2(dz, dx);
        const pillarBand = Math.abs(Math.sin(ang * 4)) < 0.18;
        const isWindow = !pillarBand && y >= 5 && y <= drumTopY - 3;
        b.set(dx, y, dz, y === drumTopY ? t.trim : pillarBand ? t.pillar : isWindow ? t.glass : t.wall, {
          phase: 3,
          role: pillarBand ? 'pillar' : isWindow ? 'glass' : 'wall',
          exteriorWall: true,
        });
      }
    }
  }

  // === PHASE 4: Observatory Ribbed Dome (Open Astronomer Ribs or Glass Cupola) ===
  b.phase(4);
  for (let dy = 0; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist > radius + 0.35 || dist < radius - 0.85) continue;
        const isRib = Math.abs(dx) === 0 || Math.abs(dz) === 0 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0;
        if (domeOpen && !isRib && dy > 1) continue;
        b.set(dx, drumTopY + dy, dz, isRib ? t.trim : t.glass, {
          phase: 4,
          role: isRib ? 'roofTrim' : 'glass',
          exteriorWall: true,
        });
      }
    }
  }
  // Celestial crown spire finial
  b.set(0, drumTopY + radius + 1, 0, t.trim, { phase: 4 });
  b.set(0, drumTopY + radius + 2, 0, t.light, { phase: 4 });
  b.set(0, drumTopY + radius + 3, 0, 'iron_bars', { phase: 4 });

  // === PHASE 5: Suspended 3D Tilted Celestial Orrery Rings & Exterior Buttresses ===
  b.phase(5);
  const orreryY = drumTopY + 1;
  // Blazing central sun orb suspended in the heart of the orrery!
  b.set(0, orreryY, 0, 'glowstone');
  for (const [dx, dy, dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) {
    b.set(dx, orreryY + dy, dz, t.trim);
  }
  // 2 or 3 tilted 3D planetary orbit rings!
  const ringDefs: { r: number; tiltX: number; tiltZ: number; mat: string; planetMat: string }[] = [
    { r: radius - 3.6, tiltX: 0.45, tiltZ: 0.25, mat: t.ringA, planetMat: 'sea_lantern' },
    { r: radius - 5.1, tiltX: -0.55, tiltZ: 0.4, mat: t.ringB, planetMat: 'amethyst_block' },
    { r: radius - 2.3, tiltX: 0.22, tiltZ: -0.5, mat: t.ringA, planetMat: 'glowstone' },
  ];
  for (let ri = 0; ri < Math.min(rings, ringDefs.length); ri++) {
    const rd = ringDefs[ri];
    const pts = 40;
    for (let p = 0; p < pts; p++) {
      const a = (p / pts) * Math.PI * 2;
      const x0 = Math.cos(a) * rd.r;
      const z0 = Math.sin(a) * rd.r;
      const y1 = Math.sin(rd.tiltX) * z0 + Math.sin(rd.tiltZ) * x0;
      const rx = Math.round(x0 * Math.cos(rd.tiltZ));
      const ry = Math.round(orreryY + y1);
      const rz = Math.round(z0 * Math.cos(rd.tiltX));
      b.set(rx, ry, rz, p % 10 === 0 ? rd.planetMat : rd.mat, { phase: 5, role: 'accent' });
    }
  }
  // Exterior radial buttresses & lantern finials
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const bx = Math.round(Math.cos(ang) * (radius + 1));
    const bz = Math.round(Math.sin(ang) * (radius + 1));
    if (bz > radius - 1 && Math.abs(bx) <= 2) continue;
    for (let y = 1; y <= 7; y++) b.set(bx, y, bz, t.stone);
    b.set(bx, 8, bz, t.light, { half: 'bottom', role: 'light' });
  }

  // === PHASE 6: Double-Helix Bookshelf Ribbons & Level-30 Enchanting Sanctuary ===
  b.phase(6);
  // Central exact level-30 enchanting table + 15+ bookshelves ring
  b.set(0, 3, 0, 'enchanting_table');
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) === 2 || Math.abs(dz) === 2) {
        if (dz === 2 && Math.abs(dx) <= 1) continue; // open front entry to table
        b.set(dx, 3, dz, 'bookshelf');
        if (dz <= 0) b.set(dx, 4, dz, 'bookshelf');
      } else if (!(dx === 0 && dz === 0)) {
        b.set(dx, 3, dz, t.carpet);
      }
    }
  }
  // Double-Helix Bookshelf Ribbons lining the inner rotunda wall behind the spiral stairs!
  for (let strand = 0; strand < 2; strand++) {
    const phaseOff = strand * Math.PI;
    for (let i = 0; i <= helixSteps; i++) {
      const frac = i / helixSteps;
      const ang = phaseOff + frac * Math.PI * 2.1;
      const sy = 2 + Math.floor(frac * (drumTopY - 4));
      const bx = Math.round(Math.cos(ang) * (radius - 1.3));
      const bz = Math.round(Math.sin(ang) * (radius - 1.3));
      if (bz > radius - 2 && Math.abs(bx) <= 2 && sy <= 6) continue;
      b.set(bx, sy + 1, bz, 'bookshelf');
      if (i % 5 === 0) b.set(bx, sy + 2, bz, t.light, { half: 'bottom', role: 'light' });
    }
  }
  // Study desks, alchemy cauldrons & scroll chests on ground & upper ring
  b.set(-4, 2, 2, 'table');
  b.set(-4, 2, 1, 'chair', { facing: 'south' });
  b.set(4, 2, 2, 'cauldron');
  b.set(4, 2, 1, 'chest', { facing: 'west' });
  b.set(0, obsY + 1, -radius + 2, 'anvil');
  b.set(-2, obsY + 1, -radius + 2, 'chest', { facing: 'south' });
  b.set(2, obsY + 1, -radius + 2, 'crafting_table');

  return b;
}

// ============================================================================
// 12. MONUMENTAL DRAGON GATE BRIDGE (decor)
// ============================================================================
function buildMonumentalDragonGateBridge(meta: BlueprintMeta, _rng: RNG): VoxelBuilder {
  const halfSpan = Number(meta.params.halfSpan || 15);
  const archRise = Number(meta.params.archRise || 7);
  const halfWidth = Number(meta.params.halfWidth || 4);
  const statueType = String(meta.params.statueType || 'dragon');
  const theme = String(meta.params.theme || 'imperial');

  const themes: Record<string, {
    stone: string; dark: string; trim: string; deck: string; roof: string;
    roofStair: string; roofSlab: string; fluid: string; banner: string;
    light: string; carpet: string;
  }> = {
    imperial: { stone: 'stone_bricks', dark: 'deepslate_bricks', trim: 'gold_block', deck: 'cobblestone', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', fluid: 'water', banner: 'banner_gold', light: 'lantern', carpet: 'carpet_red' },
    obsidian: { stone: 'blackstone_bricks', dark: 'obsidian', trim: 'gold_block', deck: 'basalt_pillar', roof: 'obsidian', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab', fluid: 'lava', banner: 'banner_red', light: 'soul_lantern', carpet: 'carpet_red' },
    desert: { stone: 'sandstone', dark: 'cut_sandstone', trim: 'gold_block', deck: 'sandstone', roof: 'copper_block', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab', fluid: 'water', banner: 'banner_gold', light: 'lantern', carpet: 'carpet_gold' },
    nordic: { stone: 'deepslate_bricks', dark: 'cobbled_deepslate', trim: 'spruce_planks', deck: 'stone_bricks', roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab', fluid: 'water', banner: 'banner_red', light: 'lantern', carpet: 'carpet_blue' },
    crimson: { stone: 'stone_bricks', dark: 'deepslate_tiles', trim: 'crimson_planks', deck: 'andesite', roof: 'crimson_planks', roofStair: 'crimson_stairs', roofSlab: 'crimson_slab', fluid: 'water', banner: 'banner_red', light: 'lantern', carpet: 'carpet_red' },
    ancient: { stone: 'mossy_cobblestone', dark: 'stone_bricks', trim: 'tuff_bricks', deck: 'gravel', roof: 'moss_block', roofStair: 'stone_brick_stairs', roofSlab: 'stone_brick_slab', fluid: 'water', banner: 'banner_gold', light: 'lantern', carpet: 'carpet_emerald' },
  };
  const t = themes[theme] || themes.imperial;

  const b = new VoxelBuilder({
    foundation: t.stone,
    wall: t.stone,
    wallAlt: t.dark,
    pillar: t.dark,
    roof: t.roof,
    roofStair: t.roofStair,
    roofSlab: t.roofSlab,
    roofTrim: t.trim,
    roofTrimSlab: t.roofSlab,
    floor: t.deck,
    accent: t.trim,
    fence: 'stone_wall',
    light: t.light,
    carpet: t.carpet,
  });

  const deckY = archRise + 1;
  const gateX = Math.round(halfSpan * 0.56);

  // === PHASE 1: Chasm Riverbed, Central Cutwater Pier & Twin Abutments ===
  b.phase(1);
  b.fill(-halfSpan - 2, -1, -halfWidth - 3, halfSpan + 2, -1, halfWidth + 3, t.dark, { role: 'foundation' });
  b.fill(-halfSpan + 2, 0, -halfWidth - 3, halfSpan - 2, 0, halfWidth + 3, t.fluid);
  // Central cutwater pier at x = 0 splitting the twin arches
  b.fill(-2, 0, -halfWidth - 1, 2, deckY, halfWidth + 1, t.stone, { role: 'foundation' });
  b.fill(-1, 0, -halfWidth - 2, 1, deckY - 1, halfWidth + 2, t.dark, { role: 'foundation' });
  // Twin stone abutments at both ends
  for (const side of [-1, 1]) {
    b.fill(side * (halfSpan - 2), 0, -halfWidth - 1, side * (halfSpan + 2), deckY, halfWidth + 1, t.stone, { role: 'foundation' });
  }

  // === PHASE 2: Sweeping Twin Parabolic Arches & Grand Causeway Deck ===
  b.phase(2);
  for (let x = -halfSpan; x <= halfSpan; x++) {
    // Twin parabolic arches: left arch centered at -halfSpan/2, right arch at +halfSpan/2
    const archCenter = x < 0 ? -halfSpan / 2 : halfSpan / 2;
    const archHalf = halfSpan / 2;
    const u = (x - archCenter) / archHalf;
    const archBottomY = Math.max(1, Math.round(1 + (1 - u * u) * (archRise - 1)));

    for (let z = -halfWidth; z <= halfWidth; z++) {
      // Arch rib & spandrel masonry
      for (let y = archBottomY; y < deckY; y++) {
        if (Math.abs(z) === halfWidth || y === archBottomY) {
          b.set(x, y, z, y === archBottomY ? t.dark : t.stone, { phase: 2, role: 'foundation' });
        }
      }
      // Grand bridge causeway deck
      b.set(x, deckY, z, Math.abs(z) === halfWidth ? t.dark : t.deck, { phase: 2, role: 'floor' });
    }
  }
  // Stepped stone approach ramps at both ends
  for (const side of [-1, 1]) {
    for (let s = 1; s <= 3; s++) {
      for (let z = -halfWidth + 1; z <= halfWidth - 1; z++) {
        b.set(side * (halfSpan + s), deckY - s + 1, z, t.roofStair, {
          phase: 2,
          facing: side === -1 ? 'east' : 'west',
          role: 'floor',
        });
      }
    }
  }

  // === PHASE 3: Twin Bastion Gatehouses & Carved Parapet Balustrades ===
  b.phase(3);
  // Carved parapets along the entire bridge causeway
  for (let x = -halfSpan; x <= halfSpan; x++) {
    for (const z of [-halfWidth, halfWidth]) {
      b.set(x, deckY + 1, z, x % 2 === 0 ? 'stone_wall' : t.stone, { role: 'wall' });
      if (x % 4 === 0) {
        b.set(x, deckY + 2, z, t.dark);
        b.set(x, deckY + 3, z, t.light, { half: 'bottom', role: 'light' });
      }
    }
  }
  // Twin Monumental Bastion Gatehouses at x = -gateX and x = +gateX
  const gateTopY = deckY + 9;
  for (const side of [-1, 1]) {
    const gx = side * gateX;
    for (const zSide of [-1, 1]) {
      // Flanking gatehouse towers
      b.hollowBox(gx - 2, deckY + 1, zSide * (halfWidth - 1), gx + 2, gateTopY, zSide * (halfWidth + 2), t.stone, { role: 'wall', exteriorWall: true });
      b.pillars(gx - 2, deckY + 1, zSide * (halfWidth - 1), gx + 2, gateTopY, zSide * (halfWidth + 2), t.dark, { role: 'pillar', exteriorWall: true });
      // Tower lancet windows
      for (let y = deckY + 3; y <= deckY + 6; y++) {
        b.set(gx, y, zSide * (halfWidth + 2), 'iron_bars');
      }
    }
    // Overhead vaulted gatehouse bridge arch connecting the flanking towers
    b.fill(gx - 2, deckY + 6, -halfWidth, gx + 2, gateTopY, halfWidth, t.stone, { role: 'wall', exteriorWall: true });
    b.clear(gx - 2, deckY + 1, -halfWidth + 2, gx + 2, deckY + 5, halfWidth - 2);
    // Arch keystones & gold trim
    b.fill(gx - 2, deckY + 6, -halfWidth + 2, gx + 2, deckY + 6, halfWidth - 2, t.trim, { role: 'trim' });
  }

  // === PHASE 4: Gatehouse Roofs & Central Spire Arch ===
  b.phase(4);
  for (const side of [-1, 1]) {
    const gx = side * gateX;
    if (statueType === 'pagoda_dragon') {
      b.pagodaRoof(gx - 2, gateTopY + 1, -halfWidth - 2, gx + 2, halfWidth + 2, 1);
    } else {
      b.gabledRoof(gx - 2, gateTopY + 1, -halfWidth - 2, gx + 2, halfWidth + 2, 'z', 1, false);
    }
  }
  // Central pier bastion pedestal crown
  b.fill(-2, deckY + 1, -halfWidth - 2, 2, deckY + 3, -halfWidth, t.dark, { phase: 4 });
  b.fill(-2, deckY + 1, halfWidth, 2, deckY + 3, halfWidth + 2, t.dark, { phase: 4 });

  // === PHASE 5: Sculpted Winged Guardian Dragon Statues, Hanging Banners & Chain Lanterns ===
  b.phase(5);
  // Twin monumental sculpted winged dragon guardians perched atop the central cutwater bastions facing outward!
  sculptGuardianStatue(b, 0, deckY + 4, -halfWidth - 1, 'north', t.dark, t.trim, t.light, statueType);
  sculptGuardianStatue(b, 0, deckY + 4, halfWidth + 1, 'south', t.dark, t.trim, t.light, statueType);
  // Flanking gatehouse crest guardians watching both road approaches!
  sculptGuardianStatue(b, -gateX, gateTopY + 1, 0, 'west', t.stone, t.trim, t.light, statueType);
  sculptGuardianStatue(b, gateX, gateTopY + 1, 0, 'east', t.stone, t.trim, t.light, statueType);

  // Hanging heraldic banners & chain-hung bridge lanterns
  for (const side of [-1, 1]) {
    const gx = side * gateX;
    for (const zOff of [-2, 2]) {
      b.set(gx + side * 3, deckY + 8, zOff, t.banner);
      b.set(gx + side * 3, deckY + 7, zOff, t.banner);
      b.set(gx + side * 3, deckY + 6, zOff, t.banner);
    }
    // Under-arch hanging lanterns
    b.set(side * Math.round(halfSpan / 2), archRise - 1, -halfWidth, 'chain');
    b.set(side * Math.round(halfSpan / 2), archRise - 2, -halfWidth, t.light, { half: 'top' });
    b.set(side * Math.round(halfSpan / 2), archRise - 1, halfWidth, 'chain');
    b.set(side * Math.round(halfSpan / 2), archRise - 2, halfWidth, t.light, { half: 'top' });
  }

  // === PHASE 6: Ceremonial Bridge Runner, Gatehouse Guardrooms & Signal Braziers ===
  b.phase(6);
  for (let x = -halfSpan + 1; x <= halfSpan - 1; x++) {
    b.set(x, deckY + 1, 0, t.carpet);
    if (halfWidth >= 4) {
      b.set(x, deckY + 1, -1, t.carpet);
      b.set(x, deckY + 1, 1, t.carpet);
    }
  }
  // Gatehouse interior guardrooms & upper armory watchposts
  for (const side of [-1, 1]) {
    const gx = side * gateX;
    b.set(gx, deckY + 2, -halfWidth - 1, 'chest', { facing: 'south' });
    b.set(gx - 1, deckY + 2, -halfWidth - 1, 'barrel');
    b.set(gx, deckY + 2, halfWidth + 1, 'anvil');
    b.set(gx + 1, deckY + 2, halfWidth + 1, 'crafting_table');
    b.set(gx, deckY + 7, 0, 'campfire');
    b.set(gx, deckY + 5, 0, t.light, { half: 'top', role: 'light' });
  }

  return b;
}

// ============================================================================
// 13. GRAND ROYAL BANQUET THRONE HALL (decor)
// ============================================================================
function buildGrandRoyalBanquetThroneHall(meta: BlueprintMeta, _rng: RNG): VoxelBuilder {
  const halfL = Number(meta.params.halfL || 11);
  const halfW = Number(meta.params.halfW || 7);
  const wallH = Number(meta.params.wallH || 11);
  const chandeliers = Number(meta.params.chandeliers || 3);
  const theme = String(meta.params.theme || 'sovereign');

  const themes: Record<string, {
    stone: string; wall: string; timber: string; pillar: string; floorA: string; floorB: string;
    roof: string; roofStair: string; roofSlab: string; gold: string; carpet: string;
    banner: string; light: string; glass: string;
  }> = {
    sovereign: { stone: 'stone_bricks', wall: 'white_terracotta', timber: 'dark_oak_planks', pillar: 'dark_oak_log', floorA: 'oak_planks', floorB: 'spruce_planks', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', gold: 'gold_block', carpet: 'carpet_red', banner: 'banner_red', light: 'lantern', glass: 'amber_glass' },
    imperial: { stone: 'quartz_block', wall: 'white_concrete', timber: 'quartz_pillar', pillar: 'quartz_pillar', floorA: 'quartz_block', floorB: 'diorite', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', gold: 'gold_block', carpet: 'carpet_gold', banner: 'banner_gold', light: 'sea_lantern', glass: 'cyan_glass' },
    nordic: { stone: 'cobbled_deepslate', wall: 'spruce_planks', timber: 'spruce_planks', pillar: 'spruce_log', floorA: 'spruce_planks', floorB: 'dark_oak_planks', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', gold: 'copper_warm', carpet: 'carpet_blue', banner: 'banner_gold', light: 'lantern', glass: 'glass_pane' },
    obsidian: { stone: 'blackstone_bricks', wall: 'basalt_pillar', timber: 'crimson_planks', pillar: 'obsidian', floorA: 'blackstone_bricks', floorB: 'deepslate_tiles', roof: 'blackstone_bricks', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab', gold: 'gold_block', carpet: 'carpet_red', banner: 'banner_red', light: 'soul_lantern', glass: 'amber_glass' },
    pharaoh: { stone: 'sandstone', wall: 'cut_sandstone', timber: 'acacia_planks', pillar: 'sandstone', floorA: 'sandstone', floorB: 'birch_planks', roof: 'red_sandstone', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab', gold: 'gold_block', carpet: 'carpet_gold', banner: 'banner_gold', light: 'glowstone', glass: 'amber_glass' },
    shogun: { stone: 'diorite', wall: 'white_concrete', timber: 'cherry_planks', pillar: 'cherry_log', floorA: 'bamboo_planks', floorB: 'cherry_planks', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', gold: 'gold_block', carpet: 'carpet_red', banner: 'banner_red', light: 'lantern', glass: 'glass_pane' },
  };
  const t = themes[theme] || themes.sovereign;

  const b = new VoxelBuilder({
    foundation: t.stone,
    wall: t.wall,
    wallAlt: t.stone,
    trim: t.timber,
    pillar: t.pillar,
    roof: t.roof,
    roofStair: t.roofStair,
    roofSlab: t.roofSlab,
    roofTrim: t.timber,
    roofTrimSlab: t.roofSlab,
    floor: t.floorA,
    accent: t.gold,
    glass: t.glass,
    fence: 'dark_oak_fence',
    light: t.light,
    carpet: t.carpet,
  });

  // === PHASE 1: Palace Foundation Plinth & Entry Steps ===
  b.phase(1);
  b.fill(-halfW - 1, 0, -halfL - 1, halfW + 1, 0, halfL + 1, t.stone, { role: 'foundation' });
  b.fill(-4, 0, halfL + 2, 4, 0, halfL + 3, t.stone, { role: 'foundation' });

  // === PHASE 2: Ornate Palace Floor, Flanking Balcony Galleries & Stepped Throne Dais ===
  b.phase(2);
  for (let x = -halfW; x <= halfW; x++) {
    for (let z = -halfL; z <= halfL; z++) {
      b.set(x, 1, z, (x + z) % 2 === 0 ? t.floorA : t.floorB, { role: 'floor' });
    }
  }
  // Grand 3-Tiered Royal Throne Dais at North End (-z)
  b.fill(-halfW + 2, 2, -halfL + 1, halfW - 2, 2, -halfL + 6, t.stone, { role: 'floor' });
  b.fill(-halfW + 3, 3, -halfL + 1, halfW - 3, 3, -halfL + 4, t.stone, { role: 'floor' });
  b.fill(-2, 4, -halfL + 1, 2, 4, -halfL + 3, t.gold, { role: 'accent' });
  for (let x = -3; x <= 3; x++) {
    b.set(x, 2, -halfL + 7, t.roofStair, { facing: 'north', role: 'floor' });
    b.set(x, 3, -halfL + 5, t.roofStair, { facing: 'north', role: 'floor' });
  }
  // Upper East & West Minstrel Balcony Galleries at y = 7
  const galY = Math.min(wallH - 4, 7);
  b.fill(-halfW + 1, galY, -halfL + 5, -halfW + 2, galY, halfL - 2, t.timber, { role: 'floor' });
  b.fill(halfW - 2, galY, -halfL + 5, halfW - 1, galY, halfL - 2, t.timber, { role: 'floor' });

  // === PHASE 3: Colonnaded Palace Walls, Tall Stained Glass & Grand Hearth ===
  b.phase(3);
  // West, East, and North palace walls (South facade left grandly cutaway-arched so interior shines!)
  b.fill(-halfW, 2, -halfL, -halfW, wallH, halfL, t.wall, { role: 'wall', exteriorWall: true });
  b.fill(halfW, 2, -halfL, halfW, wallH, halfL, t.wall, { role: 'wall', exteriorWall: true });
  b.fill(-halfW, 2, -halfL, halfW, wallH, -halfL, t.stone, { role: 'wall', exteriorWall: true });
  // South cutaway grand portal piers & high lintel
  for (let y = 2; y <= wallH; y++) {
    b.set(-halfW, y, halfL, t.pillar, { axis: 'y', role: 'pillar', exteriorWall: true });
    b.set(-halfW + 1, y, halfL, t.stone, { role: 'wall', exteriorWall: true });
    b.set(halfW, y, halfL, t.pillar, { axis: 'y', role: 'pillar', exteriorWall: true });
    b.set(halfW - 1, y, halfL, t.stone, { role: 'wall', exteriorWall: true });
  }
  b.fill(-halfW, wallH - 1, halfL, halfW, wallH, halfL, t.timber, { role: 'trim', exteriorWall: true });

  // Interior colonnade pilasters & tall lancet stained-glass windows every 4 blocks
  for (let z = -halfL + 2; z <= halfL - 2; z += 4) {
    for (const side of [-1, 1]) {
      for (let y = 2; y <= wallH; y++) {
        b.set(side * halfW, y, z, t.pillar, { axis: 'y', role: 'pillar', exteriorWall: true });
        b.set(side * (halfW - 1), y, z, t.stone, { role: 'pillar' });
      }
      // Tall arched window between pilasters (skip West center where the hearth sits)
      if (z < halfL - 3 && !(side === -1 && Math.abs(z) <= 2)) {
        for (let wy = 3; wy <= wallH - 2; wy++) {
          b.set(side * halfW, wy, z + 2, t.glass, { role: 'glass', exteriorWall: true });
        }
      }
    }
  }
  // Monumental Recessed Stone Hearth Fireplace on the West Wall!
  b.fill(-halfW - 1, 2, -2, -halfW - 1, wallH, 2, t.stone, { role: 'wall', exteriorWall: true });
  b.fill(-halfW, 2, -2, -halfW, 6, 2, t.stone, { role: 'wall' });
  b.clear(-halfW, 2, -1, -halfW, 4, 1);
  b.fill(-halfW + 1, 5, -2, -halfW + 1, 6, 2, t.timber, { role: 'trim' }); // Carved mantel hood

  // === PHASE 4: Soaring Hammerbeam Vaulted Ceiling Trusses & Palace Roof ===
  b.phase(4);
  b.gabledRoof(-halfW, wallH + 1, -halfL, halfW, halfL, 'z', 1, false);
  // Exposed Architectural Hammerbeam Timber Trusses every 4 blocks!
  for (let z = -halfL + 2; z <= halfL - 2; z += 4) {
    // Horizontal hammerbeams jutting inward + curved knee braces + raised collar beam
    for (const side of [-1, 1]) {
      b.set(side * (halfW - 1), wallH - 1, z, t.timber, { role: 'roofTrim' });
      b.set(side * (halfW - 2), wallH, z, t.timber, { role: 'roofTrim' });
      b.set(side * (halfW - 3), wallH + 1, z, t.timber, { role: 'roofTrim' });
      b.set(side * (halfW - 2), wallH - 2, z, t.roofStair, { facing: side === -1 ? 'west' : 'east', half: 'top' });
    }
    b.fill(-halfW + 3, wallH + 2, z, halfW - 3, wallH + 2, z, t.timber, { role: 'roofTrim' });
    b.set(0, wallH + 3, z, t.pillar, { axis: 'y', role: 'roofTrim' });
    b.set(0, wallH + 4, z, t.gold, { role: 'accent' });
  }

  // === PHASE 5: Roaring Chimney Stack, Exterior Buttresses, Banners & Railings ===
  b.phase(5);
  // Tall exterior chimney rising above palace roof from West hearth
  b.fill(-halfW - 2, 1, -1, -halfW - 1, wallH + 6, 1, t.stone);
  b.set(-halfW - 1, wallH + 7, 0, 'campfire');
  // Exterior flanking buttresses & royal courtyard lantern posts
  for (let z = -halfL + 2; z <= halfL - 2; z += 4) {
    for (const side of [-1, 1]) {
      if (side === -1 && Math.abs(z) <= 2) continue;
      for (let y = 1; y <= 6; y++) b.set(side * (halfW + 1), y, z, t.stone);
      b.set(side * (halfW + 1), 7, z, t.light, { half: 'bottom' });
    }
  }
  // Minstrel gallery railings & tall royal wall banners
  for (let z = -halfL + 5; z <= halfL - 2; z++) {
    b.set(-halfW + 2, galY + 1, z, 'dark_oak_fence', { role: 'fence' });
    b.set(halfW - 2, galY + 1, z, 'dark_oak_fence', { role: 'fence' });
  }
  for (let z = -halfL + 2; z <= halfL - 2; z += 4) {
    for (const side of [-1, 1]) {
      b.set(side * (halfW - 2), 5, z, t.banner);
      b.set(side * (halfW - 2), 4, z, t.banner);
    }
  }
  b.lanternPost(-halfW + 1, 0, halfL + 2, 3);
  b.lanternPost(halfW - 1, 0, halfL + 2, 3);

  // === PHASE 6: Hanging Chandeliers, Long Feast Table, Hearth Fire & Canopied Throne ===
  b.phase(6);
  // Multi-tiered hanging chain chandeliers spaced evenly down the grand hall!
  for (let c = 0; c < chandeliers; c++) {
    const frac = chandeliers === 1 ? 0.5 : c / (chandeliers - 1);
    const cz = Math.round(-halfL + 8 + frac * (halfL * 2 - 12));
    placeChandelier(b, 0, wallH + 2, cz, 3, t.gold, t.light, true);
  }

  // Ceremonial carpet runner from South entrance up to the Throne Dais
  for (let z = -halfL + 7; z <= halfL; z++) {
    b.set(0, 2, z, t.carpet);
    b.set(-1, 2, z, t.carpet);
    b.set(1, 2, z, t.carpet);
  }

  // Grand Long Royal Banquet Feast Table & Carved Chairs!
  const tableStartZ = -halfL + 9;
  const tableEndZ = halfL - 3;
  for (let z = tableStartZ; z <= tableEndZ; z++) {
    b.set(0, 2, z, 'table');
    if (z % 2 === 0) {
      b.set(-1, 2, z, 'chair', { facing: 'east' });
      b.set(1, 2, z, 'chair', { facing: 'west' });
    }
    if (z % 3 === 0) {
      b.set(0, 3, z, z % 6 === 0 ? t.light : 'flower_gold', { half: 'bottom' });
    }
  }

  // Roaring West Hearth Fire behind iron grate + paintings
  b.set(-halfW, 2, -1, 'campfire');
  b.set(-halfW, 2, 0, 'campfire');
  b.set(-halfW, 2, 1, 'campfire');
  b.set(-halfW + 1, 2, -1, 'iron_bars');
  b.set(-halfW + 1, 2, 1, 'iron_bars');
  b.set(-halfW + 1, 7, 0, 'painting', { facing: 'east' });
  // East feast sideboard (barrels, chests, cake/table, bookshelves)
  b.set(halfW - 1, 2, -1, 'barrel');
  b.set(halfW - 1, 2, 0, 'crafting_table');
  b.set(halfW - 1, 2, 1, 'barrel');
  b.set(halfW - 1, 2, 2, 'chest', { facing: 'west' });
  b.set(halfW - 1, 3, 0, 'cauldron');

  // Canopied Royal Throne crowning the North Dais!
  for (const sx of [-2, 2]) {
    for (let y = 5; y <= 9; y++) b.set(sx, y, -halfL + 1, t.pillar, { axis: 'y' });
    for (let y = 5; y <= 9; y++) b.set(sx, y, -halfL + 3, t.pillar, { axis: 'y' });
  }
  b.fill(-2, 10, -halfL + 1, 2, 10, -halfL + 3, t.gold);
  b.fill(-1, 5, -halfL + 1, 1, 8, -halfL + 1, t.gold);
  b.set(0, 5, -halfL + 2, t.roofStair, { facing: 'south' });
  b.set(-1, 5, -halfL + 2, t.gold);
  b.set(1, 5, -halfL + 2, t.gold);
  b.set(0, 9, -halfL + 2, t.light, { half: 'top' });
  b.set(-3, 4, -halfL + 2, 'anvil');
  b.set(3, 4, -halfL + 2, 'enchanting_table');
  b.set(-4, 3, -halfL + 3, 'chest', { facing: 'south' });
  b.set(4, 3, -halfL + 3, 'chest', { facing: 'south' });

  return b;
}

// ============================================================================
// PACK 4 MASTER ROUTER
// ============================================================================
export function generatePack4(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);

  switch (meta.archetype) {
    case 'lush_sinkhole_cave_sanctuary':
      return buildLushSinkholeCaveSanctuary(meta, rng);
    case 'amethyst_geode_vault_base':
      return buildAmethystGeodeVaultBase(meta, rng);
    case 'deepslate_vault_bunker':
      return buildDeepslateVaultBunker(meta, rng);
    case 'subterranean_dwarf_forge_hall':
      return buildSubterraneanDwarfForgeHall(meta, rng);
    case 'underwater_atlantis_dome_complex':
      return buildUnderwaterAtlantisDomeComplex(meta, rng);
    case 'circular_mega_storage_rotunda':
      return buildCircularMegaStorageRotunda(meta, rng);
    case 'cathedral_villager_trading_hall':
      return buildCathedralVillagerTradingHall(meta, rng);
    case 'tiered_waterwheel_crop_tower':
      return buildTieredWaterwheelCropTower(meta, rng);
    case 'botanical_beehive_greenhouse_dome':
      return buildBotanicalBeehiveGreenhouseDome(meta, rng);
    case 'fortified_iron_golem_foundry':
      return buildFortifiedIronGolemFoundry(meta, rng);
    case 'enchanting_library_orrery_tower':
      return buildEnchantingLibraryOrreryTower(meta, rng);
    case 'monumental_dragon_gate_bridge':
      return buildMonumentalDragonGateBridge(meta, rng);
    case 'grand_royal_banquet_throne_hall':
      return buildGrandRoyalBanquetThroneHall(meta, rng);
    default: {
      // Fallback should never trigger for Pack 4 IDs
      const fallbackStyle: Partial<StyleSpec> = {};
      return new VoxelBuilder(fallbackStyle);
    }
  }
}
