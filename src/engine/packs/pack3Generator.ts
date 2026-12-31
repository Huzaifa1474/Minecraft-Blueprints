import { BlueprintMeta, BlockFacing } from '../types';
import { StyleSpec, VoxelBuilder, createRng, RNG } from '../builder';

interface ThemePalette {
  stone: string;
  stoneAlt: string;
  stoneStair: string;
  stoneSlab: string;
  trim: string;
  wall: string;
  wallAlt: string;
  pillar: string;
  roof: string;
  roofStair: string;
  roofSlab: string;
  roofTrim: string;
  floor: string;
  accent: string;
  glass: string;
  glassAlt: string;
  fence: string;
  light: string;
  carpet: string;
  banner: string;
  foliage: string;
  ground: string;
  path: string;
}

function makeBuilder(p: ThemePalette): VoxelBuilder {
  const style: Partial<StyleSpec> = {
    foundation: p.stone,
    foundationStair: p.stoneStair,
    foundationSlab: p.stoneSlab,
    wall: p.wall,
    wallAlt: p.wallAlt,
    trim: p.trim,
    trimSlab: p.roofSlab,
    pillar: p.pillar,
    roof: p.roof,
    roofStair: p.roofStair,
    roofSlab: p.roofSlab,
    roofTrim: p.roofTrim,
    roofTrimStair: p.roofStair,
    roofTrimSlab: p.roofSlab,
    floor: p.floor,
    accent: p.accent,
    glass: p.glass,
    fence: p.fence,
    path: p.path,
    foliage: p.foliage,
    light: p.light,
    door: 'wooden_door',
    carpet: p.carpet,
    bed: p.carpet === 'carpet_emerald' ? 'bed_emerald' : 'bed_red',
    ground: p.ground,
  };
  return new VoxelBuilder(style);
}

/**
 * Draws a tapered octagonal/square spire with corner pinnacles and finial needle.
 */
function buildTaperedSpire(
  b: VoxelBuilder,
  cx: number,
  yBase: number,
  cz: number,
  baseRadius: number,
  height: number,
  bodyMat: string,
  trimMat: string,
  finialMat: string,
) {
  b.phase(4);
  for (let dy = 0; dy < height; dy++) {
    const frac = dy / Math.max(1, height - 1);
    const r = Math.max(0, Math.round(baseRadius * (1 - frac * 0.92)));
    const y = yBase + dy;
    if (r === 0) {
      b.set(cx, y, cz, dy === height - 1 ? finialMat : trimMat, { role: 'roofTrim' });
      continue;
    }
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const manhattan = Math.abs(dx) + Math.abs(dz);
        const cheb = Math.max(Math.abs(dx), Math.abs(dz));
        if (cheb === r && manhattan <= Math.floor(r * 1.55)) {
          const isCorner = Math.abs(dx) === Math.abs(dz) || dx === 0 || dz === 0;
          b.set(cx + dx, y, cz + dz, isCorner ? trimMat : bodyMat, {
            role: isCorner ? 'roofTrim' : 'roof',
          });
        }
      }
    }
  }
  b.set(cx, yBase + height, cz, finialMat, { role: 'fence', tip: 'Spire needle finial' });
  b.set(cx, yBase + height + 1, cz, finialMat, { role: 'fence' });
}

/**
 * Builds a circular stained-glass Gothic rose window flush on a Z-facing wall.
 */
function buildRoseWindow(
  b: VoxelBuilder,
  cx: number,
  cy: number,
  z: number,
  radius: number,
  frameMat: string,
  glassMain: string,
  glassAlt: string,
  coreMat: string,
) {
  for (let dx = -radius - 1; dx <= radius + 1; dx++) {
    for (let dy = -radius - 1; dy <= radius + 1; dy++) {
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d <= radius + 0.85 && d >= radius - 0.15) {
        b.set(cx + dx, cy + dy, z, frameMat, { phase: 3, role: 'trim', exteriorWall: true });
      } else if (d < radius - 0.15) {
        const isSpoke = dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy);
        if (dx === 0 && dy === 0) {
          b.set(cx, cy, z, coreMat, { phase: 3, role: 'light', exteriorWall: true });
        } else if (isSpoke && d > 1.2) {
          b.set(cx + dx, cy + dy, z, frameMat, { phase: 3, role: 'trim', exteriorWall: true });
        } else {
          const mat = (Math.abs(dx) + Math.abs(dy)) % 2 === 0 ? glassMain : glassAlt;
          b.set(cx + dx, cy + dy, z, mat, { phase: 3, role: 'glass', exteriorWall: true });
        }
      }
    }
  }
}

/**
 * Builds a hanging chandelier on chains.
 */
function buildChandelier(
  b: VoxelBuilder,
  cx: number,
  yCeiling: number,
  cz: number,
  drop: number,
  lightMat: string,
  armMat: string,
) {
  b.phase(6);
  for (let i = 1; i <= drop; i++) {
    b.set(cx, yCeiling - i, cz, 'chain');
  }
  const yRing = yCeiling - drop - 1;
  b.set(cx, yRing, cz, armMat);
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    b.set(cx + dx, yRing, cz + dz, armMat);
    b.set(cx + dx, yRing + 1, cz + dz, lightMat, { role: 'light', half: 'bottom' });
  }
}

/**
 * Builds a colorful pitched cloth market stall with crates & barrels.
 */
function buildMarketStall(
  b: VoxelBuilder,
  x1: number,
  yFloor: number,
  z1: number,
  width: number,
  depth: number,
  clothA: string,
  clothB: string,
  postMat: string,
  facing: BlockFacing,
) {
  const x2 = x1 + width - 1;
  const z2 = z1 + depth - 1;
  b.phase(5);
  for (const [px, pz] of [
    [x1, z1],
    [x2, z1],
    [x1, z2],
    [x2, z2],
  ]) {
    b.set(px, yFloor + 1, pz, postMat, { role: 'fence' });
    b.set(px, yFloor + 2, pz, postMat, { role: 'fence' });
    b.set(px, yFloor + 3, pz, postMat, { role: 'fence' });
  }
  // Sloped striped awning canopy
  b.phase(4);
  for (let x = x1; x <= x2; x++) {
    for (let z = z1; z <= z2; z++) {
      const stripe = (facing === 'north' || facing === 'south' ? x - x1 : z - z1) % 2 === 0;
      const isBack =
        (facing === 'south' && z === z1) ||
        (facing === 'north' && z === z2) ||
        (facing === 'east' && x === x1) ||
        (facing === 'west' && x === x2);
      b.set(x, yFloor + (isBack ? 4 : 3), z, stripe ? clothA : clothB, { role: 'accent' });
    }
  }
  // Counter crates & goods in Phase 6
  b.phase(6);
  for (let x = x1 + 1; x <= x2 - 1; x++) {
    b.set(x, yFloor + 1, facing === 'south' ? z2 : z1, (x + z1) % 2 === 0 ? 'barrel' : 'chest', { facing });
  }
  b.set(Math.floor((x1 + x2) / 2), yFloor + 3, Math.floor((z1 + z2) / 2), 'lantern', {
    phase: 5,
    role: 'light',
    half: 'top',
  });
}

/**
 * Slender Mediterranean cypress / desert palm helper.
 */
function buildCypress(b: VoxelBuilder, x: number, yGround: number, z: number, height: number, leafMat: string) {
  b.phase(5);
  b.set(x, yGround + 1, z, 'spruce_log', { axis: 'y' });
  for (let i = 2; i <= height; i++) {
    b.set(x, yGround + i, z, leafMat);
    if (i >= 2 && i <= height - 2) {
      b.setIfEmpty(x + 1, yGround + i, z, leafMat);
      b.setIfEmpty(x - 1, yGround + i, z, leafMat);
      b.setIfEmpty(x, yGround + i, z + 1, leafMat);
      b.setIfEmpty(x, yGround + i, z - 1, leafMat);
    }
  }
  b.set(x, yGround + height + 1, z, leafMat);
}

function buildDesertPalm(b: VoxelBuilder, x: number, yGround: number, z: number, height: number, leanDir: 1 | -1) {
  b.phase(5);
  let cx = x;
  for (let i = 1; i <= height; i++) {
    if (i === Math.floor(height * 0.65)) cx += leanDir;
    b.set(cx, yGround + i, z, 'birch_log', { axis: 'y' });
  }
  const topY = yGround + height;
  b.set(cx, topY + 1, z, 'azalea_leaves');
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    b.set(cx + dx, topY + 1, z + dz, 'oak_leaves');
    b.set(cx + dx * 2, topY + 1, z + dz * 2, 'oak_leaves');
    b.set(cx + dx * 3, topY, z + dz * 3, 'oak_leaves');
  }
}

// ============================================================================
// ARCHETYPE 1: GOTHIC CATHEDRAL NAVE (Flying Buttresses, Rose Window & Spires)
// ============================================================================
function buildGothicCathedral(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'stone_bricks', stoneAlt: 'andesite', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'diorite', wall: 'stone_bricks', wallAlt: 'cracked_stone_bricks', pillar: 'stone_bricks',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'stone_bricks',
      floor: 'andesite', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'cyan_glass',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_red', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'cobblestone',
    },
    {
      stone: 'deepslate_bricks', stoneAlt: 'cobbled_deepslate', stoneStair: 'deepslate_stairs', stoneSlab: 'deepslate_slab',
      trim: 'basalt_pillar', wall: 'deepslate_bricks', wallAlt: 'tuff_bricks', pillar: 'basalt_pillar',
      roof: 'blackstone_bricks', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab', roofTrim: 'deepslate_tiles',
      floor: 'deepslate_bricks', accent: 'amethyst_block', glass: 'cyan_glass', glassAlt: 'tinted_glass',
      fence: 'iron_bars', light: 'soul_lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'grass_block', path: 'cobbled_deepslate',
    },
    {
      stone: 'cut_sandstone', stoneAlt: 'sandstone', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'quartz_pillar', wall: 'sandstone', wallAlt: 'cut_sandstone', pillar: 'quartz_pillar',
      roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'copper_warm',
      floor: 'sandstone', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'cyan_glass',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'sandstone',
    },
    {
      stone: 'blackstone_bricks', stoneAlt: 'obsidian', stoneStair: 'blackstone_stairs', stoneSlab: 'blackstone_slab',
      trim: 'nether_bricks', wall: 'blackstone_bricks', wallAlt: 'deepslate_bricks', pillar: 'basalt_pillar',
      roof: 'nether_bricks', roofStair: 'red_nether_stairs', roofSlab: 'blackstone_slab', roofTrim: 'crimson_planks',
      floor: 'blackstone_bricks', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'tinted_glass',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'spruce_leaves', ground: 'moss_block', path: 'blackstone_bricks',
    },
    {
      stone: 'tuff_bricks', stoneAlt: 'stone_bricks', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'snow_block', wall: 'stone_bricks', wallAlt: 'tuff_bricks', pillar: 'basalt_pillar',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'snow_block',
      floor: 'diorite', accent: 'copper_block', glass: 'cyan_glass', glassAlt: 'amber_glass',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'snow_block', path: 'cobblestone',
    },
    {
      stone: 'quartz_block', stoneAlt: 'diorite', stoneStair: 'quartz_stairs', stoneSlab: 'quartz_slab',
      trim: 'quartz_pillar', wall: 'quartz_block', wallAlt: 'white_concrete', pillar: 'quartz_pillar',
      roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'gold_block',
      floor: 'quartz_block', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'cyan_glass',
      fence: 'iron_bars', light: 'sea_lantern', carpet: 'carpet_gold', banner: 'banner_gold',
      foliage: 'azalea_leaves', ground: 'grass_block', path: 'diorite',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  const bays = [4, 5, 4, 3, 4, 5][v];
  const bayLen = 4;
  const naveHalfW = [5, 5, 6, 5, 5, 6][v];
  const aisleW = 3;
  const outerHalfW = naveHalfW + aisleW;
  const naveLen = bays * bayLen;
  const zFront = Math.floor(naveLen / 2) + 3;
  const zBack = zFront - naveLen;
  const naveH = [15, 17, 15, 16, 14, 16][v];
  const towerH = [24, 27, 23, 26, 22, 25][v];
  const spireH = [13, 14, 12, 14, 11, 13][v];
  const hasCrossingSpire = v % 2 === 1;

  // Phase 1: Foundation plinth, churchyard ground & buttress footing pads
  b.phase(1);
  b.groundPad(-outerHalfW - 5, zBack - 9, outerHalfW + 5, zFront + 7, 0, p.ground);
  b.fill(-outerHalfW - 1, 0, zBack - 1, outerHalfW + 1, 1, zFront + 2, p.stone, { role: 'foundation' });
  // Semicircular apse foundation at north end (zBack)
  for (let dx = -naveHalfW - 1; dx <= naveHalfW + 1; dx++) {
    for (let dz = -naveHalfW - 1; dz <= 0; dz++) {
      if (dx * dx + dz * dz <= (naveHalfW + 1) * (naveHalfW + 1)) {
        b.set(dx, 0, zBack + dz, p.stone, { role: 'foundation' });
        b.set(dx, 1, zBack + dz, p.stone, { role: 'foundation' });
      }
    }
  }
  // Buttress footing piers along east & west flanks
  for (let i = 0; i <= bays; i++) {
    const bz = zFront - 3 - i * bayLen;
    for (const side of [-1, 1]) {
      const bx = side * (outerHalfW + 3);
      b.fill(bx - 1, 0, bz - 1, bx + 1, 2, bz + 1, p.stone, { role: 'foundation' });
    }
  }

  // Phase 2: Checkered nave & apse marble/stone floor + raised altar chancel + front steps
  b.phase(2);
  for (let x = -outerHalfW + 1; x <= outerHalfW - 1; x++) {
    for (let z = zBack + 1; z <= zFront + 1; z++) {
      const checker = (Math.abs(x) + Math.abs(z)) % 2 === 0;
      b.set(x, 1, z, checker ? p.floor : p.stoneAlt, { role: 'floor' });
    }
  }
  for (let dx = -naveHalfW + 1; dx <= naveHalfW - 1; dx++) {
    for (let dz = -naveHalfW + 1; dz <= 1; dz++) {
      if (dx * dx + dz * dz <= (naveHalfW - 0.5) * (naveHalfW - 0.5)) {
        b.set(dx, 2, zBack + dz, p.trim, { role: 'floor' });
      }
    }
  }
  // Grand front entry stairs
  for (let x = -3; x <= 3; x++) {
    b.set(x, 1, zFront + 3, p.stoneStair, { facing: 'north', half: 'bottom', role: 'foundation' });
    b.set(x, 0, zFront + 4, p.path, { role: 'path' });
    b.set(x, 0, zFront + 5, p.path, { role: 'path' });
    b.set(x, 0, zFront + 6, p.path, { role: 'path' });
  }

  // Phase 3: Side aisles, clerestory nave walls, pointed lancets, apse & twin bell towers
  b.phase(3);
  const aisleH = 8;
  for (let z = zBack; z <= zFront; z++) {
    const isBayPier = (zFront - 3 - z) % bayLen === 0;
    for (const side of [-1, 1]) {
      const ox = side * outerHalfW;
      const nx = side * naveHalfW;
      // Outer aisle wall
      for (let y = 2; y <= aisleH; y++) {
        if (isBayPier || y === 2 || y === aisleH) {
          b.set(ox, y, z, p.wall, { role: 'wall', exteriorWall: true });
        } else if (y >= 4 && y <= aisleH - 2 && Math.abs(((zFront - 3 - z) % bayLen + bayLen) % bayLen - 2) <= 0.5) {
          b.set(ox, y, z, y % 2 === 0 ? p.glass : p.glassAlt, { role: 'glass', exteriorWall: true });
        } else {
          b.set(ox, y, z, rng.chance(0.2) ? p.wallAlt : p.wall, { role: 'wall', exteriorWall: true });
        }
      }
      // Tall interior arcade piers & upper clerestory walls
      for (let y = 2; y <= naveH; y++) {
        if (isBayPier) {
          b.set(nx, y, z, p.pillar, { axis: 'y', role: 'pillar' });
        } else if (y >= aisleH + 1) {
          const isClerestoryWindow = y >= aisleH + 2 && y <= naveH - 2 && Math.abs(((zFront - 3 - z) % bayLen + bayLen) % bayLen - 2) <= 0.5;
          b.set(nx, y, z, isClerestoryWindow ? (y % 2 === 0 ? p.glass : p.glassAlt) : p.wall, {
            role: isClerestoryWindow ? 'glass' : 'wall',
            exteriorWall: true,
          });
        } else if (y === aisleH) {
          // Pointed arcade arch lintel between piers
          b.set(nx, y, z, p.trim, { role: 'trim' });
        }
      }
    }
  }

  // Semicircular apse wall with tall stained-glass lancets
  for (let dx = -naveHalfW; dx <= naveHalfW; dx++) {
    for (let dz = -naveHalfW; dz <= 0; dz++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= naveHalfW + 0.4 && dist >= naveHalfW - 0.85) {
        const angleIdx = Math.round((Math.atan2(dz, dx) + Math.PI) * 3);
        const isLancet = angleIdx % 2 === 0;
        for (let y = 2; y <= naveH - 2; y++) {
          const win = isLancet && y >= 5 && y <= naveH - 5;
          b.set(dx, y, zBack + dz, win ? (y % 2 === 0 ? p.glass : p.glassAlt) : p.wall, {
            role: win ? 'glass' : 'wall',
            exteriorWall: true,
          });
        }
      }
    }
  }

  // West front facade wall (zFront) with recessed Gothic portal & circular rose window!
  for (let x = -naveHalfW; x <= naveHalfW; x++) {
    for (let y = 2; y <= naveH + 3; y++) {
      b.set(x, y, zFront, p.wall, { role: 'wall', exteriorWall: true });
    }
  }
  // Recessed deep pointed portal arch (zFront..zFront+2)
  for (let depth = 0; depth <= 2; depth++) {
    const portalW = 2 + depth;
    const portalH = 6 + depth;
    for (let x = -portalW; x <= portalW; x++) {
      for (let y = 2; y <= portalH; y++) {
        const archBound = portalH - Math.abs(x);
        if (Math.abs(x) === portalW || y === archBound || y === archBound + 1) {
          b.set(x, y, zFront + depth, depth === 2 ? p.trim : p.stone, { role: 'trim', exteriorWall: true });
        } else if (y < archBound) {
          b.del(x, y, zFront + depth);
        }
      }
    }
  }
  // Portal wooden doors
  b.set(-1, 2, zFront, 'wooden_door', { facing: 'south' });
  b.set(0, 2, zFront, 'wooden_door', { facing: 'south' });
  b.set(1, 2, zFront, 'wooden_door', { facing: 'south' });

  // Circular Rose Window centered above portal!
  const roseY = 12;
  const roseR = Math.min(4, naveHalfW - 1);
  buildRoseWindow(b, 0, roseY, zFront, roseR, p.trim, p.glass, p.glassAlt, p.accent);

  // Twin Bell Towers flanking the west facade
  const towerW = 4;
  for (const side of [-1, 1]) {
    const tx1 = side < 0 ? -outerHalfW : outerHalfW - towerW;
    const tx2 = tx1 + towerW;
    const tz1 = zFront - 3;
    const tz2 = zFront + 1;
    b.hollowBox(tx1, 2, tz1, tx2, towerH, tz2, p.wall, { role: 'wall', exteriorWall: true });
    b.pillars(tx1, 2, tz1, tx2, towerH, tz2, p.pillar, { role: 'pillar' });
    // Horizontal stone stringcourses & tall belfry louver openings
    for (const cy of [8, 15, towerH]) {
      b.hollowBox(tx1, cy, tz1, tx2, cy, tz2, p.trim, { role: 'trim', exteriorWall: true });
    }
    const tmx = Math.floor((tx1 + tx2) / 2);
    const tmz = Math.floor((tz1 + tz2) / 2);
    for (let y = towerH - 6; y <= towerH - 2; y++) {
      b.set(tmx, y, tz2, p.fence, { phase: 5, role: 'fence' });
      b.set(tmx, y, tz1, p.fence, { phase: 5, role: 'fence' });
      b.set(side < 0 ? tx1 : tx2, y, tmz, p.fence, { phase: 5, role: 'fence' });
    }
    // Belfry bell inside top of each tower
    b.set(tmx, towerH - 2, tmz, 'chain', { phase: 5 });
    b.set(tmx, towerH - 3, tmz, 'gold_block', { phase: 5, role: 'accent' });
    // Interior tower floors
    b.phase(2);
    b.fill(tx1 + 1, 8, tz1 + 1, tx2 - 1, 8, tz2 - 1, p.floor, { role: 'floor' });
    b.fill(tx1 + 1, 15, tz1 + 1, tx2 - 1, 15, tz2 - 1, p.floor, { role: 'floor' });
    b.phase(3);
  }

  // Phase 4: Vaulted nave roof, aisle lean-to roofs, flying buttresses & twin spires
  b.phase(4);
  // Steep vaulted nave roof
  for (let s = 0; s <= naveHalfW; s++) {
    const y = naveH + s;
    for (let z = zBack; z <= zFront; z++) {
      const isRib = (zFront - 3 - z) % bayLen === 0;
      const mat = isRib ? p.roofTrim : p.roofStair;
      b.set(-naveHalfW + s, y, z, mat, { role: isRib ? 'roofTrim' : 'roof', facing: 'east', half: 'bottom' });
      b.set(naveHalfW - s, y, z, mat, { role: isRib ? 'roofTrim' : 'roof', facing: 'west', half: 'bottom' });
      if (s === naveHalfW) {
        b.set(0, y + 1, z, p.roofSlab, { role: 'roofTrim', half: 'bottom' });
      }
    }
  }
  // Conical half-dome over semicircular apse
  for (let r = naveHalfW; r >= 0; r--) {
    const y = naveH - 1 + (naveHalfW - r);
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= 0; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= r + 0.45 && d >= Math.max(0, r - 1.1)) {
          b.set(dx, y, zBack + dz, p.roof, { role: 'roof' });
        }
      }
    }
  }
  // Side aisle lean-to roofs
  for (let i = 0; i < aisleW; i++) {
    for (let z = zBack; z <= zFront - 3; z++) {
      b.set(-outerHalfW + i, aisleH + 1 + Math.floor(i * 0.7), z, p.roofStair, { role: 'roof', facing: 'east' });
      b.set(outerHalfW - i, aisleH + 1 + Math.floor(i * 0.7), z, p.roofStair, { role: 'roof', facing: 'west' });
    }
  }

  // Signature Flying Buttresses & Stone Pinnacles along both flanks!
  for (let i = 0; i <= bays; i++) {
    const bz = zFront - 3 - i * bayLen;
    for (const side of [-1, 1]) {
      const pierX = side * (outerHalfW + 3);
      // Tall outer buttress pier with pinnacle needle
      for (let y = 3; y <= naveH - 1; y++) {
        b.set(pierX, y, bz, p.stone, { role: 'wall' });
      }
      b.set(pierX, naveH, bz, p.trim, { role: 'trim' });
      b.set(pierX, naveH + 1, bz, p.stoneSlab, { role: 'roofTrim', half: 'bottom' });
      b.set(pierX, naveH + 2, bz, p.fence, { role: 'fence', tip: 'Buttress pinnacle finial' });
      // Two stacked flying stone arch flyers bridging from outer pier to nave clerestory!
      for (let step = 1; step <= aisleW + 2; step++) {
        const fx = pierX - side * step;
        const lowerY = aisleH + 2 + Math.round((step / (aisleW + 2)) * 2);
        const upperY = naveH - 4 + Math.round((step / (aisleW + 2)) * 3);
        b.set(fx, lowerY, bz, p.stoneStair, {
          role: 'trim',
          facing: side > 0 ? 'west' : 'east',
          half: 'bottom',
          tip: 'Lower flying buttress arch rib',
        });
        b.set(fx, upperY, bz, p.stoneStair, {
          role: 'trim',
          facing: side > 0 ? 'west' : 'east',
          half: 'bottom',
          tip: 'Upper flying buttress arch rib',
        });
      }
    }
  }

  // Twin soaring Gothic bell spires!
  for (const side of [-1, 1]) {
    const tcx = side < 0 ? -outerHalfW + 2 : outerHalfW - 2;
    const tcz = zFront - 1;
    buildTaperedSpire(b, tcx, towerH + 1, tcz, 2, spireH, p.roof, p.roofTrim, p.fence);
    // Four corner tower pinnacles
    for (const [dx, dz] of [
      [-2, -2],
      [2, -2],
      [-2, 2],
      [2, 2],
    ]) {
      b.set(tcx + dx, towerH + 1, tcz + dz, p.trim, { role: 'trim' });
      b.set(tcx + dx, towerH + 2, tcz + dz, p.fence, { role: 'fence' });
    }
  }

  // Optional central crossing fleche needle spire
  if (hasCrossingSpire) {
    buildTaperedSpire(b, 0, naveH + naveHalfW + 1, zBack + 4, 1, 9, p.roofTrim, p.accent, p.fence);
  }

  // Phase 5: Exterior lanterns, banners, front statues/gardens & cypress trees
  b.phase(5);
  for (const side of [-1, 1]) {
    b.lanternPost(side * 4, 0, zFront + 5, 3);
    b.set(side * (naveHalfW - 1), 6, zFront + 1, p.banner, { facing: 'south' });
    buildCypress(b, side * (outerHalfW + 4), 0, zFront + 4, 6, p.foliage);
    buildCypress(b, side * (outerHalfW + 4), 0, zBack - 3, 7, p.foliage);
  }

  // Phase 6: Grand cathedral interior — aisle carpet, wooden pews, altar, chandeliers & organ
  b.phase(6);
  for (let z = zBack + 2; z <= zFront - 1; z++) {
    b.set(0, 2, z, p.carpet);
    if (z > zBack + 3 && z < zFront - 2 && z % 2 === 0) {
      for (let x = 2; x <= naveHalfW - 2; x++) {
        b.set(x, 2, z, 'chair', { facing: 'north' });
        b.set(-x, 2, z, 'chair', { facing: 'north' });
      }
    }
  }
  // Raised apse sanctuary altar & candle chandeliers
  b.fill(-2, 3, zBack - 1, 2, 3, zBack, p.trim);
  b.set(0, 4, zBack - 1, 'enchanting_table');
  b.set(-2, 4, zBack - 1, p.light, { role: 'light', half: 'bottom' });
  b.set(2, 4, zBack - 1, p.light, { role: 'light', half: 'bottom' });
  // Pipe organ / sacristy bookshelves in side aisles
  for (let z = zBack + 2; z <= zBack + 5; z++) {
    b.set(-outerHalfW + 1, 2, z, 'bookshelf');
    b.set(-outerHalfW + 1, 3, z, 'bookshelf');
    b.set(outerHalfW - 1, 2, z, 'chest', { facing: 'west' });
  }
  // Hanging nave chandeliers
  for (let i = 1; i < bays; i++) {
    buildChandelier(b, 0, naveH + 2, zFront - 3 - i * bayLen, 5, p.light, p.fence);
  }

  return b;
}

// ============================================================================
// ARCHETYPE 2: CLOCKTOWER PLAZA ROW (Contiguous Market Row + Arched Tunnel)
// ============================================================================
function buildClocktowerPlazaRow(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'stone_bricks', stoneAlt: 'cobblestone', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'white_concrete', wall: 'bricks', wallAlt: 'terracotta', pillar: 'dark_oak_log',
      roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'deepslate_tiles',
      floor: 'oak_planks', accent: 'gold_block', glass: 'glass_pane', glassAlt: 'amber_glass',
      fence: 'dark_oak_fence', light: 'lantern', carpet: 'carpet_red', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'cobblestone', path: 'stone_bricks',
    },
    {
      stone: 'cut_sandstone', stoneAlt: 'sandstone', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'diorite', wall: 'sandstone', wallAlt: 'white_terracotta', pillar: 'spruce_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'copper_block',
      floor: 'spruce_planks', accent: 'gold_block', glass: 'glass_pane', glassAlt: 'cyan_glass',
      fence: 'spruce_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_red',
      foliage: 'azalea_leaves', ground: 'cobblestone', path: 'sandstone',
    },
    {
      stone: 'stone_bricks', stoneAlt: 'cobbled_deepslate', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'dark_oak_planks', wall: 'diorite', wallAlt: 'white_terracotta', pillar: 'dark_oak_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'spruce_planks',
      floor: 'oak_planks', accent: 'gold_block', glass: 'glass_pane', glassAlt: 'amber_glass',
      fence: 'dark_oak_fence', light: 'lantern', carpet: 'carpet_emerald', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'cobblestone', path: 'gravel',
    },
    {
      stone: 'stone_bricks', stoneAlt: 'cracked_stone_bricks', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'sandstone', wall: 'bricks', wallAlt: 'red_terracotta', pillar: 'spruce_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'quartz_block',
      floor: 'oak_planks', accent: 'gold_block', glass: 'glass_pane', glassAlt: 'amber_glass',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'azalea_leaves', ground: 'cobblestone', path: 'stone_bricks',
    },
    {
      stone: 'cobbled_deepslate', stoneAlt: 'stone_bricks', stoneStair: 'deepslate_stairs', stoneSlab: 'deepslate_slab',
      trim: 'snow_block', wall: 'spruce_planks', wallAlt: 'stripped_spruce_log', pillar: 'spruce_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'snow_block',
      floor: 'spruce_planks', accent: 'copper_warm', glass: 'glass_pane', glassAlt: 'amber_glass',
      fence: 'spruce_fence', light: 'lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'snow_block', path: 'cobbled_deepslate',
    },
    {
      stone: 'quartz_block', stoneAlt: 'cut_sandstone', stoneStair: 'quartz_stairs', stoneSlab: 'quartz_slab',
      trim: 'white_concrete', wall: 'terracotta', wallAlt: 'white_terracotta', pillar: 'quartz_pillar',
      roof: 'bricks', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'copper_block',
      floor: 'birch_planks', accent: 'gold_block', glass: 'glass_pane', glassAlt: 'cyan_glass',
      fence: 'birch_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_red',
      foliage: 'azalea_leaves', ground: 'sandstone', path: 'quartz_block',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  const towerHalfW = v % 2 === 0 ? 4 : 3;
  const towerH = [25, 22, 24, 27, 23, 28][v];
  const spireH = [12, 9, 11, 12, 10, 11][v];
  const tunnelHalfW = towerHalfW - 1;
  const rowDepth = 9;
  const zBack = -5;
  const zFront = zBack + rowDepth - 1; // +3

  const leftWidths = v % 2 === 0 ? [7, 7] : [6, 8];
  const rightWidths = v % 3 === 0 ? [7, 7] : [8, 6];
  const totalHalfSpan = towerHalfW + leftWidths[0] + leftWidths[1];

  // Phase 1: Cobblestone market plaza pavement + building plinths
  b.phase(1);
  b.fill(-totalHalfSpan - 2, 0, zBack - 3, totalHalfSpan + 2, 0, zFront + 9, p.ground, { role: 'foundation' });
  // Decorative plaza paving grid & street tunnel road
  for (let x = -totalHalfSpan - 1; x <= totalHalfSpan + 1; x++) {
    for (let z = zFront + 1; z <= zFront + 8; z++) {
      if ((Math.abs(x) + Math.abs(z)) % 4 === 0) {
        b.set(x, 0, z, p.path, { role: 'path' });
      }
    }
  }
  b.fill(-tunnelHalfW, 0, zBack - 3, tunnelHalfW, 0, zFront + 8, p.path, { role: 'path' });

  // Central Clocktower (spanning -towerHalfW..+towerHalfW, zBack..zFront)
  b.phase(1);
  b.fill(-towerHalfW, 1, zBack, towerHalfW, 2, zFront, p.stone, { role: 'foundation' });
  // Carve vaulted arched street tunnel right through the clocktower base!
  for (let z = zBack; z <= zFront; z++) {
    for (let x = -tunnelHalfW; x <= tunnelHalfW; x++) {
      const archTop = 6 - Math.floor((x * x) / Math.max(1, tunnelHalfW));
      for (let y = 1; y <= archTop; y++) {
        b.del(x, y, z);
      }
    }
  }

  // Phase 2: Clocktower upper floors & ladder shaft
  b.phase(2);
  for (const fy of [7, 13, 19]) {
    b.fill(-towerHalfW + 1, fy, zBack + 1, towerHalfW - 1, fy, zFront - 1, p.floor, { role: 'floor' });
  }
  for (let y = 8; y < towerH - 2; y++) {
    b.set(-towerHalfW + 1, y, zBack + 1, 'ladder', { facing: 'south' });
  }

  // Phase 3: Clocktower masonry shaft, tunnel arch voussoirs & 4 illuminated clock faces!
  b.phase(3);
  for (let y = 3; y <= towerH; y++) {
    for (let x = -towerHalfW; x <= towerHalfW; x++) {
      for (let z = zBack; z <= zFront; z++) {
        const onEdge = x === -towerHalfW || x === towerHalfW || z === zBack || z === zFront;
        if (!onEdge) continue;
        // Keep street tunnel open at bottom
        if (y <= 6 && Math.abs(x) <= tunnelHalfW && (z === zBack || z === zFront)) {
          const archTop = 6 - Math.floor((x * x) / Math.max(1, tunnelHalfW));
          if (y < archTop) continue;
          if (y === archTop) {
            b.set(x, y, z, p.trim, { role: 'trim', exteriorWall: true });
            continue;
          }
        }
        const isCorner = Math.abs(x) === towerHalfW && (z === zBack || z === zFront);
        const isBand = y === 7 || y === 13 || y === 19 || y === towerH;
        b.set(x, y, z, isCorner ? p.pillar : isBand ? p.trim : rng.chance(0.2) ? p.stoneAlt : p.stone, {
          role: isCorner ? 'pillar' : isBand ? 'trim' : 'wall',
          exteriorWall: true,
        });
      }
    }
  }

  // 4-sided Illuminated Clock Faces near top of shaft (y = towerH - 4)
  const clockY = towerH - 4;
  const clockR = Math.min(2, towerHalfW - 1);
  const zMid = Math.floor((zBack + zFront) / 2);
  for (let dx = -clockR; dx <= clockR; dx++) {
    for (let dy = -clockR; dy <= clockR; dy++) {
      if (dx * dx + dy * dy <= clockR * clockR + 0.5) {
        const isHand = (dx === 0 && dy >= 0) || (dy === 0 && dx >= 0);
        const isRim = dx * dx + dy * dy >= clockR * clockR - 0.5;
        const faceMat = isHand ? 'deepslate_tiles' : isRim ? p.accent : 'white_concrete';
        // South & North dials
        b.set(dx, clockY + dy, zFront, faceMat, { role: isRim ? 'accent' : 'wallAlt', exteriorWall: true });
        b.set(dx, clockY + dy, zBack, faceMat, { role: isRim ? 'accent' : 'wallAlt', exteriorWall: true });
        // East & West dials
        b.set(towerHalfW, clockY + dy, zMid + dx, faceMat, { role: isRim ? 'accent' : 'wallAlt', exteriorWall: true });
        b.set(-towerHalfW, clockY + dy, zMid + dx, faceMat, { role: isRim ? 'accent' : 'wallAlt', exteriorWall: true });
      }
    }
  }
  // Glowing backlight behind clock faces
  b.set(0, clockY, zFront - 1, 'redstone_lamp', { phase: 6 });
  b.set(0, clockY, zBack + 1, 'redstone_lamp', { phase: 6 });

  // Phase 4: Clocktower Crown (spire vs copper dome vs belfry cupola)
  if (v % 3 === 1) {
    // Open belfry arches + copper dome
    b.phase(3);
    b.pillars(-towerHalfW + 1, towerH + 1, zBack + 1, towerHalfW - 1, towerH + 4, zFront - 1, p.pillar);
    b.phase(4);
    b.dome(0, towerH + 4, zMid, towerHalfW, p.roof, true, { role: 'roof' });
    b.set(0, towerH + 4 + towerHalfW + 1, zMid, p.accent, { role: 'accent' });
    b.set(0, towerH + 4 + towerHalfW + 2, zMid, p.fence, { role: 'fence' });
  } else {
    buildTaperedSpire(b, 0, towerH + 1, zMid, towerHalfW, spireH, p.roof, p.roofTrim, p.fence);
    // Corner bartizan spirelets
    for (const [cx, cz] of [
      [-towerHalfW, zBack],
      [towerHalfW, zBack],
      [-towerHalfW, zFront],
      [towerHalfW, zFront],
    ]) {
      b.set(cx, towerH + 1, cz, p.trim, { role: 'trim' });
      b.set(cx, towerH + 2, cz, p.fence, { role: 'fence' });
    }
  }

  // Helper to build contiguous flanking townhouses sharing party walls
  const houseWalls = [p.wall, p.wallAlt, 'white_terracotta', 'sandstone', 'bricks', 'diorite'];
  const buildWingHouse = (x1: number, x2: number, idx: number) => {
    const hFloors = 2 + ((idx + v) % 2);
    const roofY = 2 + hFloors * 4;
    const hzBack = zBack + (idx % 2);
    const hzFront = zFront - (idx % 2 === 0 ? 0 : 1);
    const wMat = houseWalls[(idx + v) % houseWalls.length];

    b.phase(1);
    b.fill(x1, 1, hzBack, x2, 2, hzFront, p.stone, { role: 'foundation' });
    b.clear(x1 + 1, 2, hzBack + 1, x2 - 1, 2, hzFront - 1);

    b.phase(2);
    for (let f = 0; f < hFloors; f++) {
      b.fill(x1 + 1, 1 + f * 4, hzBack + 1, x2 - 1, 1 + f * 4, hzFront - 1, p.floor, { role: 'floor' });
    }

    b.phase(3);
    b.texturedWallBox(x1, 3, hzBack, x2, roofY - 1, hzFront, wMat, [p.wallAlt], p.pillar, rng, { role: 'wall' });
    // Horizontal timber tie beams across facade
    for (let f = 1; f < hFloors; f++) {
      for (let x = x1; x <= x2; x++) {
        b.set(x, 1 + f * 4, hzFront, p.trim, { role: 'trim', exteriorWall: true });
      }
    }
    const midX = Math.floor((x1 + x2) / 2);
    b.doorway(midX, 2, hzFront, 'south', true, false);
    b.recessedWindow(x1 + 2, 6, hzFront, Math.max(2, x2 - x1 - 3), 2, 'x', 'south', {
      flowerBlock: idx % 2 === 0 ? 'flower_red' : 'flower_gold',
    });
    if (hFloors >= 3) {
      b.recessedWindow(x1 + 2, 10, hzFront, Math.max(2, x2 - x1 - 3), 1, 'x', 'south', { withPlanter: false });
    }

    b.phase(4);
    const roofMode = (idx + v) % 3;
    if (roofMode === 0) {
      b.steppedGableRoof(x1, roofY, hzBack, x2, hzFront, 'z', wMat, p.roofSlab, true);
    } else if (roofMode === 1) {
      b.gambrelRoof(x1, roofY, hzBack, x2, hzFront, 'z');
    } else {
      b.gabledRoof(x1, roofY, hzBack, x2, hzFront, 'z', 0, false);
    }

    b.chimney(x1 + 1, roofY, roofY + 3, hzBack + 1);
    b.furnishRoom(x1 + 1, 1, hzBack + 1, x2 - 1, hzFront - 1, rng, { bed: false });
    b.furnishRoom(x1 + 1, 5, hzBack + 1, x2 - 1, hzFront - 1, rng, { kitchen: false });
  };

  // Build Left & Right contiguous wings attached directly to clocktower walls
  let lx = -towerHalfW;
  for (let i = 0; i < leftWidths.length; i++) {
    const nx = lx - leftWidths[i];
    buildWingHouse(nx, lx, i);
    lx = nx;
  }
  let rx = towerHalfW;
  for (let i = 0; i < rightWidths.length; i++) {
    const nx = rx + rightWidths[i];
    buildWingHouse(rx, nx, i + 2);
    rx = nx;
  }

  // Phase 5: Plaza market stalls, lamp posts, banners & tunnel lanterns
  b.phase(5);
  buildMarketStall(b, -totalHalfSpan + 2, 0, zFront + 4, 5, 3, 'red_terracotta', 'white_concrete', p.fence, 'south');
  buildMarketStall(b, totalHalfSpan - 6, 0, zFront + 4, 5, 3, 'cyan_terracotta', 'white_concrete', p.fence, 'south');
  b.lanternPost(-tunnelHalfW - 2, 0, zFront + 4, 3);
  b.lanternPost(tunnelHalfW + 2, 0, zFront + 4, 3);
  b.set(0, 5, zFront, p.light, { role: 'light', half: 'top' });
  b.set(-towerHalfW + 1, 10, zFront + 1, p.banner, { facing: 'south' });
  b.set(towerHalfW - 1, 10, zFront + 1, p.banner, { facing: 'south' });

  // Phase 6: Working Redstone Clockwork Gear Mechanism inside clocktower!
  b.phase(6);
  b.set(0, 14, zMid, 'observer');
  b.set(1, 14, zMid, 'redstone_dust');
  b.set(-1, 14, zMid, 'repeater', { facing: 'east' });
  b.set(0, 14, zMid + 1, 'piston', { facing: 'north' });
  b.set(0, 20, zMid, 'gold_block');
  b.set(0, 21, zMid, 'chain');

  return b;
}

// ============================================================================
// ARCHETYPE 3: COASTAL LIGHTHOUSE KEEPER (Headland Tower + Bridge + Cottage)
// ============================================================================
function buildCoastalLighthouse(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'stone_bricks', stoneAlt: 'cobblestone', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'red_terracotta', wall: 'white_concrete', wallAlt: 'red_terracotta', pillar: 'spruce_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'bricks',
      floor: 'spruce_planks', accent: 'glowstone', glass: 'glass_block', glassAlt: 'glass_pane',
      fence: 'spruce_fence', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'spruce_leaves', ground: 'grass_block', path: 'cobblestone',
    },
    {
      stone: 'andesite', stoneAlt: 'stone_bricks', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'copper_block', wall: 'stone_bricks', wallAlt: 'diorite', pillar: 'dark_oak_log',
      roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'copper_warm',
      floor: 'oak_planks', accent: 'sea_lantern', glass: 'glass_block', glassAlt: 'glass_pane',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'gravel',
    },
    {
      stone: 'cobbled_deepslate', stoneAlt: 'deepslate_bricks', stoneStair: 'deepslate_stairs', stoneSlab: 'deepslate_slab',
      trim: 'deepslate_tiles', wall: 'white_concrete', wallAlt: 'gray_concrete', pillar: 'spruce_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'white_concrete',
      floor: 'spruce_planks', accent: 'glowstone', glass: 'glass_block', glassAlt: 'tinted_glass',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'snow_block', path: 'cobbled_deepslate',
    },
    {
      stone: 'cut_sandstone', stoneAlt: 'sandstone', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'bricks', wall: 'sandstone', wallAlt: 'terracotta', pillar: 'oak_log',
      roof: 'bricks', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'copper_block',
      floor: 'birch_planks', accent: 'glowstone', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_gold',
      foliage: 'azalea_leaves', ground: 'sand', path: 'sandstone',
    },
    {
      stone: 'blackstone_bricks', stoneAlt: 'basalt_pillar', stoneStair: 'blackstone_stairs', stoneSlab: 'blackstone_slab',
      trim: 'basalt_pillar', wall: 'deepslate_bricks', wallAlt: 'blackstone_bricks', pillar: 'basalt_pillar',
      roof: 'blackstone_bricks', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab', roofTrim: 'copper_block',
      floor: 'dark_oak_planks', accent: 'sea_lantern', glass: 'cyan_glass', glassAlt: 'tinted_glass',
      fence: 'iron_bars', light: 'soul_lantern', carpet: 'carpet_blue', banner: 'banner_red',
      foliage: 'spruce_leaves', ground: 'moss_block', path: 'blackstone_bricks',
    },
    {
      stone: 'quartz_block', stoneAlt: 'diorite', stoneStair: 'quartz_stairs', stoneSlab: 'quartz_slab',
      trim: 'cherry_planks', wall: 'quartz_block', wallAlt: 'cherry_planks', pillar: 'cherry_log',
      roof: 'cherry_planks', roofStair: 'cherry_stairs', roofSlab: 'cherry_slab', roofTrim: 'quartz_block',
      floor: 'cherry_planks', accent: 'glowstone', glass: 'glass_block', glassAlt: 'glass_pane',
      fence: 'cherry_fence', light: 'lantern', carpet: 'carpet_cream', banner: 'banner_gold',
      foliage: 'cherry_leaves', ground: 'grass_block', path: 'diorite',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  const lhX = -11;
  const lhZ = 0;
  const lhBaseR = v % 2 === 0 ? 4.5 : 5;
  const lhH = [24, 21, 26, 20, 25, 22][v];
  const rockY = 4;
  const cotX1 = 4;
  const cotX2 = 13;
  const cotZ1 = -4;
  const cotZ2 = 4;
  const stripeMode = v % 3; // 0: barber-pole spiral, 1: horizontal rings, 2: vertical ribs

  // Phase 1: Ocean basin, sculpted rocky lighthouse headland, keeper island & pier pilings
  b.phase(1);
  b.fill(-20, -1, -12, 20, -1, 12, 'stone');
  b.fill(-20, 0, -12, 20, 0, 12, 'water');
  // Lighthouse rocky sea-headland mound
  for (let y = 0; y <= rockY; y++) {
    const rad = 8.5 - y * 0.7;
    for (let dx = -9; dx <= 9; dx++) {
      for (let dz = -9; dz <= 9; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= rad + (rng.next() - 0.5) * 0.9) {
          b.set(lhX + dx, y, lhZ + dz, y === rockY && d < rad - 1 ? p.ground : rng.chance(0.35) ? p.stoneAlt : p.stone, {
            role: 'foundation',
          });
        }
      }
    }
  }
  // Keeper's cottage rocky island
  for (let y = 0; y <= rockY - 1; y++) {
    const pad = rockY - y;
    b.fill(cotX1 - pad, y, cotZ1 - pad, cotX2 + pad, y, cotZ2 + pad, y === rockY - 1 ? p.ground : p.stone, {
      role: 'foundation',
    });
  }
  b.fill(cotX1, rockY, cotZ1, cotX2, rockY, cotZ2, p.stone, { role: 'foundation' });

  // Wooden timber pier extending south from keeper island into harbor water
  const pierX1 = cotX1 + 2;
  const pierX2 = cotX2 - 2;
  for (let z = cotZ2 + 1; z <= 11; z++) {
    if (z % 3 === 0 || z === 11) {
      b.set(pierX1, 0, z, p.pillar, { axis: 'y' });
      b.set(pierX2, 0, z, p.pillar, { axis: 'y' });
      b.set(pierX1, 1, z, p.pillar, { axis: 'y' });
      b.set(pierX2, 1, z, p.pillar, { axis: 'y' });
    }
  }

  // Phase 2: Pier plank deck, lighthouse circular interior floors & cottage floor
  b.phase(2);
  b.fill(pierX1, 1, cotZ2 + 1, pierX2, 1, 11, p.floor, { role: 'floor' });
  b.set(pierX1 + 1, 2, cotZ2 + 1, p.stoneStair, { facing: 'north' });
  b.set(pierX1 + 2, 2, cotZ2 + 1, p.stoneStair, { facing: 'north' });
  b.set(pierX1 + 1, 3, cotZ2, p.stoneStair, { facing: 'north' });
  b.set(pierX1 + 2, 3, cotZ2, p.stoneStair, { facing: 'north' });
  // Cottage floor
  b.fill(cotX1 + 1, rockY, cotZ1 + 1, cotX2 - 1, rockY, cotZ2 - 1, p.floor, { role: 'floor' });
  // Lighthouse landings & interior spiral ladder core
  for (let y = rockY; y <= rockY + lhH; y += 5) {
    const r = Math.max(2, lhBaseR - ((y - rockY) / lhH) * 1.6);
    b.circleFloor(lhX, y, lhZ, r - 0.8, p.floor, { role: 'floor' });
  }
  for (let y = rockY + 1; y <= rockY + lhH + 1; y++) {
    b.set(lhX, y, lhZ - 1, 'ladder', { facing: 'south' });
  }

  // Phase 3: Tapered spiral-striped lighthouse tower & glass lantern drum
  b.phase(3);
  for (let dy = 1; dy <= lhH; dy++) {
    const y = rockY + dy;
    const r = lhBaseR - (dy / lhH) * 1.5;
    const rCeil = Math.ceil(r);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= r + 0.35 && d >= r - 0.95) {
          const ang = Math.atan2(dz, dx); // -PI..PI
          let isStripe = false;
          if (stripeMode === 0) {
            isStripe = Math.floor((dy * 0.5 + (ang / Math.PI) * 3 + 12) % 4) < 2;
          } else if (stripeMode === 1) {
            isStripe = Math.floor(dy / 4) % 2 === 1;
          } else {
            isStripe = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          }
          const isWin = dy % 6 === 3 && ((dx === 0 && dz > 0) || (dz === 0 && dx < 0));
          b.set(lhX + dx, y, lhZ + dz, isWin ? p.glassAlt : isStripe ? p.wallAlt : p.wall, {
            role: isWin ? 'glass' : isStripe ? 'wallAlt' : 'wall',
            exteriorWall: true,
          });
        }
      }
    }
  }
  // Doorway from lighthouse onto bridge
  b.doorway(lhX + Math.round(lhBaseR), rockY + 1, lhZ, 'east', true, false);

  // Cantilevered Lighthouse Gallery Deck & Glass Lantern Room!
  const galY = rockY + lhH + 1;
  const galR = 4;
  b.phase(2);
  b.circleFloor(lhX, galY, lhZ, galR, p.stone, { role: 'foundation' });
  b.phase(3);
  // Glass lantern cylinder (height 4)
  b.cylinder(lhX, galY + 1, lhZ, 2.6, 4, p.glass, true, { role: 'glass', exteriorWall: true });
  // Four corner lantern mullions
  for (const [dx, dz] of [
    [2, 2],
    [-2, 2],
    [2, -2],
    [-2, -2],
  ]) {
    for (let y = galY + 1; y <= galY + 4; y++) {
      b.set(lhX + dx, y, lhZ + dz, p.trim, { role: 'trim', exteriorWall: true });
    }
  }
  // Blazing Lighthouse Beacon Core inside glass room
  b.phase(6);
  b.fill(lhX - 1, galY + 2, lhZ - 1, lhX + 1, galY + 3, lhZ + 1, p.accent, { role: 'light' });

  // Phase 4: Domed lighthouse roof cupola + lightning rod finial
  b.phase(4);
  b.dome(lhX, galY + 5, lhZ, 3, p.roof, true, { role: 'roof' });
  b.set(lhX, galY + 9, lhZ, p.trim, { role: 'roofTrim' });
  b.set(lhX, galY + 10, lhZ, p.fence, { role: 'fence', tip: 'Lightning rod finial' });

  // Covered Arch Bridge linking Lighthouse Headland -> Keeper's Cottage!
  b.archBridge(lhX + Math.round(lhBaseR) + 1, cotX1 - 1, rockY, lhZ, 2, 3, {
    stoneMat: p.stone,
    deckMat: p.floor,
    wallMat: p.wall,
    covered: true,
    roofStyle: v % 2 === 0 ? 'gabled' : 'flat',
    withLanterns: true,
  });

  // Keeper's Cottage (Phases 3, 4, 5, 6)
  b.phase(3);
  b.texturedWallBox(cotX1, rockY + 1, cotZ1, cotX2, rockY + 5, cotZ2, p.wall, [p.wallAlt], p.pillar, rng, {
    role: 'wall',
  });
  // Door opening directly from covered bridge into cottage + south door to pier
  b.del(cotX1, rockY + 1, lhZ);
  b.del(cotX1, rockY + 2, lhZ);
  b.doorway(Math.floor((cotX1 + cotX2) / 2), rockY + 1, cotZ2, 'south', true, false);
  b.recessedWindow(cotX1 + 2, rockY + 2, cotZ1, 3, 2, 'x', 'north', { flowerBlock: 'flower_blue' });
  b.recessedWindow(cotX2, rockY + 2, cotZ1 + 2, 3, 2, 'z', 'east', { flowerBlock: 'flower_red' });

  b.phase(4);
  if (v % 2 === 0) {
    b.gabledRoof(cotX1, rockY + 6, cotZ1, cotX2, cotZ2, 'x', 1, false);
  } else {
    b.hipRoof(cotX1, rockY + 6, cotZ1, cotX2, cotZ2, 1);
  }
  b.chimney(cotX2 - 1, rockY + 5, rockY + 11, cotZ1 + 1);

  // Phase 5: Lighthouse gallery railings, pier bollards, coastal shrubs & moored skiff
  b.phase(5);
  for (let dx = -galR; dx <= galR; dx++) {
    for (let dz = -galR; dz <= galR; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d <= galR + 0.3 && d >= galR - 0.85) {
        b.set(lhX + dx, galY + 1, lhZ + dz, 'iron_bars', { role: 'fence' });
      }
    }
  }
  b.set(pierX1, 2, 11, p.fence);
  b.set(pierX1, 3, 11, p.light, { role: 'light', half: 'bottom' });
  b.set(pierX2, 2, 11, p.fence);
  b.set(pierX2, 3, 11, p.light, { role: 'light', half: 'bottom' });
  // Small docked wooden skiff floating next to pier
  b.fill(pierX2 + 2, 0, 7, pierX2 + 4, 0, 10, 'spruce_slab', { half: 'top' });
  b.set(pierX2 + 2, 1, 8, 'spruce_stairs', { facing: 'east' });
  b.set(pierX2 + 4, 1, 8, 'spruce_stairs', { facing: 'west' });
  b.set(pierX2 + 3, 1, 7, 'spruce_stairs', { facing: 'south' });
  b.set(pierX2 + 3, 1, 10, 'spruce_stairs', { facing: 'north' });
  b.bush(cotX2 + 1, rockY, cotZ1 + 1, p.foliage);
  b.bush(lhX - 6, rockY, lhZ + 2, p.foliage);

  // Phase 6: Furnished keeper's cottage & pier cargo crates
  b.furnishRoom(cotX1 + 1, rockY, cotZ1 + 1, cotX2 - 1, cotZ2 - 1, rng);
  b.phase(6);
  b.set(pierX1 + 1, 2, 9, 'barrel');
  b.set(pierX1 + 1, 2, 10, 'chest', { facing: 'east' });
  b.set(pierX1 + 1, 3, 9, 'barrel');

  return b;
}

// ============================================================================
// ARCHETYPE 4: MEDIEVAL HARBOR WHARF ROW (Warehouse + Cargo Crane + Tavern)
// ============================================================================
function buildMedievalHarborWharf(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'stone_bricks', stoneAlt: 'cobblestone', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'dark_oak_planks', wall: 'bricks', wallAlt: 'white_terracotta', pillar: 'dark_oak_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'dark_oak_planks',
      floor: 'spruce_planks', accent: 'hay_block', glass: 'glass_pane', glassAlt: 'amber_glass',
      fence: 'dark_oak_fence', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'oak_leaves', ground: 'cobblestone', path: 'spruce_planks',
    },
    {
      stone: 'stone_bricks', stoneAlt: 'mossy_cobblestone', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'white_concrete', wall: 'red_terracotta', wallAlt: 'spruce_planks', pillar: 'spruce_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'spruce_planks',
      floor: 'oak_planks', accent: 'hay_block', glass: 'glass_pane', glassAlt: 'glass_pane',
      fence: 'spruce_fence', light: 'lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'cobblestone', path: 'oak_planks',
    },
    {
      stone: 'cobblestone', stoneAlt: 'stone_bricks', stoneStair: 'cobble_stairs', stoneSlab: 'cobble_slab',
      trim: 'oak_planks', wall: 'diorite', wallAlt: 'oak_planks', pillar: 'oak_log',
      roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab', roofTrim: 'dark_oak_planks',
      floor: 'oak_planks', accent: 'hay_block', glass: 'glass_pane', glassAlt: 'amber_glass',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_emerald', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'cobblestone', path: 'oak_planks',
    },
    {
      stone: 'cut_sandstone', stoneAlt: 'sandstone', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'copper_block', wall: 'sandstone', wallAlt: 'terracotta', pillar: 'stripped_oak_log',
      roof: 'bricks', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'copper_block',
      floor: 'birch_planks', accent: 'hay_block', glass: 'glass_pane', glassAlt: 'cyan_glass',
      fence: 'birch_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_red',
      foliage: 'azalea_leaves', ground: 'sandstone', path: 'birch_planks',
    },
    {
      stone: 'tuff_bricks', stoneAlt: 'cobbled_deepslate', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'spruce_planks', wall: 'spruce_planks', wallAlt: 'mud_bricks', pillar: 'dark_oak_log',
      roof: 'dark_oak_planks', roofStair: 'dark_oak_stairs', roofSlab: 'dark_oak_slab', roofTrim: 'tuff_bricks',
      floor: 'dark_oak_planks', accent: 'hay_block', glass: 'glass_pane', glassAlt: 'amber_glass',
      fence: 'dark_oak_fence', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'oak_leaves', ground: 'gravel', path: 'dark_oak_planks',
    },
    {
      stone: 'cobbled_deepslate', stoneAlt: 'deepslate_bricks', stoneStair: 'deepslate_stairs', stoneSlab: 'deepslate_slab',
      trim: 'snow_block', wall: 'spruce_planks', wallAlt: 'diorite', pillar: 'spruce_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'snow_block',
      floor: 'spruce_planks', accent: 'hay_block', glass: 'glass_pane', glassAlt: 'cyan_glass',
      fence: 'spruce_fence', light: 'lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'snow_block', path: 'spruce_planks',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  const flip = v % 2 === 1;
  const xMin = -17;
  const xMax = 17;
  const zBack = -9;
  const zQuay = 2;
  const zWaterEnd = 11;
  const jettyY = 2;

  // Phase 1: Harbor water basin, stone quay wall & heavy log jetty pilings
  b.phase(1);
  b.fill(xMin - 1, -1, zBack - 1, xMax + 1, -1, zWaterEnd, 'stone');
  b.fill(xMin - 1, 0, zQuay, xMax + 1, 0, zWaterEnd, 'water');
  b.fill(xMin - 1, 0, zBack - 1, xMax + 1, 1, zQuay, p.stone, { role: 'foundation' });
  // Timber jetty pilings standing in water along zQuay+1..zQuay+5
  for (let x = xMin; x <= xMax; x += 3) {
    for (const pz of [zQuay + 2, zQuay + 5]) {
      b.set(x, 0, pz, p.pillar, { axis: 'y' });
      b.set(x, 1, pz, p.pillar, { axis: 'y' });
      b.set(x, 2, pz, p.pillar, { axis: 'y' });
    }
  }
  // L-shaped projecting pier finger
  const fingerX1 = flip ? -14 : 9;
  const fingerX2 = fingerX1 + 5;
  for (let z = zQuay + 6; z <= zWaterEnd - 1; z += 2) {
    b.set(fingerX1, 0, z, p.pillar, { axis: 'y' });
    b.set(fingerX1, 1, z, p.pillar, { axis: 'y' });
    b.set(fingerX2, 0, z, p.pillar, { axis: 'y' });
    b.set(fingerX2, 1, z, p.pillar, { axis: 'y' });
  }

  // Phase 2: Wooden wharf boardwalk & projecting pier finger
  b.phase(2);
  b.fill(xMin, jettyY, zQuay, xMax, jettyY, zQuay + 5, p.path, { role: 'floor' });
  b.fill(fingerX1, jettyY, zQuay + 5, fingerX2, jettyY, zWaterEnd - 1, p.path, { role: 'floor' });

  // Layout of the 3 contiguous waterfront buildings (shared party walls!)
  const w1 = flip ? [-16, -5] : [-16, -4]; // Warehouse
  const w2 = flip ? [-5, 4] : [-4, 5];     // Crane Hoist Tower / Customs
  const w3 = flip ? [4, 16] : [5, 16];     // Harbor Tavern

  // --- BUILDING 1: 3-STORY WATERFRONT WAREHOUSE ---
  const whH = 12 + (v % 2) * 2;
  b.phase(1);
  b.fill(w1[0], 1, zBack, w1[1], 2, zQuay, p.stone, { role: 'foundation' });
  b.phase(2);
  b.fill(w1[0] + 1, 2, zBack + 1, w1[1] - 1, 2, zQuay - 1, p.floor, { role: 'floor' });
  b.fill(w1[0] + 1, 6, zBack + 1, w1[1] - 1, 6, zQuay - 1, p.floor, { role: 'floor' });
  b.fill(w1[0] + 1, 10, zBack + 1, w1[1] - 1, 10, zQuay - 1, p.floor, { role: 'floor' });
  b.phase(3);
  b.texturedWallBox(w1[0], 3, zBack, w1[1], whH, zQuay, p.wall, [p.wallAlt], p.pillar, rng, { role: 'wall' });
  const whMidX = Math.floor((w1[0] + w1[1]) / 2);
  // Wide double cargo loading doors on ground & 2nd floor
  b.clear(whMidX - 1, 3, zQuay, whMidX + 1, 5, zQuay);
  b.clear(whMidX - 1, 7, zQuay, whMidX + 1, 9, zQuay);
  b.recessedWindow(w1[0] + 2, 7, zQuay, 2, 2, 'x', 'south', { withPlanter: false });
  b.phase(4);
  if (v % 3 === 0) {
    b.gambrelRoof(w1[0], whH + 1, zBack, w1[1], zQuay, 'z');
  } else {
    b.steppedGableRoof(w1[0], whH + 1, zBack, w1[1], zQuay, 'z', p.wall, p.roofSlab, true);
  }

  // --- BUILDING 2: CENTRAL CARGO CRANE HOIST TOWER ---
  const crH = 11 + (v % 3);
  b.phase(1);
  b.fill(w2[0], 1, zBack + 1, w2[1], 2, zQuay, p.stone, { role: 'foundation' });
  b.phase(2);
  b.fill(w2[0] + 1, 2, zBack + 2, w2[1] - 1, 2, zQuay - 1, p.floor, { role: 'floor' });
  b.fill(w2[0] + 1, 7, zBack + 2, w2[1] - 1, 7, zQuay - 1, p.floor, { role: 'floor' });
  b.phase(3);
  b.texturedWallBox(w2[0], 3, zBack + 1, w2[1], crH, zQuay, p.stone, [p.stoneAlt], p.pillar, rng, { role: 'wall' });
  const crMidX = Math.floor((w2[0] + w2[1]) / 2);
  b.doorway(crMidX, 3, zQuay, 'south', true, false);
  b.phase(4);
  b.gabledRoof(w2[0], crH + 1, zBack + 1, w2[1], zQuay, 'x', 0, false);

  // Iconic Projecting Timber Cargo Crane Hoist Jib overhanging the water!
  const jibLen = 7 + (v % 3);
  b.phase(4);
  for (let i = 0; i <= jibLen; i++) {
    const jy = crH + 1 + Math.floor(i * 0.65);
    const jz = zQuay + i;
    b.set(crMidX, jy, jz, p.pillar, { axis: 'z', role: 'pillar', tip: 'Angled cargo crane jib boom' });
    if (i > 1 && i < jibLen) {
      b.set(crMidX, jy - 1, jz, p.fence, { role: 'fence' });
    }
  }
  // Diagonal timber brace supporting jib
  for (let i = 1; i <= 4; i++) {
    b.set(crMidX, crH - 3 + i, zQuay + i, p.trim, { role: 'trim' });
  }
  // Suspended Chain & Hanging Cargo Crate over harbor!
  const hookZ = zQuay + jibLen;
  const hookTopY = crH + 1 + Math.floor(jibLen * 0.65) - 1;
  b.phase(5);
  for (let y = hookTopY; y >= jettyY + 5; y--) {
    b.set(crMidX, y, hookZ, 'chain', { tip: 'Crane hoist cable' });
  }
  b.fill(crMidX - 1, jettyY + 3, hookZ - 1, crMidX + 1, jettyY + 4, hookZ + 1, 'barrel', {
    tip: 'Suspended harbor freight pallet',
  });

  // --- BUILDING 3: CONTIGUOUS HARBOR TAVERN & JETTY BALCONY ---
  const tavH = 10 + (v % 2) * 2;
  b.phase(1);
  b.fill(w3[0], 1, zBack, w3[1], 2, zQuay, p.stone, { role: 'foundation' });
  b.phase(2);
  b.fill(w3[0] + 1, 2, zBack + 1, w3[1] - 1, 2, zQuay - 1, p.floor, { role: 'floor' });
  b.fill(w3[0] + 1, 6, zBack + 1, w3[1] - 1, 6, zQuay + 2, p.floor, { role: 'floor' }); // Projecting tavern balcony!
  b.phase(3);
  b.texturedWallBox(w3[0], 3, zBack, w3[1], tavH, zQuay, p.wallAlt, [p.wall], p.pillar, rng, { role: 'wall' });
  const tavMidX = Math.floor((w3[0] + w3[1]) / 2);
  b.doorway(tavMidX, 3, zQuay, 'south', true, false);
  b.recessedWindow(w3[0] + 2, 7, zQuay, 3, 2, 'x', 'south', { flowerBlock: 'flower_gold' });
  b.recessedWindow(w3[1] - 4, 7, zQuay, 3, 2, 'x', 'south', { flowerBlock: 'flower_red' });
  b.phase(4);
  b.gabledRoof(w3[0], tavH + 1, zBack, w3[1], zQuay, 'x', 1, v % 2 === 0);
  b.chimney(w3[1] - 1, tavH, tavH + 5, zBack + 2);

  // Phase 5: Wharf mooring bollards, crates, balcony railings, tavern sign banner & lanterns
  b.phase(5);
  for (let x = w3[0] + 1; x <= w3[1] - 1; x++) {
    b.set(x, 7, zQuay + 2, p.fence, { role: 'fence' });
  }
  b.set(w3[0] + 1, 3, zQuay + 2, p.pillar, { axis: 'y' });
  b.set(w3[0] + 1, 4, zQuay + 2, p.pillar, { axis: 'y' });
  b.set(w3[0] + 1, 5, zQuay + 2, p.pillar, { axis: 'y' });
  b.set(w3[1] - 1, 3, zQuay + 2, p.pillar, { axis: 'y' });
  b.set(w3[1] - 1, 4, zQuay + 2, p.pillar, { axis: 'y' });
  b.set(w3[1] - 1, 5, zQuay + 2, p.pillar, { axis: 'y' });
  b.set(tavMidX, 5, zQuay + 2, p.banner, { facing: 'south' });
  // Dockside bollards & pier lanterns
  for (let x = xMin + 1; x <= xMax - 1; x += 6) {
    b.set(x, jettyY + 1, zQuay + 5, p.pillar, { axis: 'y' });
    b.set(x, jettyY + 2, zQuay + 5, p.light, { role: 'light', half: 'bottom' });
  }
  b.lanternPost(fingerX1, jettyY, zWaterEnd - 1, 3);
  b.lanternPost(fingerX2, jettyY, zWaterEnd - 1, 3);
  // Dockside cargo stacks
  b.fill(w1[0] + 1, jettyY + 1, zQuay + 2, w1[0] + 3, jettyY + 2, zQuay + 3, 'hay_block');

  // Phase 6: Warehouse barrel racks & scaffolding + Tavern dining hall & upper inn
  b.phase(6);
  for (let x = w1[0] + 2; x <= w1[1] - 2; x += 2) {
    b.set(x, 3, zBack + 2, 'barrel');
    b.set(x, 4, zBack + 2, 'barrel');
    b.set(x, 3, zBack + 4, 'chest', { facing: 'south' });
  }
  b.set(w1[0] + 2, 3, zBack + 6, 'scaffolding');
  b.set(w1[0] + 2, 4, zBack + 6, 'scaffolding');
  b.furnishRoom(w3[0] + 1, 2, zBack + 1, w3[1] - 1, zQuay - 1, rng, { bed: false, table: true });
  b.furnishRoom(w3[0] + 1, 6, zBack + 1, w3[1] - 1, zQuay - 1, rng, { kitchen: false, bed: true });

  return b;
}

// ============================================================================
// ARCHETYPE 5: GALLEON WARSHIP DOCKED (Curved 3D Hull + 3 Billowing Sails)
// ============================================================================
function buildGalleonWarship(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const hullConfigs = [
    { hull: 'dark_oak_planks', keel: 'dark_oak_log', deck: 'spruce_planks', trim: 'gold_block', sailA: 'white_concrete', sailB: 'red_terracotta', light: 'lantern', mast: 'spruce_log', banner: 'banner_red' },
    { hull: 'spruce_planks', keel: 'dark_oak_log', deck: 'oak_planks', trim: 'gold_block', sailA: 'quartz_block', sailB: 'white_terracotta', light: 'lantern', mast: 'oak_log', banner: 'banner_gold' },
    { hull: 'oak_planks', keel: 'spruce_log', deck: 'birch_planks', trim: 'stripped_oak_log', sailA: 'white_concrete', sailB: 'bone_block', light: 'lantern', mast: 'oak_log', banner: 'banner_gold' },
    { hull: 'spruce_planks', keel: 'dark_oak_log', deck: 'birch_planks', trim: 'copper_block', sailA: 'white_concrete', sailB: 'cyan_terracotta', light: 'sea_lantern', mast: 'spruce_log', banner: 'banner_gold' },
    { hull: 'blackstone_bricks', keel: 'basalt_pillar', deck: 'dark_oak_planks', trim: 'obsidian', sailA: 'light_gray_concrete', sailB: 'gray_concrete', light: 'soul_lantern', mast: 'dark_oak_log', banner: 'banner_red' },
    { hull: 'mangrove_planks', keel: 'crimson_stem', deck: 'bamboo_planks', trim: 'gold_block', sailA: 'red_terracotta', sailB: 'gold_block', light: 'lantern', mast: 'crimson_stem', banner: 'banner_red' },
  ];
  const c = hullConfigs[v % hullConfigs.length];
  const b = new VoxelBuilder({
    foundation: 'stone_bricks',
    wall: c.hull,
    wallAlt: c.trim,
    pillar: c.mast,
    floor: c.deck,
    roof: c.sailA,
    roofTrim: c.trim,
    accent: c.sailB,
    fence: 'spruce_fence',
    light: c.light,
    glass: 'amber_glass',
    carpet: 'carpet_red',
    ground: 'water',
  });

  const halfLen = [15, 16, 14, 15, 16, 15][v];
  const maxHalfBeam = [5, 5, 6, 5, 5, 5][v];
  const hullH = 6;
  const dockSide = v % 2 === 0 ? 1 : -1;
  const dockZ = dockSide * (maxHalfBeam + 4);

  // Phase 1: Ocean water surface, deep keel & adjacent stone mooring pier
  b.phase(1);
  b.fill(-halfLen - 7, -1, -maxHalfBeam - 6, halfLen + 8, -1, maxHalfBeam + 6, 'sand');
  b.fill(-halfLen - 7, 0, -maxHalfBeam - 6, halfLen + 8, 0, maxHalfBeam + 6, 'water');
  // Stone/Timber Mooring Pier running alongside the galleon
  b.fill(-halfLen + 2, 0, dockZ - 2, halfLen - 2, 2, dockZ + 2, 'stone_bricks', { role: 'foundation' });
  for (let x = -halfLen + 3; x <= halfLen - 3; x += 5) {
    b.set(x, 3, dockZ - dockSide * 2, c.mast, { axis: 'y', phase: 5 });
    b.set(x, 4, dockZ - dockSide * 2, c.light, { phase: 5, role: 'light', half: 'bottom' });
  }
  // Boarding gangplank connecting pier to midship deck
  for (let z = Math.min(dockZ - dockSide * 2, dockSide * maxHalfBeam); z <= Math.max(dockZ - dockSide * 2, dockSide * maxHalfBeam); z++) {
    b.set(0, 3, z, c.deck, { phase: 2, role: 'floor' });
    b.set(1, 3, z, c.deck, { phase: 2, role: 'floor' });
  }

  // Sculpted 3D Curved Hull! (x = -halfLen is Stern Castle, x = +halfLen is Sharp Prow)
  const hullBeamAt = (x: number, y: number): number => {
    const u = x / halfLen; // -1 (stern) .. +1 (bow)
    let lenProfile: number;
    if (u > 0.35) {
      // Sweeping tapered sharp bow
      const t = (u - 0.35) / 0.65;
      lenProfile = Math.cos(t * Math.PI * 0.5);
    } else if (u < -0.55) {
      // Slightly squared high ornate transom stern
      const t = (-0.55 - u) / 0.45;
      lenProfile = 1 - 0.32 * t * t;
    } else {
      lenProfile = 1;
    }
    const verticalFlare = y <= 1 ? 0.55 + y * 0.2 : Math.min(1.08, 0.8 + (y - 1) * 0.08);
    return Math.max(0, Math.round(maxHalfBeam * lenProfile * verticalFlare));
  };

  // Phase 1: Submerged Keel & Lower Hull
  b.phase(1);
  for (let x = -halfLen + 1; x <= halfLen; x++) {
    b.set(x, 0, 0, c.keel, { axis: 'x', role: 'foundation' });
    const w0 = hullBeamAt(x, 0);
    for (let z = -w0; z <= w0; z++) {
      b.set(x, 0, z, c.hull, { role: 'foundation' });
    }
  }

  // Phase 2: Curved Lower Gun Deck, Main Weather Deck & Raised Quarterdeck / Forecastle
  b.phase(2);
  for (let x = -halfLen; x <= halfLen; x++) {
    const sheer = x < -halfLen + 7 ? 3 : x > halfLen - 5 ? 2 : 0;
    const gunW = hullBeamAt(x, 2);
    const mainW = hullBeamAt(x, 4);
    for (let z = -gunW + 1; z <= gunW - 1; z++) {
      b.set(x, 2, z, c.deck, { role: 'floor' });
    }
    for (let z = -mainW + 1; z <= mainW - 1; z++) {
      b.set(x, 5 + (sheer > 0 ? Math.min(2, sheer) : 0), z, c.deck, { role: 'floor' });
    }
  }

  // Phase 3: Outer Curved Hull Planking, Gunports & Ornate Stern Castle Cabin
  b.phase(3);
  for (let x = -halfLen; x <= halfLen; x++) {
    const isStern = x <= -halfLen + 7;
    const isBow = x >= halfLen - 4;
    const topY = isStern ? hullH + 4 : isBow ? hullH + 2 : hullH;
    for (let y = 1; y <= topY; y++) {
      const bw = hullBeamAt(x, Math.min(y, hullH));
      if (bw === 0 && x === halfLen) {
        b.set(x, y, 0, c.keel, { role: 'pillar', exteriorWall: true });
        continue;
      }
      for (let z = -bw; z <= bw; z++) {
        const isSide = Math.abs(z) === bw;
        const isEnd = x === -halfLen || x === halfLen;
        if (!isSide && !isEnd) continue;
        // Broadside cannon gunports along y === 3
        if (isSide && y === 3 && Math.abs(x) < halfLen - 4 && x % 4 === 0) {
          b.set(x, y, z, 'trapdoor', { half: 'top', tip: 'Broadside cannon gunport' });
          continue;
        }
        // Ornate glazed stern gallery windows!
        if (x === -halfLen && y >= 7 && y <= 9 && Math.abs(z) <= bw - 1) {
          b.set(x, y, z, Math.abs(z) % 2 === 1 ? c.trim : 'amber_glass', {
            role: Math.abs(z) % 2 === 1 ? 'trim' : 'glass',
            exteriorWall: true,
          });
          continue;
        }
        const isStripe = y === 5 || y === topY;
        b.set(x, y, z, isStripe ? c.trim : c.hull, {
          role: isStripe ? 'trim' : 'wall',
          exteriorWall: true,
        });
      }
    }
  }
  // Stern cabin roof deck & captain's rear doors
  const sternRoofY = hullH + 4;
  for (let x = -halfLen; x <= -halfLen + 7; x++) {
    const bw = hullBeamAt(x, hullH);
    b.fill(x, sternRoofY, -bw + 1, x, sternRoofY, bw - 1, c.deck, { phase: 2, role: 'floor' });
  }
  // Front wall of stern cabin facing forward (+X)
  const sternFrontX = -halfLen + 7;
  const sfw = hullBeamAt(sternFrontX, hullH);
  for (let y = 6; y <= sternRoofY - 1; y++) {
    for (let z = -sfw + 1; z <= sfw - 1; z++) {
      const isWin = y === 7 && Math.abs(z) === 2;
      b.set(sternFrontX, y, z, isWin ? 'amber_glass' : c.hull, { role: isWin ? 'glass' : 'wall' });
    }
  }
  b.set(sternFrontX, 6, 0, 'wooden_door', { facing: 'east' });
  b.del(sternFrontX, 7, 0);

  // Phase 4: Bowsprit, 3 Tall Masts, Crow's Nest & 3 Billowing Curved 3D Sails!
  b.phase(4);
  // Sweeping projecting bowsprit beam at +X prow
  for (let i = 1; i <= 7; i++) {
    b.set(halfLen + i, hullH + 1 + Math.floor(i * 0.65), 0, c.mast, { axis: 'x', role: 'pillar' });
  }
  // Jib triangular bow sail hanging from bowsprit
  for (let i = 2; i <= 6; i++) {
    const maxY = hullH + 2 + Math.floor(i * 0.65) + (6 - i);
    for (let y = hullH + 2 + Math.floor(i * 0.65); y <= maxY; y++) {
      b.set(halfLen + i, y, 0, i % 2 === 0 ? c.sailA : c.sailB, { role: 'roof' });
    }
  }

  const masts = [
    { mx: halfLen - 6, topY: 28 + (v % 3), sailW: 5, yardYs: [13, 21] },
    { mx: 0, topY: 34 + (v % 4), sailW: 6, yardYs: [14, 24] },
    { mx: -halfLen + 5, topY: 25 + (v % 3), sailW: 4, yardYs: [15] },
  ];

  for (let mIdx = 0; mIdx < masts.length; mIdx++) {
    const m = masts[mIdx];
    const deckStart = mIdx === 2 ? sternRoofY : 5;
    for (let y = deckStart; y <= m.topY; y++) {
      b.set(m.mx, y, 0, c.mast, { axis: 'y', role: 'pillar' });
    }
    // Crow's nest lookout basket near top of main & fore masts
    if (mIdx <= 1) {
      const cnY = m.topY - 5;
      b.fill(m.mx - 1, cnY, -1, m.mx + 1, cnY, 1, c.deck, { role: 'floor' });
      for (const [dx, dz] of [
        [-1, -1], [0, -1], [1, -1],
        [-1, 1], [0, 1], [1, 1],
        [-1, 0], [1, 0],
      ]) {
        b.set(m.mx + dx, cnY + 1, dz, 'spruce_fence', { role: 'fence' });
      }
    }
    // Yardarms + Billowing 3D Curved Sails bulging in +X wind direction!
    for (let yIdx = 0; yIdx < m.yardYs.length; yIdx++) {
      const yTop = m.yardYs[yIdx] + 6;
      const yBot = m.yardYs[yIdx];
      const sw = Math.max(3, m.sailW - yIdx);
      for (let z = -sw; z <= sw; z++) {
        b.set(m.mx + 1, yTop, z, c.mast, { axis: 'z', role: 'pillar' });
        b.set(m.mx + 1, yBot, z, c.mast, { axis: 'z', role: 'pillar' });
      }
      for (let y = yBot + 1; y < yTop; y++) {
        const vFrac = (y - yBot) / (yTop - yBot); // 0..1
        const windBulge = Math.sin(vFrac * Math.PI) * 2.2;
        for (let z = -sw; z <= sw; z++) {
          const zCurve = Math.cos((z / (sw + 0.5)) * Math.PI * 0.5);
          const sx = m.mx + 1 + Math.round(windBulge * zCurve);
          const isStripe = v % 2 === 0 ? Math.abs(z) % 2 === 0 : (y - yBot) % 2 === 0;
          b.set(sx, y, z, isStripe ? c.sailA : c.sailB, {
            role: isStripe ? 'roof' : 'accent',
            tip: 'Billowing curved galleon sailcloth',
          });
        }
      }
    }
    // Masthead pennant flag streaming backward (-X)
    b.phase(5);
    for (let fx = 0; fx < 4; fx++) {
      b.set(m.mx - fx, m.topY, 0, c.sailB, { role: 'accent' });
    }
    b.phase(4);
  }

  // Phase 5: Ornate stern brass lanterns, rigging shrouds, cannons & anchor chain
  b.phase(5);
  for (const sz of [-2, 0, 2]) {
    b.set(-halfLen - 1, sternRoofY + 1, sz, c.trim);
    b.set(-halfLen - 1, sternRoofY + 2, sz, c.light, { role: 'light', half: 'bottom' });
  }
  b.set(-halfLen - 1, sternRoofY, 0, c.banner, { facing: 'west' });
  // Mast shroud rigging chains down to rails
  for (const m of masts) {
    for (const side of [-1, 1]) {
      const railZ = side * Math.max(3, hullBeamAt(m.mx, hullH));
      for (let step = 0; step <= 6; step++) {
        const rz = Math.round(railZ * (1 - step / 6));
        b.set(m.mx, hullH + 1 + step * 2, rz, 'chain');
      }
    }
  }
  // Anchor chain dropping at bow
  for (let y = 1; y <= hullH; y++) {
    b.set(halfLen - 2, y, maxHalfBeam - 1, 'chain');
  }
  // Broadside anvil cannons on main deck
  for (let x = -5; x <= 6; x += 4) {
    b.set(x, 3, maxHalfBeam - 2, 'anvil');
    b.set(x, 3, -maxHalfBeam + 2, 'anvil');
  }

  // Phase 6: Ornate Captain's Stern Cabin, Ship Helm & Lower Cargo Hold
  b.phase(6);
  b.furnishRoom(-halfLen + 2, 6, -3, -halfLen + 6, 3, rng, { kitchen: false });
  // Ship steering wheel & compass lantern on quarterdeck
  b.set(-halfLen + 6, sternRoofY + 1, 0, 'spruce_fence');
  b.set(-halfLen + 5, sternRoofY + 1, 0, 'table');
  // Cargo barrels & chests in lower hold
  for (let x = -4; x <= 5; x += 3) {
    b.set(x, 3, 0, 'barrel');
    b.set(x + 1, 3, 0, 'chest', { facing: 'south' });
  }
  b.set(2, 3, 1, 'furnace', { facing: 'north' });

  return b;
}

// ============================================================================
// ARCHETYPE 6: ARCANE ACADEMY BRIDGE TOWERS (3 Interlocking Spires + Sky-Arches)
// ============================================================================
function buildArcaneAcademy(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'deepslate_bricks', stoneAlt: 'cobbled_deepslate', stoneStair: 'deepslate_stairs', stoneSlab: 'deepslate_slab',
      trim: 'amethyst_block', wall: 'deepslate_bricks', wallAlt: 'tuff_bricks', pillar: 'basalt_pillar',
      roof: 'warped_planks', roofStair: 'warped_stairs', roofSlab: 'deepslate_slab', roofTrim: 'amethyst_block',
      floor: 'spruce_planks', accent: 'amethyst_block', glass: 'cyan_glass', glassAlt: 'tinted_glass',
      fence: 'iron_bars', light: 'soul_lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'azalea_leaves', ground: 'grass_block', path: 'deepslate_bricks',
    },
    {
      stone: 'stone_bricks', stoneAlt: 'mossy_cobblestone', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'copper_warm', wall: 'stone_bricks', wallAlt: 'diorite', pillar: 'dark_oak_log',
      roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'copper_warm',
      floor: 'oak_planks', accent: 'sea_lantern', glass: 'cyan_glass', glassAlt: 'glass_pane',
      fence: 'dark_oak_fence', light: 'lantern', carpet: 'carpet_emerald', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'stone_bricks',
    },
    {
      stone: 'quartz_block', stoneAlt: 'diorite', stoneStair: 'quartz_stairs', stoneSlab: 'quartz_slab',
      trim: 'cyan_glass', wall: 'quartz_block', wallAlt: 'white_concrete', pillar: 'quartz_pillar',
      roof: 'prismarine_bricks', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'gold_block',
      floor: 'birch_planks', accent: 'sea_lantern', glass: 'cyan_glass', glassAlt: 'glass_block',
      fence: 'iron_bars', light: 'sea_lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'snow_block', path: 'quartz_block',
    },
    {
      stone: 'blackstone_bricks', stoneAlt: 'obsidian', stoneStair: 'blackstone_stairs', stoneSlab: 'blackstone_slab',
      trim: 'crimson_planks', wall: 'blackstone_bricks', wallAlt: 'nether_bricks', pillar: 'crimson_stem',
      roof: 'crimson_planks', roofStair: 'crimson_stairs', roofSlab: 'crimson_slab', roofTrim: 'gold_block',
      floor: 'basalt_pillar', accent: 'obsidian', glass: 'amber_glass', glassAlt: 'tinted_glass',
      fence: 'crimson_fence', light: 'soul_lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'azalea_leaves', ground: 'blackstone_bricks', path: 'basalt_pillar',
    },
    {
      stone: 'diorite', stoneAlt: 'stone_bricks', stoneStair: 'quartz_stairs', stoneSlab: 'quartz_slab',
      trim: 'cherry_planks', wall: 'white_concrete', wallAlt: 'diorite', pillar: 'cherry_log',
      roof: 'cherry_planks', roofStair: 'cherry_stairs', roofSlab: 'cherry_slab', roofTrim: 'amethyst_block',
      floor: 'cherry_planks', accent: 'amethyst_block', glass: 'glass_pane', glassAlt: 'cyan_glass',
      fence: 'cherry_fence', light: 'lantern', carpet: 'carpet_cream', banner: 'banner_gold',
      foliage: 'cherry_leaves', ground: 'grass_block', path: 'diorite',
    },
    {
      stone: 'cut_sandstone', stoneAlt: 'sandstone', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'gold_block', wall: 'sandstone', wallAlt: 'white_terracotta', pillar: 'quartz_pillar',
      roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'gold_block',
      floor: 'birch_planks', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'cyan_glass',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'sand', path: 'sandstone',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  // 3 staggered interlocking wizard spires: Main Central Observatory + West Library + East Alchemy
  const layouts = [
    [
      { cx: 0, cz: -4, r: 5, h: 24, spire: 14 },
      { cx: -13, cz: 3, r: 4, h: 17, spire: 11 },
      { cx: 13, cz: 2, r: 4, h: 20, spire: 12 },
    ],
    [
      { cx: 0, cz: 0, r: 5, h: 26, spire: 13 },
      { cx: -14, cz: 0, r: 4, h: 18, spire: 10 },
      { cx: 14, cz: 0, r: 4, h: 21, spire: 11 },
    ],
    [
      { cx: 0, cz: -5, r: 5, h: 25, spire: 14 },
      { cx: -12, cz: 5, r: 4, h: 19, spire: 11 },
      { cx: 12, cz: 5, r: 4, h: 16, spire: 10 },
    ],
  ];
  const towers = layouts[v % layouts.length];

  // Phase 1: Terraced stone academy courtyard & circular tower foundations
  b.phase(1);
  b.groundPad(-20, -14, 20, 14, 0, p.ground);
  b.fill(-17, 0, -10, 17, 1, 10, p.stone, { role: 'foundation' });
  // Courtyard arcane water ring
  b.circleFloor(0, 1, 6, 3.2, 'water');
  b.set(0, 2, 6, p.accent, { phase: 5, role: 'accent' });
  b.set(0, 3, 6, p.light, { phase: 5, role: 'light', half: 'bottom' });

  for (let i = 0; i < towers.length; i++) {
    const t = towers[i];
    // Phase 1: Heavy circular stone plinth
    b.phase(1);
    b.cylinder(t.cx, 1, t.cz, t.r + 1, 3, p.stone, false, { role: 'foundation' });

    // Phase 2: Multi-level circular floors & spiral ladder column
    b.phase(2);
    for (let fy = 3; fy <= t.h - 2; fy += 5) {
      b.circleFloor(t.cx, fy, t.cz, t.r - 0.8, p.floor, { role: 'floor' });
    }
    for (let y = 4; y <= t.h - 1; y++) {
      b.set(t.cx, y, t.cz - t.r + 2, 'ladder', { facing: 'south' });
    }

    // Phase 3: Tall textured cylindrical wizard tower walls with Gothic arched glowing windows
    b.phase(3);
    for (let y = 4; y <= t.h; y++) {
      const rCeil = Math.ceil(t.r);
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        for (let dz = -rCeil; dz <= rCeil; dz++) {
          const d = Math.sqrt(dx * dx + dz * dz);
          if (d <= t.r + 0.35 && d >= t.r - 0.95) {
            const isCardinal = dx === 0 || dz === 0;
            const isBand = y === 8 || y === 14 || y === t.h;
            const isWin = isCardinal && ((y >= 5 && y <= 7) || (y >= 10 && y <= 12) || (y >= t.h - 4 && y <= t.h - 2));
            b.set(t.cx + dx, y, t.cz + dz, isWin ? p.glass : isBand ? p.trim : rng.chance(0.22) ? p.wallAlt : p.wall, {
              role: isWin ? 'glass' : isBand ? 'trim' : 'wall',
              exteriorWall: true,
            });
          }
        }
      }
    }
    // Overhanging wooden wizard turret corbel ring at top of shaft
    b.cylinder(t.cx, t.h, t.cz, t.r + 0.8, 1, p.trim, true, { role: 'trim' });
    b.doorway(t.cx, 4, t.cz + t.r, 'south', true, true);

    // Phase 4: Soaring conical wizard spire & floating crystal beacon ring
    buildTaperedSpire(b, t.cx, t.h + 1, t.cz, t.r + 1, t.spire, p.roof, p.roofTrim, p.fence);
    // Floating glowing amethyst/crystal crown ring around main spire
    if (i === 0) {
      const ringY = t.h + Math.floor(t.spire * 0.55);
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        const rx = t.cx + Math.round(Math.cos(ang) * (t.r + 2));
        const rz = t.cz + Math.round(Math.sin(ang) * (t.r + 2));
        b.set(rx, ringY, rz, p.accent, { phase: 4, role: 'accent', tip: 'Floating arcane crystal ring' });
        if (a % 2 === 0) {
          b.set(rx, ringY + 1, rz, p.light, { phase: 5, role: 'light', half: 'bottom' });
        }
      }
    }

    // Phase 6: Furnished tower interiors (Enchanting Sanctuary, Library, Alchemy)
    b.phase(6);
    if (i === 0) {
      // Main tower: grand enchanting core + bookshelf ring
      b.set(t.cx, 4, t.cz, 'enchanting_table');
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) === 2 || Math.abs(dz) === 2) {
            if (dz === 2 && Math.abs(dx) <= 1) continue;
            b.set(t.cx + dx, 4, t.cz + dz, 'bookshelf');
            b.set(t.cx + dx, 5, t.cz + dz, 'bookshelf');
          }
        }
      }
      buildChandelier(b, t.cx, 13, t.cz, 2, p.light, 'chain');
    } else if (i === 1) {
      b.furnishRoom(t.cx - 2, 3, t.cz - 2, t.cx + 2, t.cz + 2, rng, { library: true, bed: true });
    } else {
      b.set(t.cx, 4, t.cz, 'cauldron');
      b.set(t.cx - 1, 4, t.cz - 1, 'bookshelf');
      b.set(t.cx + 1, 4, t.cz - 1, 'chest', { facing: 'south' });
      b.set(t.cx, 9, t.cz, 'table');
      b.set(t.cx + 1, 9, t.cz, 'chair', { facing: 'west' });
    }
  }

  // Elevated Parabolic Stone Sky-Arches linking Central Tower <-> West & East Towers!
  const buildSkyArchLink = (tA: typeof towers[0], tB: typeof towers[0], yDeck: number, covered: boolean) => {
    const steps = 16;
    for (let i = 2; i <= steps - 2; i++) {
      const u = i / steps;
      const sx = Math.round(tA.cx + (tB.cx - tA.cx) * u);
      const sz = Math.round(tA.cz + (tB.cz - tA.cz) * u);
      const sag = Math.round((1 - Math.pow(u * 2 - 1, 2)) * 3.5);
      // Stone arch rib beneath skybridge
      for (let dz = -1; dz <= 1; dz++) {
        b.set(sx, yDeck - 4 + sag, sz + dz, p.stone, { phase: 1, role: 'foundation' });
        b.set(sx, yDeck, sz + dz, p.floor, { phase: 2, role: 'floor' });
      }
      // Parapet railings / glazed gallery walls
      b.set(sx, yDeck + 1, sz - 1, p.fence, { phase: 5, role: 'fence' });
      b.set(sx, yDeck + 1, sz + 1, p.fence, { phase: 5, role: 'fence' });
      if (covered) {
        b.set(sx, yDeck + 2, sz - 1, p.glass, { phase: 3, role: 'glass' });
        b.set(sx, yDeck + 2, sz + 1, p.glass, { phase: 3, role: 'glass' });
        b.fill(sx, yDeck + 3, sz - 1, sx, yDeck + 3, sz + 1, p.roofSlab, { phase: 4, role: 'roof', half: 'bottom' });
      }
      if (i === Math.floor(steps / 2)) {
        b.set(sx, yDeck - 1, sz, 'chain', { phase: 5 });
        b.set(sx, yDeck - 2, sz, p.light, { phase: 5, role: 'light', half: 'top' });
      }
    }
  };

  buildSkyArchLink(towers[1], towers[0], 11, v % 2 === 0);
  buildSkyArchLink(towers[0], towers[2], 14, v % 3 !== 0);
  if (v >= 3) {
    // High twin-stacked upper sky-arch for Master complexity!
    buildSkyArchLink(towers[1], towers[2], 8, false);
  }

  // Phase 5: Crystal outcrops, banners, lanterns & gnarled trees
  b.phase(5);
  for (const [cx, cz] of [
    [-16, -9],
    [16, -9],
    [-16, 10],
    [16, 10],
  ]) {
    b.tree(cx, 0, cz, 5, p.foliage, v === 2 ? 'spruce' : v === 4 ? 'cherry' : 'oak');
  }
  b.set(-6, 2, 9, p.accent);
  b.set(-6, 3, 9, p.accent);
  b.set(6, 2, 9, p.accent);
  b.set(6, 3, 9, p.accent);
  b.lanternPost(-4, 1, 9, 3);
  b.lanternPost(4, 1, 9, 3);

  return b;
}

// ============================================================================
// ARCHETYPE 7: DWARVEN MOUNTAIN GATEHOUSE (Cliff Facade, Pillar-Statues & Gate)
// ============================================================================
function buildDwarvenGatehouse(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'basalt_pillar', stoneAlt: 'deepslate_bricks', stoneStair: 'deepslate_stairs', stoneSlab: 'deepslate_slab',
      trim: 'gold_block', wall: 'deepslate_bricks', wallAlt: 'cobbled_deepslate', pillar: 'basalt_pillar',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'gold_block',
      floor: 'deepslate_bricks', accent: 'lava', glass: 'amber_glass', glassAlt: 'tinted_glass',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'stone', path: 'deepslate_bricks',
    },
    {
      stone: 'deepslate_bricks', stoneAlt: 'tuff_bricks', stoneStair: 'deepslate_stairs', stoneSlab: 'deepslate_slab',
      trim: 'copper_warm', wall: 'cobbled_deepslate', wallAlt: 'stone', pillar: 'basalt_pillar',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'copper_block',
      floor: 'andesite', accent: 'water', glass: 'cyan_glass', glassAlt: 'tinted_glass',
      fence: 'iron_bars', light: 'soul_lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'stone', path: 'andesite',
    },
    {
      stone: 'granite', stoneAlt: 'stone_bricks', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'iron_block', wall: 'stone_bricks', wallAlt: 'granite', pillar: 'stone_bricks',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'stone_brick_slab', roofTrim: 'iron_block',
      floor: 'stone_bricks', accent: 'lava', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'spruce_leaves', ground: 'stone', path: 'cobblestone',
    },
    {
      stone: 'blackstone_bricks', stoneAlt: 'obsidian', stoneStair: 'blackstone_stairs', stoneSlab: 'blackstone_slab',
      trim: 'gold_block', wall: 'blackstone_bricks', wallAlt: 'nether_bricks', pillar: 'basalt_pillar',
      roof: 'blackstone_bricks', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab', roofTrim: 'gold_block',
      floor: 'blackstone_bricks', accent: 'lava', glass: 'amber_glass', glassAlt: 'amber_glass',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'spruce_leaves', ground: 'blackstone_bricks', path: 'blackstone_bricks',
    },
    {
      stone: 'tuff_bricks', stoneAlt: 'stone_bricks', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'copper_block', wall: 'tuff_bricks', wallAlt: 'cobbled_deepslate', pillar: 'basalt_pillar',
      roof: 'snow_block', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'snow_block',
      floor: 'andesite', accent: 'water', glass: 'cyan_glass', glassAlt: 'glass_pane',
      fence: 'iron_bars', light: 'soul_lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'snow_block', path: 'tuff_bricks',
    },
    {
      stone: 'red_sandstone', stoneAlt: 'terracotta', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'gold_block', wall: 'red_sandstone', wallAlt: 'terracotta', pillar: 'cut_sandstone',
      roof: 'red_sandstone', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab', roofTrim: 'gold_block',
      floor: 'cut_sandstone', accent: 'lava', glass: 'amber_glass', glassAlt: 'amber_glass',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'red_sandstone', path: 'sandstone',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  const halfW = [18, 19, 17, 19, 18, 17][v];
  const cliffH = [29, 32, 26, 34, 28, 27][v];
  const gateHalfW = [5, 6, 5, 6, 5, 5][v];
  const gateH = [14, 16, 13, 16, 14, 13][v];
  const zFace = 2;
  const zHallBack = -12;

  // Phase 1: Chasm floor, recessed fluid channels, ceremonial approach bridge & cliff footing
  b.phase(1);
  b.fill(-halfW - 2, 0, zHallBack - 1, halfW + 2, 0, 14, p.ground, { role: 'foundation' });
  // Twin molten lava or glacial water trenches flanking the grand approach causeway
  b.fill(-halfW + 1, 0, zFace + 2, -gateHalfW - 2, 0, 13, p.accent);
  b.fill(gateHalfW + 2, 0, zFace + 2, halfW - 1, 0, 13, p.accent);
  // Ceremonial causeway bridge footings
  b.fill(-gateHalfW - 1, 0, zFace, gateHalfW + 1, 2, 14, p.stone, { role: 'foundation' });
  b.fill(-halfW, 0, zHallBack, halfW, 2, zFace, p.stone, { role: 'foundation' });

  // Phase 2: Stepped ceremonial causeway, vaulted inner hall floor & throne dais
  b.phase(2);
  b.fill(-gateHalfW + 1, 2, zHallBack + 1, gateHalfW - 1, 2, 13, p.floor, { role: 'floor' });
  // Stepped entry stair risers at front of causeway (z = 12..14)
  for (let x = -gateHalfW + 1; x <= gateHalfW - 1; x++) {
    b.set(x, 1, 14, p.stoneStair, { facing: 'north' });
    b.set(x, 2, 13, p.stoneStair, { facing: 'north' });
  }
  // Raised inner forge/throne dais
  b.fill(-4, 3, zHallBack + 1, 4, 3, zHallBack + 4, p.trim, { role: 'floor' });

  // Phase 3: Sculpted mountain cliff wall, monumental geometric dwarven gate & flanking pillar-statues!
  b.phase(3);
  for (let x = -halfW; x <= halfW; x++) {
    const edgeDrop = Math.floor(Math.pow(Math.abs(x) / halfW, 2.2) * 8);
    const localTop = cliffH - edgeDrop + Math.round(Math.sin(x * 0.7 + v) * 1.5);
    for (let y = 2; y <= localTop; y++) {
      // Mountain cliff thickness tapers smoothly with height (zHallBack..zFace)
      const zMinCliff = Math.abs(x) <= gateHalfW + 3 && y <= gateH + 2 ? zFace - 3 : zHallBack;
      for (let z = zMinCliff; z <= zFace; z++) {
        // Keep interior pillared hall & gate portal open
        const insidePortal = Math.abs(x) < gateHalfW && y >= 3 && y < gateH - Math.floor(Math.abs(x) * 0.7);
        if (insidePortal) continue;
        // Hollow deep interior rock to keep block count lean while looking solid from all angles
        const isShell = z === zFace || z === zMinCliff || y >= localTop - 1 || Math.abs(x) >= halfW - 1 || Math.abs(x) === gateHalfW;
        if (!isShell) continue;
        const isGeometricFrieze = z === zFace && (y === gateH + 2 || y === gateH + 5) && Math.abs(x) <= gateHalfW + 5;
        b.set(x, y, z, isGeometricFrieze ? p.trim : rng.chance(0.28) ? p.wallAlt : p.wall, {
          role: isGeometricFrieze ? 'trim' : 'wall',
          exteriorWall: true,
        });
      }
    }
  }
  // Stepped Dwarven Chevron Arch Frame around the portal (projecting forward to zFace+2)
  for (let x = -gateHalfW - 1; x <= gateHalfW + 1; x++) {
    const archY = gateH - Math.floor(Math.abs(x) * 0.7);
    b.set(x, archY, zFace + 1, p.trim, { role: 'trim', exteriorWall: true });
    b.set(x, archY + 1, zFace + 1, p.stone, { role: 'wall', exteriorWall: true });
    b.set(x, archY + 1, zFace + 2, p.trim, { role: 'trim', exteriorWall: true });
  }
  for (const side of [-1, 1]) {
    const px = side * (gateHalfW + 1);
    b.fill(px - 1, 3, zFace + 1, px + 1, gateH - 2, zFace + 2, p.stone, { role: 'pillar', exteriorWall: true });
  }

  // COLOSSAL FLANKED CARVED DWARVEN GUARDIAN PILLAR-STATUES!
  const statueX = gateHalfW + 5;
  for (const side of [-1, 1]) {
    const sx = side * statueX;
    const sz = zFace + 3;
    // Pedestal plinth
    b.fill(sx - 2, 1, sz - 2, sx + 2, 4, sz + 2, p.stone, { phase: 1, role: 'foundation' });
    // Armored legs & kilt
    b.fill(sx - 2, 5, sz - 1, sx - 1, 9, sz + 1, p.wall, { phase: 3, role: 'wall' });
    b.fill(sx + 1, 5, sz - 1, sx + 2, 9, sz + 1, p.wall, { phase: 3, role: 'wall' });
    // Golden dwarven belt & torso
    b.fill(sx - 2, 10, sz - 1, sx + 2, 10, sz + 2, p.trim, { phase: 3, role: 'trim' });
    b.fill(sx - 2, 11, sz - 1, sx + 2, 16, sz + 1, p.stone, { phase: 3, role: 'wall' });
    // Sculpted long dwarven beard & gold braid clasp!
    b.fill(sx - 1, 11, sz + 2, sx + 1, 16, sz + 2, 'diorite', { phase: 3, role: 'wallAlt', tip: 'Carved stone dwarven beard' });
    b.set(sx, 13, sz + 2, p.trim, { phase: 3, role: 'trim' });
    // Broad shoulder pauldrons
    b.fill(sx - 3, 15, sz - 1, sx - 2, 17, sz + 1, p.trim, { phase: 3, role: 'trim' });
    b.fill(sx + 2, 15, sz - 1, sx + 3, 17, sz + 1, p.trim, { phase: 3, role: 'trim' });
    // Crowned dwarven helm & glowing eyes
    b.fill(sx - 2, 17, sz - 1, sx + 2, 21, sz + 1, p.stone, { phase: 3, role: 'wall' });
    b.fill(sx - 2, 20, sz - 1, sx + 2, 20, sz + 2, p.trim, { phase: 3, role: 'trim' });
    b.set(sx - 1, 18, sz + 1, p.light === 'soul_lantern' ? 'sea_lantern' : 'glowstone', { phase: 5, role: 'light' });
    b.set(sx + 1, 18, sz + 1, p.light === 'soul_lantern' ? 'sea_lantern' : 'glowstone', { phase: 5, role: 'light' });
    // Great vertical warhammer / battleaxe resting between hands
    const axX = sx - side * 2;
    for (let y = 5; y <= 18; y++) {
      b.set(axX, y, sz + 2, p.pillar, { phase: 3, axis: 'y', role: 'pillar' });
    }
    b.fill(axX - 1, 14, sz + 2, axX + 1, 16, sz + 3, p.trim, { phase: 3, role: 'trim' });
  }

  // Interior vaulted pillared dwarven entry hall (zHallBack..zFace-2)
  b.phase(3);
  for (let z = zHallBack + 2; z <= zFace - 3; z += 4) {
    for (const side of [-1, 1]) {
      b.fill(side * (gateHalfW + 1), 3, z, side * (gateHalfW + 1), gateH - 1, z, p.pillar, { axis: 'y', role: 'pillar' });
      b.set(side * (gateHalfW + 1), 8, z, p.trim, { role: 'trim' });
    }
  }

  // Phase 4: Mountain cliff crown overhang, stepped dwarven cornice & vaulted hall ceiling
  b.phase(4);
  for (let x = -gateHalfW - 3; x <= gateHalfW + 3; x++) {
    for (let z = zHallBack; z <= zFace + 2; z++) {
      const vaultY = gateH + 2 - Math.floor(Math.abs(x) * 0.35);
      b.set(x, vaultY, z, z === zFace + 2 ? p.roofTrim : p.roof, { role: z === zFace + 2 ? 'roofTrim' : 'roof' });
    }
  }
  // Dramatic stepped dwarven crown parapet at top of facade
  for (let x = -gateHalfW - 4; x <= gateHalfW + 4; x += 2) {
    b.set(x, cliffH - 1, zFace + 1, p.roofTrim, { role: 'roofTrim' });
    b.set(x, cliffH, zFace + 1, p.roofSlab, { role: 'roofTrim', half: 'bottom' });
  }

  // Phase 5: Blazing twin braziers, portcullis teeth, fluid falls & banners
  b.phase(5);
  for (const side of [-1, 1]) {
    // Blazing fire bowls flanking causeway entrance
    const bx = side * (gateHalfW + 1);
    for (const bz of [7, 12]) {
      b.fill(bx - 1, 3, bz - 1, bx + 1, 4, bz + 1, p.stone);
      b.set(bx, 5, bz, p.accent === 'lava' ? 'campfire' : 'soul_lantern', { role: 'light', half: 'bottom' });
    }
    // Cascading flank lava-fall / waterfall down cliff face into trench!
    const fallX = side * (halfW - 3);
    for (let y = 1; y <= cliffH - 7; y++) {
      b.set(fallX, y, zFace + 1, p.accent);
    }
    b.set(side * (gateHalfW - 1), gateH - 3, zFace + 2, p.banner, { facing: 'south' });
  }
  // Iron-bar portcullis teeth across top of gate
  for (let x = -gateHalfW + 1; x <= gateHalfW - 1; x += 2) {
    const topArch = gateH - Math.floor(Math.abs(x) * 0.7) - 1;
    b.set(x, topArch, zFace, 'iron_bars', { role: 'fence' });
    b.set(x, topArch - 1, zFace, 'iron_bars', { role: 'fence' });
  }

  // Phase 6: Interior grand carpet runner, forge anvils, blast furnaces, treasure chests & chandeliers
  b.phase(6);
  for (let z = zHallBack + 5; z <= 11; z++) {
    b.set(-1, 3, z, p.carpet);
    b.set(0, 3, z, p.carpet);
    b.set(1, 3, z, p.carpet);
  }
  // Dwarven king's throne on back dais
  b.set(0, 4, zHallBack + 2, 'chair', { facing: 'south' });
  b.set(-2, 4, zHallBack + 2, 'gold_block');
  b.set(2, 4, zHallBack + 2, 'gold_block');
  b.set(-3, 4, zHallBack + 3, 'chest', { facing: 'south' });
  b.set(3, 4, zHallBack + 3, 'chest', { facing: 'south' });
  // Flanking smithy alcoves inside hall
  for (let z = zHallBack + 6; z <= zFace - 3; z += 4) {
    b.set(-gateHalfW + 1, 3, z, 'blast_furnace', { facing: 'east' });
    b.set(-gateHalfW + 1, 3, z + 1, 'anvil');
    b.set(gateHalfW - 1, 3, z, 'blast_furnace', { facing: 'west' });
    b.set(gateHalfW - 1, 3, z + 1, 'barrel');
  }
  buildChandelier(b, 0, gateH + 1, zHallBack + 6, 4, p.light, 'iron_bars');

  return b;
}

// ============================================================================
// ARCHETYPE 8: JAPANESE PAGODA TEMPLE COMPLEX (5-Tier Pagoda + Bell + Torii)
// ============================================================================
function buildJapanesePagodaComplex(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'stone_bricks', stoneAlt: 'andesite', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'crimson_planks', wall: 'white_concrete', wallAlt: 'diorite', pillar: 'crimson_stem',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'deepslate_bricks',
      floor: 'bamboo_planks', accent: 'gold_block', glass: 'glass_pane', glassAlt: 'amber_glass',
      fence: 'crimson_fence', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'cherry_leaves', ground: 'grass_block', path: 'gravel',
    },
    {
      stone: 'stone_bricks', stoneAlt: 'mossy_cobblestone', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'gold_block', wall: 'gold_block', wallAlt: 'oak_planks', pillar: 'dark_oak_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'gold_block',
      floor: 'oak_planks', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'dark_oak_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'gravel',
    },
    {
      stone: 'diorite', stoneAlt: 'quartz_block', stoneStair: 'quartz_stairs', stoneSlab: 'quartz_slab',
      trim: 'cherry_planks', wall: 'quartz_block', wallAlt: 'white_concrete', pillar: 'cherry_log',
      roof: 'cherry_planks', roofStair: 'cherry_stairs', roofSlab: 'cherry_slab', roofTrim: 'crimson_planks',
      floor: 'cherry_planks', accent: 'gold_block', glass: 'glass_pane', glassAlt: 'glass_pane',
      fence: 'cherry_fence', light: 'lantern', carpet: 'carpet_cream', banner: 'banner_red',
      foliage: 'cherry_leaves', ground: 'grass_block', path: 'diorite',
    },
    {
      stone: 'tuff_bricks', stoneAlt: 'stone_bricks', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'bamboo_planks', wall: 'white_terracotta', wallAlt: 'bamboo_planks', pillar: 'bamboo_block',
      roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'copper_warm',
      floor: 'bamboo_planks', accent: 'prismarine_bricks', glass: 'glass_pane', glassAlt: 'cyan_glass',
      fence: 'bamboo_fence', light: 'lantern', carpet: 'carpet_emerald', banner: 'banner_gold',
      foliage: 'azalea_leaves', ground: 'moss_block', path: 'gravel',
    },
    {
      stone: 'cobbled_deepslate', stoneAlt: 'stone_bricks', stoneStair: 'deepslate_stairs', stoneSlab: 'deepslate_slab',
      trim: 'spruce_planks', wall: 'white_concrete', wallAlt: 'spruce_planks', pillar: 'spruce_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'snow_block',
      floor: 'spruce_planks', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'spruce_fence', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'spruce_leaves', ground: 'snow_block', path: 'cobbled_deepslate',
    },
    {
      stone: 'blackstone_bricks', stoneAlt: 'basalt_pillar', stoneStair: 'blackstone_stairs', stoneSlab: 'blackstone_slab',
      trim: 'crimson_stem', wall: 'deepslate_bricks', wallAlt: 'blackstone_bricks', pillar: 'crimson_stem',
      roof: 'blackstone_bricks', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab', roofTrim: 'crimson_planks',
      floor: 'crimson_planks', accent: 'gold_block', glass: 'cyan_glass', glassAlt: 'tinted_glass',
      fence: 'crimson_fence', light: 'soul_lantern', carpet: 'carpet_blue', banner: 'banner_red',
      foliage: 'cherry_leaves', ground: 'moss_block', path: 'blackstone_bricks',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  const mirror = v % 2 === 1 ? -1 : 1;
  const pagX = mirror * -6;
  const pagZ = -3;
  const bellX = mirror * 12;
  const bellZ = -3;
  const tiers = v === 3 ? 4 : 5;
  const terraceY = 3;

  // Phase 1: Stepped stone temple terrace, tranquil koi pond basin & pagoda stone podium
  b.phase(1);
  b.groundPad(-21, -15, 21, 17, 0, p.ground);
  // Elevated temple precinct terrace (z = -12..7)
  b.fill(-19, 1, -12, 19, terraceY, 7, p.stone, { role: 'foundation' });
  b.fill(-18, terraceY, -11, 18, terraceY, 6, p.path, { role: 'path' });
  // Sunken Koi Pond Basin in front of bell pavilion
  const pondX1 = mirror > 0 ? 4 : -16;
  const pondX2 = mirror > 0 ? 16 : -4;
  b.fill(pondX1, terraceY - 1, 1, pondX2, terraceY, 6, 'stone_bricks');
  b.fill(pondX1 + 1, terraceY, 2, pondX2 - 1, terraceY, 5, 'water');
  // Pagoda solid stone podium base
  b.fill(pagX - 6, terraceY, pagZ - 6, pagX + 6, terraceY + 1, pagZ + 6, p.stone, { role: 'foundation' });

  // Phase 2: Grand stone entrance staircase (z = 8..13), pagoda multi-tier decks & covered corridor floor
  b.phase(2);
  for (let s = 0; s < terraceY; s++) {
    for (let x = pagX - 3; x <= pagX + 3; x++) {
      b.set(x, s + 1, 10 - s, p.stoneStair, { facing: 'north', role: 'foundation' });
    }
  }
  b.fill(pagX - 3, 0, 11, pagX + 3, 0, 16, p.path, { role: 'path' });
  // Covered corridor boardwalk joining Pagoda <-> Bell Pavilion
  const corX1 = Math.min(pagX + mirror * 6, bellX - mirror * 4);
  const corX2 = Math.max(pagX + mirror * 6, bellX - mirror * 4);
  b.fill(corX1, terraceY + 1, pagZ - 2, corX2, terraceY + 1, pagZ + 2, p.floor, { role: 'floor' });
  // Bell Pavilion raised timber podium
  b.fill(bellX - 4, terraceY, bellZ - 4, bellX + 4, terraceY + 1, bellZ + 4, p.stone, { phase: 1, role: 'foundation' });
  b.fill(bellX - 3, terraceY + 1, bellZ - 3, bellX + 3, terraceY + 1, bellZ + 3, p.floor, { phase: 2, role: 'floor' });

  // --- 5-STORY TAPERING GOJU-NO-TO PAGODA ---
  let curY = terraceY + 2;
  for (let t = 0; t < tiers; t++) {
    const r = Math.max(2, 5 - Math.floor(t * 0.75));
    const h = t === 0 ? 4 : 3;
    const x1 = pagX - r;
    const x2 = pagX + r;
    const z1 = pagZ - r;
    const z2 = pagZ + r;

    // Phase 2: Interior timber tier deck
    b.phase(2);
    b.fill(x1 + 1, curY - 1, z1 + 1, x2 - 1, curY - 1, z2 - 1, p.floor, { role: 'floor' });
    // Central sacred shimbashira timber column
    for (let y = curY; y < curY + h + 2; y++) {
      b.set(pagX, y, pagZ, p.pillar, { axis: 'y', role: 'pillar' });
    }

    // Phase 3: Shoji plaster walls & crimson corner pillars
    b.phase(3);
    b.hollowBox(x1, curY, z1, x2, curY + h - 1, z2, p.wall, { role: 'wall', exteriorWall: true });
    b.pillars(x1, curY, z1, x2, curY + h - 1, z2, p.pillar, { role: 'pillar' });
    // Glowing shoji windows on all 4 faces
    if (r >= 3) {
      b.set(pagX, curY + 1, z2, p.glass, { role: 'glass', exteriorWall: true });
      b.set(pagX, curY + 1, z1, p.glass, { role: 'glass', exteriorWall: true });
      b.set(x1, curY + 1, pagZ, p.glass, { role: 'glass', exteriorWall: true });
      b.set(x2, curY + 1, pagZ, p.glass, { role: 'glass', exteriorWall: true });
    }
    if (t === 0) {
      b.doorway(pagX, curY, z2, 'south', true, false);
      b.del(mirror > 0 ? x2 : x1, curY, pagZ);
      b.del(mirror > 0 ? x2 : x1, curY + 1, pagZ);
    }

    // Phase 4: Flared upturned Japanese pagoda eaves!
    b.pagodaRoof(x1, curY + h, z1, x2, z2, t === 0 ? 2 : 2);
    // Exterior balcony balustrade railings on upper tiers
    if (t > 0 && r >= 3) {
      b.phase(5);
      for (let x = x1 - 1; x <= x2 + 1; x++) {
        b.setIfEmpty(x, curY, z1 - 1, p.fence, { role: 'fence' });
        b.setIfEmpty(x, curY, z2 + 1, p.fence, { role: 'fence' });
      }
      for (let z = z1 - 1; z <= z2 + 1; z++) {
        b.setIfEmpty(x1 - 1, curY, z, p.fence, { role: 'fence' });
        b.setIfEmpty(x2 + 1, curY, z, p.fence, { role: 'fence' });
      }
    }
    curY += h + 2;
  }
  // Tall Golden Sorin Pagoda Finial Spire!
  b.phase(4);
  for (let i = 0; i < 6; i++) {
    b.set(pagX, curY + i, pagZ, i % 2 === 0 ? p.accent : p.fence, { role: i % 2 === 0 ? 'accent' : 'fence' });
  }

  // --- COVERED CRIMSON GALLERY CORRIDOR (KAIRO) ---
  b.phase(3);
  for (let x = corX1; x <= corX2; x++) {
    if ((x - corX1) % 2 === 0) {
      for (let y = terraceY + 2; y <= terraceY + 5; y++) {
        b.set(x, y, pagZ - 2, p.pillar, { axis: 'y', role: 'pillar' });
        b.set(x, y, pagZ + 2, p.pillar, { axis: 'y', role: 'pillar' });
      }
    }
    b.set(x, terraceY + 2, pagZ - 2, p.fence, { phase: 5, role: 'fence' });
    b.set(x, terraceY + 2, pagZ + 2, p.fence, { phase: 5, role: 'fence' });
  }
  b.phase(4);
  b.gabledRoof(corX1, terraceY + 6, pagZ - 2, corX2, pagZ + 2, 'x', 1, false);

  // --- OPEN TEMPLE BELL PAVILION (SHORO) ---
  b.phase(3);
  b.pillars(bellX - 3, terraceY + 2, bellZ - 3, bellX + 3, terraceY + 6, bellZ + 3, p.pillar, { role: 'pillar' });
  b.pagodaRoof(bellX - 3, terraceY + 7, bellZ - 3, bellX + 3, bellZ + 3, 2);
  // Hanging Bronze/Gold Temple Bell on Chains inside Shoro!
  b.phase(5);
  b.set(bellX, terraceY + 6, bellZ, 'chain');
  b.set(bellX, terraceY + 5, bellZ, 'chain');
  b.fill(bellX - 1, terraceY + 3, bellZ - 1, bellX + 1, terraceY + 4, bellZ + 1, p.accent, {
    tip: 'Suspended temple bronze bell',
  });

  // --- MONUMENTAL CRIMSON TORII ENTRANCE GATE AT STAIR FOOT ---
  const toriiZ = 13;
  const toriiH = 8;
  b.phase(3);
  for (let y = 1; y <= toriiH; y++) {
    b.set(pagX - 3, y, toriiZ, p.pillar, { axis: 'y', role: 'pillar' });
    b.set(pagX + 3, y, toriiZ, p.pillar, { axis: 'y', role: 'pillar' });
  }
  // Double horizontal Torii crossbeams (nuki & curved kasagi)
  for (let x = pagX - 4; x <= pagX + 4; x++) {
    b.set(x, toriiH - 2, toriiZ, p.trim, { role: 'trim' });
  }
  b.phase(4);
  for (let x = pagX - 5; x <= pagX + 5; x++) {
    b.set(x, toriiH, toriiZ, p.trim, { role: 'roofTrim' });
    b.set(x, toriiH + 1, toriiZ, p.roofSlab, { role: 'roof', half: 'bottom' });
  }
  b.set(pagX - 5, toriiH + 1, toriiZ, p.roof, { role: 'roof' });
  b.set(pagX + 5, toriiH + 1, toriiZ, p.roof, { role: 'roof' });

  // Phase 5: Koi pond lily pads, stone lanterns, overhanging cherry/spruce trees & zen rocks
  b.phase(5);
  for (let x = pondX1 + 2; x <= pondX2 - 2; x += 2) {
    b.set(x, terraceY + 1, 3 + (x % 2), 'lily_pad');
  }
  b.lanternPost(pagX - 5, 0, toriiZ + 1, 3);
  b.lanternPost(pagX + 5, 0, toriiZ + 1, 3);
  b.lanternPost(bellX, terraceY, bellZ + 5, 2);
  b.tree(mirror * -16, terraceY, 4, 5, p.foliage, v === 4 ? 'spruce' : 'cherry');
  b.tree(mirror * 16, terraceY, -9, 6, p.foliage, v === 4 ? 'spruce' : 'cherry');
  b.tree(mirror * -15, terraceY, -10, 5, p.foliage, v === 4 ? 'spruce' : 'cherry');

  // Phase 6: Pagoda ground shrine altar, incense cauldron, scroll shelves & meditation mats
  b.phase(6);
  b.set(pagX, terraceY + 2, pagZ - 3, 'enchanting_table');
  b.set(pagX - 2, terraceY + 2, pagZ - 3, 'cauldron');
  b.set(pagX + 2, terraceY + 2, pagZ - 3, 'bookshelf');
  b.set(pagX - 2, terraceY + 2, pagZ + 2, p.carpet);
  b.set(pagX + 2, terraceY + 2, pagZ + 2, p.carpet);
  b.set(pagX, terraceY + 4, pagZ + 2, p.light, { role: 'light', half: 'top' });
  b.set(Math.floor((corX1 + corX2) / 2), terraceY + 5, pagZ, p.light, { role: 'light', half: 'top' });

  return b;
}

// ============================================================================
// ARCHETYPE 9: ROMAN AQUEDUCT BRIDGE TOWN (2-Tier Arches + Bridge Houses + Spout)
// ============================================================================
function buildRomanAqueductTown(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'sandstone', stoneAlt: 'cut_sandstone', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'cut_sandstone', wall: 'white_terracotta', wallAlt: 'sandstone', pillar: 'stripped_oak_log',
      roof: 'bricks', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'terracotta',
      floor: 'birch_planks', accent: 'terracotta', glass: 'glass_pane', glassAlt: 'amber_glass',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_red',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'sandstone',
    },
    {
      stone: 'bricks', stoneAlt: 'terracotta', stoneStair: 'brick_stairs', stoneSlab: 'sandstone_slab',
      trim: 'diorite', wall: 'white_terracotta', wallAlt: 'bricks', pillar: 'dark_oak_log',
      roof: 'terracotta', roofStair: 'mud_brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'sandstone',
      floor: 'oak_planks', accent: 'bricks', glass: 'glass_pane', glassAlt: 'amber_glass',
      fence: 'dark_oak_fence', light: 'lantern', carpet: 'carpet_red', banner: 'banner_gold',
      foliage: 'azalea_leaves', ground: 'grass_block', path: 'cobblestone',
    },
    {
      stone: 'stone_bricks', stoneAlt: 'cracked_stone_bricks', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'andesite', wall: 'diorite', wallAlt: 'spruce_planks', pillar: 'spruce_log',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'spruce_planks',
      floor: 'spruce_planks', accent: 'stone_bricks', glass: 'glass_pane', glassAlt: 'cyan_glass',
      fence: 'spruce_fence', light: 'lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'grass_block', path: 'cobblestone',
    },
    {
      stone: 'quartz_block', stoneAlt: 'diorite', stoneStair: 'quartz_stairs', stoneSlab: 'quartz_slab',
      trim: 'quartz_pillar', wall: 'white_concrete', wallAlt: 'quartz_block', pillar: 'quartz_pillar',
      roof: 'red_terracotta', roofStair: 'brick_stairs', roofSlab: 'quartz_slab', roofTrim: 'gold_block',
      floor: 'birch_planks', accent: 'gold_block', glass: 'cyan_glass', glassAlt: 'glass_pane',
      fence: 'iron_bars', light: 'sea_lantern', carpet: 'carpet_red', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'quartz_block',
    },
    {
      stone: 'mossy_cobblestone', stoneAlt: 'stone_bricks', stoneStair: 'cobble_stairs', stoneSlab: 'cobble_slab',
      trim: 'stone_bricks', wall: 'oak_planks', wallAlt: 'white_terracotta', pillar: 'oak_log',
      roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab', roofTrim: 'dark_oak_planks',
      floor: 'oak_planks', accent: 'moss_block', glass: 'glass_pane', glassAlt: 'glass_pane',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_emerald', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'gravel',
    },
    {
      stone: 'tuff_bricks', stoneAlt: 'deepslate_bricks', stoneStair: 'deepslate_stairs', stoneSlab: 'deepslate_slab',
      trim: 'copper_warm', wall: 'bricks', wallAlt: 'tuff_bricks', pillar: 'dark_oak_log',
      roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'copper_warm',
      floor: 'dark_oak_planks', accent: 'copper_block', glass: 'amber_glass', glassAlt: 'tinted_glass',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'grass_block', path: 'deepslate_bricks',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  const archCount = [4, 3, 4, 5, 3, 4][v];
  const archSpan = archCount === 5 ? 8 : 10;
  const totalLen = archCount * archSpan;
  const xStart = -Math.floor(totalLen / 2);
  const xEnd = xStart + totalLen;
  const deckY = 10; // Mid-level bridge town street deck!
  const waterChannelY = 20 + (v % 2) * 2; // Upper-tier aqueduct water conduit!
  const bridgeHalfW = 4;

  // Phase 1: River valley floor, flowing river channel & massive lower aqueduct stone piers
  b.phase(1);
  b.fill(xStart - 2, -1, -11, xEnd + 2, -1, 11, 'stone');
  b.fill(xStart - 2, 0, -11, xEnd + 2, 0, 11, p.ground, { role: 'foundation' });
  // Flowing river crossing underneath the aqueduct center
  const riverHalfW = Math.min(12, Math.floor(totalLen * 0.34));
  b.fill(-riverHalfW, 0, -11, riverHalfW, 0, 11, 'water');

  // Lower tier monumental Roman arches (y = 0..deckY)
  for (let a = 0; a < archCount; a++) {
    const ax1 = xStart + a * archSpan;
    const ax2 = ax1 + archSpan;
    const aMid = (ax1 + ax2) / 2;
    const halfS = archSpan / 2;

    for (let x = ax1; x <= ax2; x++) {
      const u = (x - aMid) / (halfS - 1);
      const isPier = Math.abs(x - ax1) <= 1 || Math.abs(x - ax2) <= 1;
      const archOpenTop = isPier ? 0 : Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * (deckY - 3)) + 2;
      for (let z = -bridgeHalfW; z <= bridgeHalfW; z++) {
        for (let y = 0; y < deckY; y++) {
          if (y < archOpenTop && !isPier) continue;
          const isShell = Math.abs(z) === bridgeHalfW || y === archOpenTop || isPier;
          if (!isShell) continue;
          b.set(x, y, z, rng.chance(0.22) ? p.stoneAlt : p.stone, { role: 'foundation', exteriorWall: true });
        }
      }
    }
  }

  // Phase 2: Mid-level Bridge Town Street Deck + Upper Aqueduct Water Conduit Tier!
  b.phase(2);
  b.fill(xStart, deckY, -bridgeHalfW, xEnd, deckY, bridgeHalfW, p.path, { role: 'floor' });

  // Upper-tier narrower double-arched stone Aqueduct Spine along north edge (z = -bridgeHalfW .. -bridgeHalfW+2)
  const aqZ1 = -bridgeHalfW;
  const aqZ2 = -bridgeHalfW + 2;
  const upperArchSpan = 5;
  for (let x = xStart; x <= xEnd; x++) {
    const localX = ((x - xStart) % upperArchSpan);
    const isUpperPier = localX === 0;
    const u = (localX - upperArchSpan / 2) / (upperArchSpan / 2 - 0.3);
    const upperOpenTop = isUpperPier ? deckY : deckY + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * (waterChannelY - deckY - 3)) + 2;
    for (let z = aqZ1; z <= aqZ2; z++) {
      for (let y = deckY + 1; y <= waterChannelY + 1; y++) {
        if (y < upperOpenTop && !isUpperPier) continue;
        // Hollow trough on top carrying sparkling blue aqueduct water!
        if (y === waterChannelY + 1 && z === aqZ1 + 1) {
          b.set(x, y, z, 'water', { phase: 2 });
          continue;
        }
        const isTrim = y === waterChannelY || y === waterChannelY + 1;
        b.set(x, y, z, isTrim ? p.trim : p.stone, {
          phase: y >= waterChannelY ? 4 : 3,
          role: isTrim ? 'trim' : 'wall',
          exteriorWall: true,
        });
      }
    }
  }

  // --- CONTIGUOUS INHABITED TIMBER BRIDGE-HOUSES PERCHED ALONG SOUTH SIDE OF AQUEDUCT DECK! ---
  const houseCount = v === 1 ? 2 : 3;
  const hWidth = 8;
  const startHX = -Math.floor((houseCount * hWidth) / 2);
  for (let i = 0; i < houseCount; i++) {
    const hx1 = startHX + i * (hWidth - 1);
    const hx2 = hx1 + hWidth - 1;
    const hz1 = aqZ2 + 1;
    const hz2 = bridgeHalfW + 1; // Projecting 1-block jettied timber overhang over river!
    const hH = 5 + ((i + v) % 2) * 2;
    const roofY = deckY + hH + 1;

    b.phase(2);
    b.fill(hx1 + 1, deckY, hz1 + 1, hx2 - 1, deckY, hz2 - 1, p.floor, { role: 'floor' });
    b.phase(3);
    b.texturedWallBox(hx1, deckY + 1, hz1, hx2, roofY - 1, hz2, i % 2 === 0 ? p.wall : p.wallAlt, [p.wall], p.pillar, rng, {
      role: 'wall',
    });
    b.recessedWindow(hx1 + 2, deckY + 2, hz2, Math.max(2, hWidth - 4), 2, 'x', 'south', {
      flowerBlock: i % 2 === 0 ? 'flower_red' : 'flower_gold',
    });
    // Doorway facing bridge street/west or east
    b.doorway(i === 0 ? hx1 : hx2, deckY + 1, Math.floor((hz1 + hz2) / 2), i === 0 ? 'west' : 'east', true, false);

    b.phase(4);
    if ((i + v) % 2 === 0) {
      b.gabledRoof(hx1, roofY, hz1, hx2, hz2, 'z', 0, false);
    } else {
      b.hipRoof(hx1, roofY, hz1, hx2, hz2, 0);
    }
    b.furnishRoom(hx1 + 1, deckY, hz1 + 1, hx2 - 1, hz2 - 1, rng, { kitchen: i % 2 === 0 });
  }

  // --- CASCADING FOUNTAIN SPOUT POURING FROM UPPER AQUEDUCT INTO RIVERSIDE BASIN! ---
  const spoutX = xEnd - 4;
  const basinZ = bridgeHalfW + 4;
  b.phase(1);
  b.fill(spoutX - 3, 1, basinZ - 3, spoutX + 3, 2, basinZ + 3, p.stone, { role: 'foundation' });
  b.fill(spoutX - 2, 1, basinZ - 2, spoutX + 2, 2, basinZ + 2, 'water', { phase: 2 });
  // Projecting stone water chute from upper aqueduct -> plunging waterfall into fountain basin!
  b.phase(5);
  for (let z = aqZ2 + 1; z <= basinZ; z++) {
    b.set(spoutX, waterChannelY, z, p.trim, { role: 'trim' });
    b.set(spoutX, waterChannelY + 1, z, 'water');
  }
  for (let y = 2; y <= waterChannelY + 1; y++) {
    b.set(spoutX, y, basinZ, 'water', { tip: 'Cascading aqueduct fountain spout' });
  }

  // Phase 5: Bridge parapet railings, hanging arch lanterns, riverbank trees & market crates
  b.phase(5);
  for (let x = xStart; x <= xEnd; x++) {
    b.setIfEmpty(x, deckY + 1, bridgeHalfW, p.fence, { role: 'fence' });
    if (x % 6 === 0) {
      b.set(x, deckY - 1, bridgeHalfW, 'chain');
      b.set(x, deckY - 2, bridgeHalfW, p.light, { role: 'light', half: 'top' });
    }
  }
  buildCypress(b, xStart + 2, 0, bridgeHalfW + 4, 7, p.foliage);
  buildCypress(b, xStart + 6, 0, bridgeHalfW + 5, 6, p.foliage);
  b.lanternPost(spoutX - 3, 1, basinZ + 3, 3);
  b.lanternPost(spoutX + 3, 1, basinZ + 3, 3);

  // Phase 6: Plaza barrels & benches beside the fountain
  b.phase(6);
  b.set(spoutX - 4, 1, basinZ, 'barrel');
  b.set(spoutX - 4, 1, basinZ + 1, 'chest', { facing: 'east' });

  return b;
}

// ============================================================================
// ARCHETYPE 10: COLOSSEUM ARENA PAVILION (Elliptical Multi-Tier Amphitheater)
// ============================================================================
function buildColosseumArena(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'sandstone', stoneAlt: 'cut_sandstone', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'quartz_block', wall: 'sandstone', wallAlt: 'cut_sandstone', pillar: 'quartz_pillar',
      roof: 'red_terracotta', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'white_concrete',
      floor: 'sand', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'sandstone',
    },
    {
      stone: 'quartz_block', stoneAlt: 'diorite', stoneStair: 'quartz_stairs', stoneSlab: 'quartz_slab',
      trim: 'gold_block', wall: 'quartz_block', wallAlt: 'white_concrete', pillar: 'quartz_pillar',
      roof: 'red_terracotta', roofStair: 'brick_stairs', roofSlab: 'quartz_slab', roofTrim: 'gold_block',
      floor: 'sand', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'cyan_glass',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_red', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'diorite',
    },
    {
      stone: 'cut_sandstone', stoneAlt: 'sandstone', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'prismarine_bricks', wall: 'sandstone', wallAlt: 'white_terracotta', pillar: 'quartz_pillar',
      roof: 'cyan_terracotta', roofStair: 'copper_stairs', roofSlab: 'sandstone_slab', roofTrim: 'gold_block',
      floor: 'water', accent: 'gold_block', glass: 'cyan_glass', glassAlt: 'glass_pane',
      fence: 'oak_fence', light: 'sea_lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'azalea_leaves', ground: 'sand', path: 'sandstone',
    },
    {
      stone: 'blackstone_bricks', stoneAlt: 'deepslate_bricks', stoneStair: 'blackstone_stairs', stoneSlab: 'blackstone_slab',
      trim: 'obsidian', wall: 'blackstone_bricks', wallAlt: 'basalt_pillar', pillar: 'basalt_pillar',
      roof: 'nether_bricks', roofStair: 'red_nether_stairs', roofSlab: 'blackstone_slab', roofTrim: 'gold_block',
      floor: 'gravel', accent: 'lava', glass: 'amber_glass', glassAlt: 'tinted_glass',
      fence: 'iron_bars', light: 'soul_lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'spruce_leaves', ground: 'blackstone_bricks', path: 'basalt_pillar',
    },
    {
      stone: 'stone_bricks', stoneAlt: 'mossy_cobblestone', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'cracked_stone_bricks', wall: 'stone_bricks', wallAlt: 'mossy_cobblestone', pillar: 'stone_bricks',
      roof: 'moss_block', roofStair: 'stone_brick_stairs', roofSlab: 'stone_brick_slab', roofTrim: 'stone_bricks',
      floor: 'sand', accent: 'moss_block', glass: 'glass_pane', glassAlt: 'glass_pane',
      fence: 'stone_wall', light: 'lantern', carpet: 'carpet_emerald', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'cobblestone',
    },
    {
      stone: 'red_sandstone', stoneAlt: 'terracotta', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'gold_block', wall: 'red_sandstone', wallAlt: 'terracotta', pillar: 'cut_sandstone',
      roof: 'white_concrete', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab', roofTrim: 'gold_block',
      floor: 'sand', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'amber_glass',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'sand', path: 'red_sandstone',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  const rx = [19, 20, 18, 19, 18, 19][v];
  const rz = [15, 16, 14, 15, 14, 15][v];
  const tiers = v === 4 ? 2 : 3;
  const tierH = 5;
  const totalH = tiers * tierH + 3;
  const isRuined = v === 4;
  const isFlooded = v === 2;

  // Phase 1: Outer plaza ring, elliptical foundation & sandy (or flooded naumachia) gladiator arena floor
  b.phase(1);
  for (let x = -rx - 2; x <= rx + 2; x++) {
    for (let z = -rz - 2; z <= rz + 2; z++) {
      const eOut = (x * x) / ((rx + 2) * (rx + 2)) + (z * z) / ((rz + 2) * (rz + 2));
      const eOuterWall = (x * x) / (rx * rx) + (z * z) / (rz * rz);
      const eArena = (x * x) / ((rx - 7) * (rx - 7)) + (z * z) / ((rz - 6) * (rz - 6));
      if (eOut > 1.02) continue;
      if (eArena <= 1.0) {
        b.set(x, 0, z, isFlooded ? 'stone_bricks' : p.floor, { role: 'floor' });
        if (isFlooded) b.set(x, 1, z, 'water', { phase: 2 });
      } else if (eOuterWall <= 1.04) {
        b.set(x, 0, z, p.stone, { role: 'foundation' });
        b.set(x, 1, z, p.stone, { role: 'foundation' });
      } else {
        b.set(x, 0, z, p.path, { role: 'path' });
      }
    }
  }

  // Phase 2: Stepped Elliptical Cavea Seating Bowl sloping down to the arena floor!
  b.phase(2);
  for (let x = -rx + 1; x <= rx - 1; x++) {
    for (let z = -rz + 1; z <= rz - 1; z++) {
      const eNorm = Math.sqrt((x * x) / (rx * rx) + (z * z) / (rz * rz));
      if (eNorm < 0.62 || eNorm > 0.94) continue;
      // Leave 4 cardinal gladiator entry tunnels open at ground level!
      const isGate = (Math.abs(x) <= 2 && eNorm < 0.85) || (Math.abs(z) <= 2 && eNorm < 0.85);
      const seatStep = Math.floor(((eNorm - 0.62) / 0.32) * (tiers * 3));
      const seatY = 2 + seatStep;
      if (isGate && seatY <= 5) continue;
      b.set(x, seatY, z, seatStep % 2 === 0 ? p.stoneSlab : p.stone, { role: 'floor', half: 'bottom' });
      if (seatStep === 0) {
        // Arena podium retaining wall
        b.set(x, 1, z, p.stone, { role: 'foundation' });
        b.set(x, 2, z, p.trim, { role: 'trim' });
      }
    }
  }

  // Phase 3: Multi-Tier Elliptical Arched Stone Exterior Facade & Engaged Columns!
  b.phase(3);
  for (let x = -rx; x <= rx; x++) {
    for (let z = -rz; z <= rz; z++) {
      const eNorm = Math.sqrt((x * x) / (rx * rx) + (z * z) / (rz * rz));
      if (eNorm < 0.91 || eNorm > 1.03) continue;
      const angle = Math.atan2(z / rz, x / rx); // -PI..PI
      const bayPos = ((angle + Math.PI) / (Math.PI * 2)) * 28; // 28 rhythmic arcade arches!
      const fracInBay = bayPos - Math.floor(bayPos);
      const isPillar = fracInBay < 0.24 || fracInBay > 0.76;
      const isCardinalGate = Math.abs(x) <= 2 || Math.abs(z) <= 2;

      // Stepped ruined crest on south-east arc for variant 4
      const maxH = isRuined && x > 2 && z > -2 ? Math.max(8, totalH - Math.floor((x + z) * 0.45)) : totalH;

      for (let y = 2; y <= maxH; y++) {
        const tierLocalY = (y - 2) % tierH;
        const isCornice = tierLocalY === tierH - 1 || y === maxH;
        if (isCardinalGate && y <= 6) {
          if (y === 6) b.set(x, y, z, p.trim, { role: 'trim', exteriorWall: true });
          continue;
        }
        // Pierce arched openings on every tier between engaged columns!
        const isArchOpen = !isPillar && y < maxH - 1 && (tierLocalY === 0 || tierLocalY === 1 || (tierLocalY === 2 && fracInBay > 0.35 && fracInBay < 0.65));
        if (isArchOpen) continue;
        b.set(x, y, z, isCornice ? p.trim : isPillar ? p.pillar : rng.chance(0.25) ? p.wallAlt : p.wall, {
          role: isCornice ? 'trim' : isPillar ? 'pillar' : 'wall',
          exteriorWall: true,
        });
      }
    }
  }

  // Elevated Imperial Royal Box Pavilion on North Rim (z = -rz + 2..-rz + 5)
  const boxY = 6;
  b.phase(2);
  b.fill(-4, boxY, -rz + 1, 4, boxY, -rz + 5, p.trim, { role: 'floor' });
  b.phase(3);
  b.pillars(-4, boxY + 1, -rz + 1, 4, boxY + 5, -rz + 5, p.pillar, { role: 'pillar' });
  b.phase(4);
  b.gabledRoof(-4, boxY + 6, -rz + 1, 4, -rz + 5, 'x', 0, false);

  // Phase 4: Top Colonnade Rim & Projecting Sun-Velarium Awning Canopies!
  b.phase(4);
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const mx = Math.round(Math.cos(ang) * rx);
    const mz = Math.round(Math.sin(ang) * rz);
    if (isRuined && mx > 2 && mz > -2) continue;
    // Tall timber velarium mast projecting above rim
    for (let dy = 1; dy <= 4; dy++) {
      b.set(mx, totalH + dy, mz, p.fence, { role: 'fence', tip: 'Velarium sun-awning mast' });
    }
    // Angled cloth sun-shade awning strip projecting inward over top seats
    for (let step = 1; step <= 4; step++) {
      const ax = Math.round(Math.cos(ang) * (rx - step));
      const az = Math.round(Math.sin(ang) * (rz - step));
      b.set(ax, totalH + 2, az, i % 2 === 0 ? p.roof : p.roofTrim, { role: 'roof' });
    }
  }

  // Phase 5: Triumphal banners, rim braziers, arena pillars & exterior cypress trees
  b.phase(5);
  for (const [bx, bz, face] of [
    [0, rz + 1, 'south'],
    [0, -rz - 1, 'north'],
    [rx + 1, 0, 'east'],
    [-rx - 1, 0, 'west'],
  ] as [number, number, BlockFacing][]) {
    b.set(bx, 7, bz, p.banner, { facing: face });
  }
  // Arena battle obstacle pillars / flaming braziers
  for (const [ox, oz] of [
    [-6, 0],
    [6, 0],
    [0, -4],
    [0, 4],
  ]) {
    b.set(ox, 1, oz, p.stone);
    b.set(ox, 2, oz, p.trim);
    b.set(ox, 3, oz, p.accent === 'lava' ? 'campfire' : p.light, { role: 'light', half: 'bottom' });
  }
  buildCypress(b, -rx - 1, 0, rz - 2, 7, p.foliage);
  buildCypress(b, rx + 1, 0, rz - 2, 7, p.foliage);

  // Phase 6: Royal Box imperial carpet, emperor throne & gladiator armor/weapon ready alcoves
  b.phase(6);
  b.fill(-3, boxY + 1, -rz + 2, 3, boxY + 1, -rz + 4, p.carpet);
  b.set(0, boxY + 1, -rz + 2, 'chair', { facing: 'south' });
  b.set(-2, boxY + 1, -rz + 2, 'chair', { facing: 'south' });
  b.set(2, boxY + 1, -rz + 2, 'chair', { facing: 'south' });
  b.set(0, boxY + 5, -rz + 3, p.light, { role: 'light', half: 'top' });
  // Gladiator armory ready stations inside East & West tunnel entries
  b.set(-rx + 2, 2, -2, 'anvil');
  b.set(-rx + 2, 2, 2, 'chest', { facing: 'east' });
  b.set(rx - 2, 2, -2, 'anvil');
  b.set(rx - 2, 2, 2, 'barrel');

  return b;
}

// ============================================================================
// ARCHETYPE 11: STEAMPUNK AIRSHIP DOCK TOWER (Copper Tower + Moored Dirigible)
// ============================================================================
function buildSteampunkAirshipDock(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'stone_bricks', stoneAlt: 'tuff_bricks', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'copper_warm', wall: 'bricks', wallAlt: 'dark_oak_planks', pillar: 'dark_oak_log',
      roof: 'white_concrete', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'copper_warm',
      floor: 'spruce_planks', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_red', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'cobblestone',
    },
    {
      stone: 'deepslate_bricks', stoneAlt: 'cobbled_deepslate', stoneStair: 'deepslate_stairs', stoneSlab: 'deepslate_slab',
      trim: 'iron_block', wall: 'bricks', wallAlt: 'deepslate_bricks', pillar: 'basalt_pillar',
      roof: 'red_terracotta', roofStair: 'brick_stairs', roofSlab: 'deepslate_slab', roofTrim: 'iron_block',
      floor: 'dark_oak_planks', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'tinted_glass',
      fence: 'iron_bars', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'spruce_leaves', ground: 'cobblestone', path: 'deepslate_bricks',
    },
    {
      stone: 'tuff_bricks', stoneAlt: 'stone_bricks', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'copper_block', wall: 'white_terracotta', wallAlt: 'tuff_bricks', pillar: 'spruce_log',
      roof: 'white_terracotta', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'copper_block',
      floor: 'oak_planks', accent: 'copper_warm', glass: 'cyan_glass', glassAlt: 'glass_pane',
      fence: 'spruce_fence', light: 'lantern', carpet: 'carpet_emerald', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'gravel',
    },
    {
      stone: 'stone_bricks', stoneAlt: 'andesite', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'gold_block', wall: 'dark_oak_planks', wallAlt: 'white_concrete', pillar: 'dark_oak_log',
      roof: 'white_concrete', roofStair: 'quartz_stairs', roofSlab: 'quartz_slab', roofTrim: 'gold_block',
      floor: 'birch_planks', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'dark_oak_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'grass_block', path: 'stone_bricks',
    },
    {
      stone: 'quartz_block', stoneAlt: 'light_gray_concrete', stoneStair: 'quartz_stairs', stoneSlab: 'quartz_slab',
      trim: 'copper_block', wall: 'quartz_block', wallAlt: 'white_concrete', pillar: 'quartz_pillar',
      roof: 'quartz_block', roofStair: 'quartz_stairs', roofSlab: 'quartz_slab', roofTrim: 'cyan_terracotta',
      floor: 'birch_planks', accent: 'sea_lantern', glass: 'cyan_glass', glassAlt: 'glass_block',
      fence: 'iron_bars', light: 'sea_lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'snow_block', path: 'quartz_block',
    },
    {
      stone: 'blackstone_bricks', stoneAlt: 'obsidian', stoneStair: 'blackstone_stairs', stoneSlab: 'blackstone_slab',
      trim: 'gold_block', wall: 'blackstone_bricks', wallAlt: 'nether_bricks', pillar: 'crimson_stem',
      roof: 'crimson_planks', roofStair: 'crimson_stairs', roofSlab: 'blackstone_slab', roofTrim: 'gold_block',
      floor: 'dark_oak_planks', accent: 'glowstone', glass: 'amber_glass', glassAlt: 'tinted_glass',
      fence: 'iron_bars', light: 'soul_lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'spruce_leaves', ground: 'blackstone_bricks', path: 'basalt_pillar',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  const flip = v % 2 === 1 ? -1 : 1;
  const twX = flip * -14;
  const twZ = 0;
  const twHalf = 4;
  const twH = [24, 26, 22, 25, 23, 27][v];
  const gantryY = 14 + (v % 3);

  // Airship Dirigible center floating beside the skyport tower!
  const shipX = flip * 6;
  const shipZ = 0;
  const balLen = [13, 14, 12, 14, 13, 14][v];
  const balR = [6, 6, 5, 6, 5, 6][v];
  const balY = gantryY + 11;

  // Phase 1: Skyport ground plaza, heavy stone tower plinth & mooring anchor pylons
  b.phase(1);
  b.groundPad(-23, -11, 23, 11, 0, p.ground);
  b.fill(twX - twHalf - 2, 0, -twHalf - 2, twX + twHalf + 2, 2, twHalf + 2, p.stone, { role: 'foundation' });
  // Mooring ground bollards underneath floating airship
  b.fill(shipX - 8, 0, -6, shipX + 8, 0, 6, p.path, { role: 'path' });
  for (const [ax, az] of [
    [shipX - 6, -5],
    [shipX + 6, -5],
    [shipX - 6, 5],
    [shipX + 6, 5],
  ]) {
    b.set(ax, 1, az, p.stone);
    b.set(ax, 2, az, p.trim);
  }

  // Phase 2: Multi-level skyport tower decks, ladder shaft, cantilevered boarding gantry & airship gondola deck
  b.phase(2);
  for (let fy = 2; fy <= twH - 2; fy += 4) {
    b.fill(twX - twHalf + 1, fy, -twHalf + 1, twX + twHalf - 1, fy, twHalf - 1, p.floor, { role: 'floor' });
  }
  for (let y = 3; y <= twH - 1; y++) {
    b.set(twX, y, -twHalf + 1, 'ladder', { facing: 'south' });
  }
  // Cantilevered Steel & Timber Boarding Gantry extending from tower toward moored airship gondola!
  const ganX1 = Math.min(twX + flip * twHalf, shipX - flip * 7);
  const ganX2 = Math.max(twX + flip * twHalf, shipX - flip * 7);
  b.fill(ganX1, gantryY, -2, ganX2, gantryY, 2, p.floor, { role: 'floor' });
  // Diagonal scaffolding truss braces beneath gantry
  for (let i = 1; i <= 4; i++) {
    b.set(twX + flip * (twHalf + i), gantryY - (5 - i), -2, 'scaffolding', { phase: 5 });
    b.set(twX + flip * (twHalf + i), gantryY - (5 - i), 2, 'scaffolding', { phase: 5 });
  }

  // Phase 3: Copper & Brick Skyport Tower Walls, Glazed Control Room & Clockwork Gear Emblem
  b.phase(3);
  b.texturedWallBox(twX - twHalf, 3, -twHalf, twX + twHalf, twH, twHalf, p.wall, [p.wallAlt], p.pillar, rng, {
    role: 'wall',
  });
  // Horizontal copper rivet bands & glazed air-traffic control gallery at top
  for (let y = 6; y <= twH; y += 6) {
    b.hollowBox(twX - twHalf, y, -twHalf, twX + twHalf, y, twHalf, p.trim, { role: 'trim', exteriorWall: true });
  }
  b.hollowBox(twX - twHalf, twH - 3, -twHalf, twX + twHalf, twH - 1, twHalf, p.glass, { role: 'glass', exteriorWall: true });
  b.pillars(twX - twHalf, twH - 3, -twHalf, twX + twHalf, twH - 1, twHalf, p.trim, { role: 'trim' });
  b.doorway(twX, 3, twHalf, 'south', true, true);
  // Gantry boarding opening
  b.clear(twX + flip * twHalf, gantryY + 1, -1, twX + flip * twHalf, gantryY + 3, 1);

  // Tower Copper Dome / Brass Spire Crown
  b.phase(4);
  b.dome(twX, twH + 1, twZ, twHalf, p.roofTrim, true, { role: 'roof' });
  b.set(twX, twH + twHalf + 2, twZ, p.accent, { role: 'accent' });
  b.set(twX, twH + twHalf + 3, twZ, 'iron_bars', { role: 'fence', tip: 'Skyport radio beacon mast' });
  b.set(twX, twH + twHalf + 4, twZ, p.light, { phase: 5, role: 'light', half: 'bottom' });

  // --- SUSPENDED AIRSHIP GONDOLA CABIN (y = gantryY .. gantryY + 4) ---
  const gonHalfL = 7;
  const gonHalfW = 3;
  b.phase(2);
  b.fill(shipX - gonHalfL, gantryY, -gonHalfW, shipX + gonHalfL, gantryY, gonHalfW, p.floor, { role: 'floor' });
  b.phase(3);
  b.hollowBox(shipX - gonHalfL, gantryY + 1, -gonHalfW, shipX + gonHalfL, gantryY + 3, gonHalfW, p.wallAlt, {
    role: 'wall',
    exteriorWall: true,
  });
  // Panoramic glazed observation windows along gondola sides & nose!
  for (let x = shipX - gonHalfL + 2; x <= shipX + gonHalfL - 2; x += 2) {
    b.set(x, gantryY + 2, -gonHalfW, p.glass, { role: 'glass', exteriorWall: true });
    b.set(x, gantryY + 2, gonHalfW, p.glass, { role: 'glass', exteriorWall: true });
  }
  b.fill(shipX + flip * gonHalfL, gantryY + 1, -1, shipX + flip * gonHalfL, gantryY + 2, 1, p.glass, {
    role: 'glass',
    exteriorWall: true,
  });
  // Boarding door facing gantry
  b.del(shipX - flip * gonHalfL, gantryY + 1, 0);
  b.del(shipX - flip * gonHalfL, gantryY + 2, 0);
  b.fill(shipX - gonHalfL, gantryY + 4, -gonHalfW, shipX + gonHalfL, gantryY + 4, gonHalfW, p.trim, {
    phase: 4,
    role: 'roofTrim',
  });

  // --- MASSIVE 3D SCULPTED ELLIPSOIDAL DIRIGIBLE BALLOON ENVELOPE! ---
  b.phase(4);
  for (let dx = -balLen; dx <= balLen; dx++) {
    for (let dy = -balR; dy <= balR; dy++) {
      for (let dz = -balR; dz <= balR; dz++) {
        const dEll = Math.sqrt(
          (dx * dx) / (balLen * balLen) +
          (dy * dy) / (balR * balR) +
          (dz * dz) / (balR * balR),
        );
        if (dEll <= 1.02 && dEll >= 0.84) {
          const isRib = Math.abs(dx) % 5 === 0 || dy === 0;
          const isNose = Math.abs(dx) >= balLen - 1;
          b.set(shipX + dx, balY + dy, shipZ + dz, isNose ? p.accent : isRib ? p.roofTrim : p.roof, {
            role: isNose ? 'accent' : isRib ? 'roofTrim' : 'roof',
            tip: 'Ribbed 3D dirigible balloon hull',
          });
        }
      }
    }
  }
  // Sculpted Tail Stabilizer Fins at stern of balloon!
  const tailX = shipX + flip * (balLen - 3);
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j <= 3 - Math.floor(i * 0.5); j++) {
      b.set(tailX + flip * i, balY + balR - 1 + j, 0, p.roofTrim, { role: 'roofTrim' });
      b.set(tailX + flip * i, balY - balR + 1 - j, 0, p.roofTrim, { role: 'roofTrim' });
      b.set(tailX + flip * i, balY, balR - 1 + j, p.roofTrim, { role: 'roofTrim' });
      b.set(tailX + flip * i, balY, -balR + 1 - j, p.roofTrim, { role: 'roofTrim' });
    }
  }

  // Phase 5: Suspension chains, spinning rotary side propellers, gantry railings & mooring tethers!
  b.phase(5);
  for (const sx of [shipX - 5, shipX, shipX + 5]) {
    for (const sz of [-gonHalfW, gonHalfW]) {
      for (let y = gantryY + 5; y <= balY - balR + 2; y++) {
        b.set(sx, y, sz, 'chain', { tip: 'Gondola suspension rigging cable' });
      }
    }
  }
  // Twin Side Rotary Propellers mounted on outrigger struts!
  for (const side of [-1, 1]) {
    const pz = side * (gonHalfW + 2);
    b.set(shipX, gantryY + 2, side * (gonHalfW + 1), p.trim);
    b.set(shipX, gantryY + 2, pz, 'iron_block');
    // 4 spinning propeller blades
    b.set(shipX, gantryY + 3, pz, p.roofSlab);
    b.set(shipX, gantryY + 4, pz, p.roofSlab);
    b.set(shipX, gantryY + 1, pz, p.roofSlab);
    b.set(shipX, gantryY, pz, p.roofSlab);
    b.set(shipX - 1, gantryY + 2, pz, p.roofSlab);
    b.set(shipX + 1, gantryY + 2, pz, p.roofSlab);
  }
  // Gantry safety railings & glowing beacons
  for (let x = ganX1; x <= ganX2; x++) {
    b.set(x, gantryY + 1, -2, p.fence, { role: 'fence' });
    b.set(x, gantryY + 1, 2, p.fence, { role: 'fence' });
  }
  // Glowing engine thruster at stern of gondola + mooring chains down to ground
  b.set(shipX + flip * (gonHalfL + 1), gantryY + 2, 0, 'campfire', { tip: 'Steam-boiler exhaust plume' });
  for (let y = 3; y <= gantryY; y++) {
    b.set(shipX - 6, y, -5, 'chain');
    b.set(shipX + 6, y, 5, 'chain');
  }
  b.chimney(twX - flip * (twHalf - 1), twH - 1, twH + 5, -twHalf + 1);

  // Phase 6: Skyport control panels + Gondola helm, steam boilers & captain quarters
  b.phase(6);
  b.set(twX, twH - 2, twZ, 'observer');
  b.set(twX + 1, twH - 2, twZ, 'repeater', { facing: 'east' });
  b.set(twX - 1, twH - 2, twZ, 'redstone_lamp');
  b.furnishRoom(twX - twHalf + 1, 2, -twHalf + 1, twX + twHalf - 1, twHalf - 1, rng, { bed: false });
  // Airship gondola interior: captain map table, blast-furnace boiler engine & crew bunk
  b.set(shipX - flip * 4, gantryY + 1, 0, 'table');
  b.set(shipX, gantryY + 1, -gonHalfW + 1, 'bed_red', { facing: 'north' });
  b.set(shipX + flip * 4, gantryY + 1, -1, 'blast_furnace', { facing: 'west' });
  b.set(shipX + flip * 4, gantryY + 1, 1, 'blast_furnace', { facing: 'west' });
  b.set(shipX, gantryY + 3, 0, p.light, { role: 'light', half: 'top' });

  return b;
}

// ============================================================================
// ARCHETYPE 12: DESERT BAZAAR CARAVANSERAI (Walled Square + Stalls + Windcatchers)
// ============================================================================
function buildDesertBazaar(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'cut_sandstone', stoneAlt: 'sandstone', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'terracotta', wall: 'sandstone', wallAlt: 'cut_sandstone', pillar: 'birch_log',
      roof: 'red_terracotta', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab', roofTrim: 'cyan_terracotta',
      floor: 'sandstone', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'cyan_glass',
      fence: 'birch_fence', light: 'lantern', carpet: 'carpet_red', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'sand', path: 'cut_sandstone',
    },
    {
      stone: 'red_sandstone', stoneAlt: 'terracotta', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'gold_block', wall: 'red_sandstone', wallAlt: 'terracotta', pillar: 'cut_sandstone',
      roof: 'white_concrete', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'gold_block',
      floor: 'sandstone', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'amber_glass',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_red',
      foliage: 'oak_leaves', ground: 'sand', path: 'red_sandstone',
    },
    {
      stone: 'sandstone', stoneAlt: 'cut_sandstone', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'prismarine_bricks', wall: 'white_terracotta', wallAlt: 'sandstone', pillar: 'quartz_pillar',
      roof: 'prismarine_bricks', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'copper_block',
      floor: 'cut_sandstone', accent: 'sea_lantern', glass: 'cyan_glass', glassAlt: 'amber_glass',
      fence: 'birch_fence', light: 'lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'azalea_leaves', ground: 'sand', path: 'sandstone',
    },
    {
      stone: 'mud_bricks', stoneAlt: 'terracotta', stoneStair: 'mud_brick_stairs', stoneSlab: 'sandstone_slab',
      trim: 'sandstone', wall: 'mud_bricks', wallAlt: 'white_terracotta', pillar: 'stripped_oak_log',
      roof: 'terracotta', roofStair: 'mud_brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'sandstone',
      floor: 'mud_bricks', accent: 'copper_warm', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_emerald', banner: 'banner_red',
      foliage: 'oak_leaves', ground: 'sand', path: 'mud_bricks',
    },
    {
      stone: 'terracotta', stoneAlt: 'red_sandstone', stoneStair: 'brick_stairs', stoneSlab: 'sandstone_slab',
      trim: 'white_terracotta', wall: 'terracotta', wallAlt: 'red_terracotta', pillar: 'acacia_planks',
      roof: 'cyan_terracotta', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'gold_block',
      floor: 'sandstone', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'cyan_glass',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_red',
      foliage: 'oak_leaves', ground: 'red_sandstone', path: 'terracotta',
    },
    {
      stone: 'quartz_block', stoneAlt: 'cut_sandstone', stoneStair: 'quartz_stairs', stoneSlab: 'quartz_slab',
      trim: 'gold_block', wall: 'quartz_block', wallAlt: 'white_terracotta', pillar: 'quartz_pillar',
      roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'quartz_slab', roofTrim: 'gold_block',
      floor: 'quartz_block', accent: 'gold_block', glass: 'cyan_glass', glassAlt: 'amber_glass',
      fence: 'birch_fence', light: 'sea_lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'azalea_leaves', ground: 'sand', path: 'quartz_block',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  const half = [16, 17, 16, 15, 17, 16][v];
  const arcadeDepth = 4;
  const wallH = [9, 10, 9, 8, 10, 10][v];
  const towerH = wallH + 8 + (v % 3);

  // Phase 1: Desert sand pad, walled caravanserai footings & sunken central oasis basin
  b.phase(1);
  b.groundPad(-half - 2, -half - 2, half + 2, half + 2, 0, p.ground);
  b.fill(-half, 0, -half, half, 1, half, p.stone, { role: 'foundation' });

  // Phase 2: Mosaic courtyard floor, upper arcade gallery walkways & central oasis pool
  b.phase(2);
  for (let x = -half + 1; x <= half - 1; x++) {
    for (let z = -half + 1; z <= half - 1; z++) {
      const mosaic = (Math.abs(x) + Math.abs(z)) % 3 === 0;
      b.set(x, 1, z, mosaic ? p.trim : p.floor, { role: 'floor' });
    }
  }
  // Upper merchant arcade walkway ringing the courtyard at y = 5
  const inMin = -half + arcadeDepth;
  const inMax = half - arcadeDepth;
  for (let x = -half + 1; x <= half - 1; x++) {
    for (let z = -half + 1; z <= half - 1; z++) {
      const inGallery = x <= inMin || x >= inMax || z <= inMin || z >= inMax;
      if (inGallery) {
        b.set(x, 5, z, p.floor, { role: 'floor' });
      }
    }
  }
  // Central Octagonal Turquoise Oasis Fountain Basin!
  b.fill(-4, 1, -4, 4, 2, 4, p.trim, { phase: 1, role: 'foundation' });
  b.fill(-3, 2, -3, 3, 2, 3, 'water', { phase: 2 });
  b.set(0, 2, 0, p.stone);
  b.set(0, 3, 0, p.trim);
  b.set(0, 4, 0, p.accent);
  b.set(0, 5, 0, 'water', { phase: 5, tip: 'Central desert oasis fountain jet' });

  // Phase 3: Contiguous Outer Fortress Walls + Inner 2-Story Arched Merchant Arcades!
  b.phase(3);
  b.hollowBox(-half, 2, -half, half, wallH, half, p.wall, { role: 'wall', exteriorWall: true });
  // Horizontal sandstone/terracotta decorative frieze band
  b.hollowBox(-half, 5, -half, half, 5, half, p.trim, { role: 'trim', exteriorWall: true });
  b.hollowBox(-half, wallH, -half, half, wallH, half, p.trim, { role: 'trim', exteriorWall: true });

  // Inner Courtyard Two-Story Arched Colonnade Ring (along x=inMin, x=inMax, z=inMin, z=inMax)
  for (let t = inMin; t <= inMax; t++) {
    const isPillar = Math.abs(t) % 4 === 0;
    const isArchTop = Math.abs(t) % 4 === 1 || Math.abs(t) % 4 === 3;
    for (const [ax, az] of [
      [t, inMin],
      [t, inMax],
      [inMin, t],
      [inMax, t],
    ]) {
      for (let y = 2; y <= wallH; y++) {
        const localY = (y - 2) % 4;
        if (isPillar || y === 5 || y === wallH || (localY === 3 && isArchTop)) {
          b.set(ax, y, az, y === 5 || y === wallH ? p.trim : p.wall, { role: 'wall', exteriorWall: true });
        }
      }
    }
  }

  // Monumental Arched Caravanserai Portal Iwan Gate on South Wall (z = half)!
  for (let x = -4; x <= 4; x++) {
    for (let y = 2; y <= wallH + 4; y++) {
      const archH = 7 - Math.floor((x * x) / 4);
      if (Math.abs(x) <= 3 && y < archH) {
        b.del(x, y, half);
        b.del(x, y, half - 1);
        b.del(x, y, inMax);
      } else {
        b.set(x, y, half + 1, Math.abs(x) === 4 || y === wallH + 4 ? p.trim : p.wall, {
          role: 'trim',
          exteriorWall: true,
        });
      }
    }
  }
  b.set(-3, wallH + 2, half + 2, p.banner, { phase: 5, facing: 'south' });
  b.set(3, wallH + 2, half + 2, p.banner, { phase: 5, facing: 'south' });

  // Four Corner Persian Windcatcher Towers (Badgirs) & Domes!
  for (const [cx, cz] of [
    [-half + 2, -half + 2],
    [half - 2, -half + 2],
    [-half + 2, half - 2],
    [half - 2, half - 2],
  ]) {
    b.phase(3);
    b.hollowBox(cx - 2, 2, cz - 2, cx + 2, towerH, cz + 2, p.wall, { role: 'wall', exteriorWall: true });
    b.pillars(cx - 2, 2, cz - 2, cx + 2, towerH, cz + 2, p.trim, { role: 'pillar' });
    // Tall louvered windcatcher air-intake slits at top of each corner tower!
    for (let y = towerH - 4; y <= towerH - 1; y++) {
      b.set(cx, y, cz - 2, p.fence, { phase: 5, role: 'fence', tip: 'Windcatcher cooling louver' });
      b.set(cx, y, cz + 2, p.fence, { phase: 5, role: 'fence' });
      b.set(cx - 2, y, cz, p.fence, { phase: 5, role: 'fence' });
      b.set(cx + 2, y, cz, p.fence, { phase: 5, role: 'fence' });
    }
    // Phase 4: Corner tower domes or stepped Persian windcatcher crowns
    b.phase(4);
    if (v % 2 === 0) {
      b.dome(cx, towerH + 1, cz, 2.6, p.roof, true, { role: 'roof' });
      b.set(cx, towerH + 4, cz, p.accent, { role: 'accent' });
    } else {
      b.fill(cx - 2, towerH + 1, cz - 2, cx + 2, towerH + 1, cz + 2, p.roofTrim, { role: 'roofTrim' });
      b.dome(cx, towerH + 2, cz, 2.2, p.roof, true, { role: 'roof' });
      b.set(cx, towerH + 5, cz, p.accent, { role: 'accent' });
    }
  }

  // Phase 4: Flat Roof Terraces over arcades + stepped desert crenellations + Colorful Cloth Market Stalls!
  b.phase(4);
  for (let x = -half; x <= half; x++) {
    for (let z = -half; z <= half; z++) {
      const inGallery = x <= inMin || x >= inMax || z <= inMin || z >= inMax;
      if (inGallery) {
        b.setIfEmpty(x, wallH, z, p.stoneSlab, { role: 'roof', half: 'top' });
      }
      if ((Math.abs(x) === half || Math.abs(z) === half) && (Math.abs(x) + Math.abs(z)) % 2 === 0) {
        b.setIfEmpty(x, wallH + 1, z, p.stoneSlab, { role: 'roofTrim', half: 'bottom' });
      }
    }
  }
  // 4 Vibrant Striped Cloth Bazaar Stalls framing the Oasis Fountain Square!
  buildMarketStall(b, -inMax + 2, 1, -inMax + 2, 5, 3, 'red_terracotta', 'white_concrete', p.fence, 'south');
  buildMarketStall(b, inMax - 6, 1, -inMax + 2, 5, 3, 'cyan_terracotta', 'gold_block', p.fence, 'south');
  buildMarketStall(b, -inMax + 2, 1, inMax - 4, 5, 3, 'terracotta', 'white_concrete', p.fence, 'north');
  buildMarketStall(b, inMax - 6, 1, inMax - 4, 5, 3, 'copper_block', 'white_concrete', p.fence, 'north');

  // Phase 5: Oasis palm trees, hanging alley lantern lines & spice bales
  b.phase(5);
  buildDesertPalm(b, -6, 1, -6, 7, -1);
  buildDesertPalm(b, 6, 1, -6, 6, 1);
  buildDesertPalm(b, -6, 1, 6, 6, -1);
  buildDesertPalm(b, 6, 1, 6, 7, 1);
  b.lanternPost(-5, 0, half + 2, 3);
  b.lanternPost(5, 0, half + 2, 3);
  b.set(-5, 2, 0, 'hay_block');
  b.set(5, 2, 0, 'hay_block');

  // Phase 6: Furnished Caravanserai Merchant Chambers & Upper Inn Rooms!
  b.phase(6);
  for (const [rx, rz] of [
    [-half + 2, 0],
    [half - 2, 0],
    [0, -half + 2],
  ]) {
    b.set(rx, 2, rz, 'chest', { facing: 'south' });
    b.set(rx, 2, rz + 1, 'barrel');
    b.set(rx, 2, rz - 1, p.carpet);
    b.set(rx, 6, rz, 'bed_red', { facing: 'north' });
    b.set(rx, 6, rz + 1, 'table');
    b.set(rx, 8, rz, p.light, { role: 'light', half: 'top' });
  }

  return b;
}

// ============================================================================
// ARCHETYPE 13: MONASTERY CLIFF CLOISTER (Fortified Abbey + Chapel + Cloister)
// ============================================================================
function buildMonasteryCliffCloister(meta: BlueprintMeta, rng: RNG): VoxelBuilder {
  const v = Number(meta.params.variant || 0);
  const palettes: ThemePalette[] = [
    {
      stone: 'stone_bricks', stoneAlt: 'cobblestone', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'andesite', wall: 'stone_bricks', wallAlt: 'cracked_stone_bricks', pillar: 'stone_bricks',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'stone_bricks',
      floor: 'oak_planks', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'stone_wall', light: 'lantern', carpet: 'carpet_red', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'grass_block', path: 'cobblestone',
    },
    {
      stone: 'sandstone', stoneAlt: 'cut_sandstone', stoneStair: 'sandstone_stairs', stoneSlab: 'sandstone_slab',
      trim: 'white_terracotta', wall: 'sandstone', wallAlt: 'white_terracotta', pillar: 'cut_sandstone',
      roof: 'bricks', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'terracotta',
      floor: 'birch_planks', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_red',
      foliage: 'oak_leaves', ground: 'stone', path: 'sandstone',
    },
    {
      stone: 'cobbled_deepslate', stoneAlt: 'deepslate_bricks', stoneStair: 'deepslate_stairs', stoneSlab: 'deepslate_slab',
      trim: 'snow_block', wall: 'deepslate_bricks', wallAlt: 'tuff_bricks', pillar: 'basalt_pillar',
      roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'snow_block',
      floor: 'spruce_planks', accent: 'copper_block', glass: 'cyan_glass', glassAlt: 'glass_pane',
      fence: 'spruce_fence', light: 'lantern', carpet: 'carpet_blue', banner: 'banner_gold',
      foliage: 'spruce_leaves', ground: 'snow_block', path: 'cobbled_deepslate',
    },
    {
      stone: 'mossy_cobblestone', stoneAlt: 'cobblestone', stoneStair: 'cobble_stairs', stoneSlab: 'cobble_slab',
      trim: 'stone_bricks', wall: 'stone_bricks', wallAlt: 'mossy_cobblestone', pillar: 'oak_log',
      roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab', roofTrim: 'dark_oak_planks',
      floor: 'oak_planks', accent: 'moss_block', glass: 'glass_pane', glassAlt: 'amber_glass',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_emerald', banner: 'banner_gold',
      foliage: 'oak_leaves', ground: 'moss_block', path: 'gravel',
    },
    {
      stone: 'red_sandstone', stoneAlt: 'mud_bricks', stoneStair: 'mud_brick_stairs', stoneSlab: 'sandstone_slab',
      trim: 'sandstone', wall: 'mud_bricks', wallAlt: 'red_sandstone', pillar: 'stripped_oak_log',
      roof: 'terracotta', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'sandstone',
      floor: 'acacia_planks', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'oak_fence', light: 'lantern', carpet: 'carpet_gold', banner: 'banner_red',
      foliage: 'oak_leaves', ground: 'red_sandstone', path: 'mud_bricks',
    },
    {
      stone: 'stone_bricks', stoneAlt: 'deepslate_bricks', stoneStair: 'stone_brick_stairs', stoneSlab: 'stone_brick_slab',
      trim: 'dark_oak_planks', wall: 'diorite', wallAlt: 'stone_bricks', pillar: 'dark_oak_log',
      roof: 'nether_bricks', roofStair: 'red_nether_stairs', roofSlab: 'dark_oak_slab', roofTrim: 'dark_oak_planks',
      floor: 'spruce_planks', accent: 'gold_block', glass: 'amber_glass', glassAlt: 'glass_pane',
      fence: 'dark_oak_fence', light: 'lantern', carpet: 'carpet_red', banner: 'banner_red',
      foliage: 'spruce_leaves', ground: 'grass_block', path: 'cobblestone',
    },
  ];
  const p = palettes[v % palettes.length];
  const b = makeBuilder(p);

  const cliffY = [6, 8, 6, 5, 7, 6][v];
  const mirror = v % 2 === 1 ? -1 : 1;
  const abbeyX1 = -16;
  const abbeyX2 = 16;
  const abbeyZ1 = -13;
  const abbeyZ2 = 9;

  // Phase 1: Sculpted Stepped Mountain Cliff Crag + Retaining Fortress Buttresses!
  b.phase(1);
  b.groundPad(abbeyX1 - 4, abbeyZ1 - 4, abbeyX2 + 4, abbeyZ2 + 10, 0, p.ground);
  for (let y = 1; y <= cliffY; y++) {
    const shrink = Math.floor((y / cliffY) * 2);
    const lx = abbeyX1 - (cliffY - y > 2 ? 2 : 0) + shrink;
    const hx = abbeyX2 + (cliffY - y > 2 ? 2 : 0) - shrink;
    const lz = abbeyZ1 - (cliffY - y > 2 ? 2 : 0) + shrink;
    const hz = abbeyZ2 + (cliffY - y > 2 ? 2 : 0) - shrink;
    for (let x = lx; x <= hx; x++) {
      for (let z = lz; z <= hz; z++) {
        const isShell = y === cliffY || x === lx || x === hx || z === lz || z === hz;
        if (!isShell) continue;
        b.set(x, y, z, y === cliffY ? p.stone : rng.chance(0.35) ? p.stoneAlt : 'stone', {
          role: 'foundation',
          exteriorWall: true,
        });
      }
    }
  }
  // Dramatic sloped stone cliffside retaining buttresses
  for (let x = abbeyX1 + 3; x <= abbeyX2 - 3; x += 6) {
    for (let y = 1; y <= cliffY + 2; y++) {
      b.set(x, y, abbeyZ2 + 1, p.stone, { role: 'foundation' });
      b.set(x, y, abbeyZ1 - 1, p.stone, { role: 'foundation' });
    }
  }

  // Stepped Cliffside Pilgrimage Approach Staircase climbing up the front crag (z = abbeyZ2+1..abbeyZ2+cliffY+2)
  b.phase(2);
  const stairX = mirror * 3;
  for (let s = 0; s < cliffY; s++) {
    const sz = abbeyZ2 + (cliffY - s) + 1;
    for (let dx = -2; dx <= 2; dx++) {
      b.fill(stairX + dx, 1, sz, stairX + dx, s, sz, p.stone, { phase: 1, role: 'foundation' });
      b.set(stairX + dx, s + 1, sz, p.stoneStair, { phase: 2, facing: 'north', role: 'foundation' });
    }
    b.set(stairX - 3, s + 2, sz, p.fence, { phase: 5, role: 'fence' });
    b.set(stairX + 3, s + 2, sz, p.fence, { phase: 5, role: 'fence' });
  }

  // --- WING A: TALL BELL-GABLE ABBEY CHAPEL ON NORTH-WEST CLIFF EDGE ---
  const chX1 = mirror > 0 ? -14 : 0;
  const chX2 = mirror > 0 ? 0 : 14;
  const chZ1 = -11;
  const chZ2 = -2;
  const chH = 10 + (v % 2) * 2;
  b.phase(2);
  b.fill(chX1 + 1, cliffY, chZ1 + 1, chX2 - 1, cliffY, chZ2 - 1, p.floor, { role: 'floor' });
  b.phase(3);
  b.texturedWallBox(chX1, cliffY + 1, chZ1, chX2, cliffY + chH, chZ2, p.wall, [p.wallAlt], p.pillar, rng, {
    role: 'wall',
  });
  // Tall Gothic Lancet Windows along chapel north & south walls
  for (let x = chX1 + 3; x <= chX2 - 3; x += 3) {
    for (let y = cliffY + 3; y <= cliffY + chH - 2; y++) {
      b.set(x, y, chZ1, p.glass, { role: 'glass', exteriorWall: true });
      b.set(x, y, chZ2, p.glass, { role: 'glass', exteriorWall: true });
    }
  }
  // Small circular chapel rose oculus on outer gable wall
  const chapelEndX = mirror > 0 ? chX1 : chX2;
  const chMidZ = Math.floor((chZ1 + chZ2) / 2);
  for (let dz = -1; dz <= 1; dz++) {
    for (let dy = -1; dy <= 1; dy++) {
      if (Math.abs(dz) + Math.abs(dy) <= 1) {
        b.set(chapelEndX, cliffY + chH - 3 + dy, chMidZ + dz, p.glass, { role: 'glass', exteriorWall: true });
      }
    }
  }
  b.doorway(Math.floor((chX1 + chX2) / 2), cliffY + 1, chZ2, 'south', true, false);

  // Steep Chapel Roof + Iconic Pierced Stone Bell-Gable (Espadaña) with Hanging Abbey Bell!
  b.phase(4);
  b.gabledRoof(chX1, cliffY + chH + 1, chZ1, chX2, chZ2, 'x', 1, false);
  const bellWallX = mirror > 0 ? chX2 : chX1;
  const bellBaseY = cliffY + chH + 5;
  for (let dz = -2; dz <= 2; dz++) {
    for (let dy = 0; dy <= 6; dy++) {
      if (Math.abs(dz) === 2 && dy > 4) continue;
      const isBellHole = dz === 0 && dy >= 1 && dy <= 3;
      if (isBellHole) continue;
      b.set(bellWallX, bellBaseY + dy, chMidZ + dz, p.stone, { role: 'roofTrim', exteriorWall: true });
    }
  }
  b.set(bellWallX, bellBaseY + 7, chMidZ, p.trim, { role: 'roofTrim' });
  b.set(bellWallX, bellBaseY + 3, chMidZ, 'chain', { phase: 5 });
  b.set(bellWallX, bellBaseY + 2, chMidZ, p.accent, { phase: 5, role: 'accent', tip: 'Abbey hanging bell' });

  // --- WING B: CONTIGUOUS COVERED 4-SIDED CLOISTER QUAD & HERB FOUNTAIN GARDEN ---
  const clX1 = mirror > 0 ? -13 : 1;
  const clX2 = mirror > 0 ? -1 : 13;
  const clZ1 = -2;
  const clZ2 = 7;
  b.cloisterWalkway(clX1, clZ1, clX2, clZ2, cliffY, {
    floorMat: p.path,
    postMat: p.fence,
    roofSlab: p.roofSlab,
  });
  // Lush monastic herb garden & central stone fountain inside cloister quad!
  const qMidX = Math.floor((clX1 + clX2) / 2);
  const qMidZ = Math.floor((clZ1 + clZ2) / 2);
  b.phase(1);
  b.fill(clX1 + 2, cliffY, clZ1 + 2, clX2 - 2, cliffY, clZ2 - 2, 'grass_block');
  b.fill(qMidX - 1, cliffY, qMidZ - 1, qMidX + 1, cliffY, qMidZ + 1, p.stone);
  b.set(qMidX, cliffY, qMidZ, 'water', { phase: 2 });
  b.set(qMidX, cliffY + 1, qMidZ, p.fence, { phase: 5 });
  b.set(qMidX, cliffY + 2, qMidZ, p.light, { phase: 5, role: 'light', half: 'bottom' });
  b.phase(5);
  for (const [fx, fz] of [
    [clX1 + 2, clZ1 + 2],
    [clX2 - 2, clZ1 + 2],
    [clX1 + 2, clZ2 - 2],
    [clX2 - 2, clZ2 - 2],
  ]) {
    b.set(fx, cliffY + 1, fz, (fx + fz) % 2 === 0 ? 'flower_blue' : 'flower_gold');
  }

  // --- WING C: CONTIGUOUS SCRIPTORIUM & MONK DORMITORY WING ---
  const scX1 = mirror > 0 ? 0 : -14;
  const scX2 = mirror > 0 ? 14 : 0;
  const scZ1 = -10;
  const scZ2 = 5;
  const scH = 8;
  b.phase(2);
  b.fill(scX1 + 1, cliffY, scZ1 + 1, scX2 - 1, cliffY, scZ2 - 1, p.floor, { role: 'floor' });
  b.fill(scX1 + 1, cliffY + 4, scZ1 + 1, scX2 - 1, cliffY + 4, scZ2 - 1, p.floor, { role: 'floor' });
  b.phase(3);
  b.texturedWallBox(scX1, cliffY + 1, scZ1, scX2, cliffY + scH, scZ2, p.wallAlt, [p.wall], p.pillar, rng, {
    role: 'wall',
  });
  b.doorway(Math.floor((scX1 + scX2) / 2), cliffY + 1, scZ2, 'south', true, false);
  b.recessedWindow(scX1 + 3, cliffY + 5, scZ2, 3, 2, 'x', 'south', { flowerBlock: 'flower_red' });
  b.recessedWindow(scX2 - 5, cliffY + 5, scZ2, 3, 2, 'x', 'south', { flowerBlock: 'flower_gold' });
  b.phase(4);
  b.gabledRoof(scX1, cliffY + scH + 1, scZ1, scX2, scZ2, 'z', 1, false);
  b.chimney(scX2 - 2, cliffY + scH, cliffY + scH + 5, scZ1 + 2);

  // Fortified Abbey Perimeter Battlement Wall along cliff edge
  b.phase(3);
  for (let x = abbeyX1 + 1; x <= abbeyX2 - 1; x++) {
    if (Math.abs(x - stairX) <= 2) continue;
    b.setIfEmpty(x, cliffY + 1, abbeyZ2, p.stone, { role: 'wall' });
    if (x % 2 === 0) b.setIfEmpty(x, cliffY + 2, abbeyZ2, p.stoneSlab, { role: 'roofTrim', half: 'bottom' });
  }

  // Phase 5: Cliffside cypress trees, entry lanterns & mossy vines
  b.phase(5);
  b.lanternPost(stairX - 3, 0, abbeyZ2 + cliffY + 2, 3);
  b.lanternPost(stairX + 3, 0, abbeyZ2 + cliffY + 2, 3);
  buildCypress(b, abbeyX1 - 2, 0, abbeyZ2 + 3, 8, p.foliage);
  buildCypress(b, abbeyX2 + 2, 0, abbeyZ2 + 2, 7, p.foliage);

  // Phase 6: Chapel altar & pews + Scriptorium library & monk dormitory beds
  b.phase(6);
  const chMidX = Math.floor((chX1 + chX2) / 2);
  b.set(mirror > 0 ? chX1 + 2 : chX2 - 2, cliffY + 1, chMidZ, 'enchanting_table');
  for (let x = chX1 + 4; x <= chX2 - 4; x += 2) {
    b.set(x, cliffY + 1, chMidZ - 2, 'chair', { facing: mirror > 0 ? 'west' : 'east' });
    b.set(x, cliffY + 1, chMidZ + 2, 'chair', { facing: mirror > 0 ? 'west' : 'east' });
    b.set(x, cliffY + 1, chMidZ, p.carpet);
  }
  buildChandelier(b, chMidX, cliffY + chH, chMidZ, 3, p.light, 'chain');
  // Scriptorium & Dormitory furnishings
  b.furnishRoom(scX1 + 1, cliffY, scZ1 + 1, scX2 - 1, scZ2 - 1, rng, { bed: false, library: true, table: true });
  b.furnishRoom(scX1 + 1, cliffY + 4, scZ1 + 1, scX2 - 1, scZ2 - 1, rng, { kitchen: false, bed: true });

  return b;
}

// ============================================================================
// PACK 3 MASTER DISPATCHER (78 Monumental & Contiguous Builds)
// ============================================================================
export function generatePack3(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);

  switch (meta.archetype) {
    case 'gothic_cathedral_nave':
      return buildGothicCathedral(meta, rng);
    case 'clocktower_plaza_row':
      return buildClocktowerPlazaRow(meta, rng);
    case 'coastal_lighthouse_keeper':
      return buildCoastalLighthouse(meta, rng);
    case 'medieval_harbor_wharf_row':
      return buildMedievalHarborWharf(meta, rng);
    case 'galleon_warship_docked':
      return buildGalleonWarship(meta, rng);
    case 'arcane_academy_bridge_towers':
      return buildArcaneAcademy(meta, rng);
    case 'dwarven_mountain_gatehouse':
      return buildDwarvenGatehouse(meta, rng);
    case 'japanese_pagoda_temple_complex':
      return buildJapanesePagodaComplex(meta, rng);
    case 'roman_aqueduct_bridge_town':
      return buildRomanAqueductTown(meta, rng);
    case 'colosseum_arena_pavilion':
      return buildColosseumArena(meta, rng);
    case 'steampunk_airship_dock_tower':
      return buildSteampunkAirshipDock(meta, rng);
    case 'desert_bazaar_caravanserai':
      return buildDesertBazaar(meta, rng);
    case 'monastery_cliff_cloister':
      return buildMonasteryCliffCloister(meta, rng);
    default:
      return buildGothicCathedral(meta, rng);
  }
}
