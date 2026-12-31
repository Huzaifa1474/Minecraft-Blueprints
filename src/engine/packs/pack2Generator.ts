import { BlockFacing, BlueprintMeta, BuildPhase, SemanticRole } from '../types';
import { RNG, StyleSpec, VoxelBuilder, createRng } from '../builder';

// ============================================================================
// ARCHITECTURAL HELPERS FOR PACK 2 (GRAND MANSIONS, VILLAS, CASTLES & ESTATES)
// ============================================================================

function clampCoord(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}

function setRole(
  b: VoxelBuilder,
  x: number,
  y: number,
  z: number,
  blockId: string,
  phase: BuildPhase,
  role?: SemanticRole,
  extra: { facing?: BlockFacing; half?: 'bottom' | 'top'; axis?: 'x' | 'y' | 'z'; exteriorWall?: boolean; tip?: string } = {},
) {
  b.set(clampCoord(x, -35, 35), clampCoord(y, -2, 43), clampCoord(z, -35, 35), blockId, {
    phase,
    role,
    ...extra,
  });
}

/**
 * Steep French Mansard Roof with lower steep pitched skirt, projecting dormers,
 * upper flat/hipped crown, and wrought-iron/gold ridge cresting.
 */
function buildMansardRoof(
  b: VoxelBuilder,
  x1: number,
  yEave: number,
  z1: number,
  x2: number,
  z2: number,
  mansardH: number,
  opts: {
    roofBlock: string;
    roofStair: string;
    roofSlab: string;
    trimBlock: string;
    trimSlab: string;
    crestBlock: string;
    dormerWall: string;
    glass: string;
    hasCupola?: boolean;
  },
) {
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minZ = Math.min(z1, z2);
  const maxZ = Math.max(z1, z2);

  // Overhanging eave cornice at yEave
  b.phase(4);
  for (let x = minX - 1; x <= maxX + 1; x++) {
    setRole(b, x, yEave, minZ - 1, opts.trimSlab, 4, 'roofTrim', { half: 'top' });
    setRole(b, x, yEave, maxZ + 1, opts.trimSlab, 4, 'roofTrim', { half: 'top' });
  }
  for (let z = minZ - 1; z <= maxZ + 1; z++) {
    setRole(b, minX - 1, yEave, z, opts.trimSlab, 4, 'roofTrim', { half: 'top' });
    setRole(b, maxX + 1, yEave, z, opts.trimSlab, 4, 'roofTrim', { half: 'top' });
  }

  // Steep mansard skirt layers (1 inset every 2 vertical blocks for classic steep profile)
  let lx = minX;
  let hx = maxX;
  let lz = minZ;
  let hz = maxZ;
  for (let dy = 0; dy < mansardH; dy++) {
    const y = yEave + dy;
    const isStepIn = dy > 0 && dy % 2 === 0;
    if (isStepIn && hx - lx > 4 && hz - lz > 4) {
      lx++;
      hx--;
      lz++;
      hz--;
    }
    for (let x = lx; x <= hx; x++) {
      const mat = dy === mansardH - 1 ? opts.roofStair : opts.roofBlock;
      setRole(b, x, y, lz, mat, 4, 'roof', { facing: 'south', half: 'bottom' });
      setRole(b, x, y, hz, mat, 4, 'roof', { facing: 'north', half: 'bottom' });
    }
    for (let z = lz + 1; z < hz; z++) {
      const mat = dy === mansardH - 1 ? opts.roofStair : opts.roofBlock;
      setRole(b, lx, y, z, mat, 4, 'roof', { facing: 'east', half: 'bottom' });
      setRole(b, hx, y, z, mat, 4, 'roof', { facing: 'west', half: 'bottom' });
    }
    // Corner quoins on mansard ribs
    for (const [cx, cz] of [
      [lx, lz],
      [hx, lz],
      [lx, hz],
      [hx, hz],
    ]) {
      setRole(b, cx, y, cz, opts.trimBlock, 4, 'roofTrim');
    }
  }

  // Upper crown deck + wrought-iron cresting rail
  const yTop = yEave + mansardH;
  b.fill(lx, yTop - 1, lz, hx, yTop - 1, hz, opts.roofBlock, { phase: 4, role: 'roof' });
  for (let x = lx; x <= hx; x++) {
    setRole(b, x, yTop, lz, opts.crestBlock, 5, 'fence');
    setRole(b, x, yTop, hz, opts.crestBlock, 5, 'fence');
  }
  for (let z = lz; z <= hz; z++) {
    setRole(b, lx, yTop, z, opts.crestBlock, 5, 'fence');
    setRole(b, hx, yTop, z, opts.crestBlock, 5, 'fence');
  }

  // Projecting stone dormer windows along front & back mansard faces
  const spanX = maxX - minX;
  const dormerXs: number[] = [];
  if (spanX >= 10) {
    const mid = Math.round((minX + maxX) / 2);
    dormerXs.push(mid);
    if (spanX >= 14) {
      dormerXs.push(minX + 3, maxX - 3);
    }
  }
  for (const dx of dormerXs) {
    for (const [dz, face] of [
      [maxZ, 'south'],
      [minZ, 'north'],
    ] as [number, BlockFacing][]) {
      const outZ = face === 'south' ? 1 : -1;
      // Dormer cheeks & pediment
      setRole(b, dx - 1, yEave + 1, dz, opts.dormerWall, 4, 'wallAlt', { exteriorWall: true });
      setRole(b, dx + 1, yEave + 1, dz, opts.dormerWall, 4, 'wallAlt', { exteriorWall: true });
      setRole(b, dx - 1, yEave + 2, dz, opts.dormerWall, 4, 'wallAlt', { exteriorWall: true });
      setRole(b, dx + 1, yEave + 2, dz, opts.dormerWall, 4, 'wallAlt', { exteriorWall: true });
      setRole(b, dx, yEave + 1, dz, opts.glass, 3, 'glass', { exteriorWall: true });
      setRole(b, dx, yEave + 2, dz, opts.glass, 3, 'glass', { exteriorWall: true });
      // Dormer gable cap
      setRole(b, dx - 1, yEave + 3, dz, opts.trimSlab, 4, 'roofTrim', { half: 'bottom' });
      setRole(b, dx + 1, yEave + 3, dz, opts.trimSlab, 4, 'roofTrim', { half: 'bottom' });
      setRole(b, dx, yEave + 3, dz, opts.trimBlock, 4, 'roofTrim');
      setRole(b, dx, yEave + 4, dz, opts.trimSlab, 4, 'roofTrim', { half: 'bottom' });
      setRole(b, dx, yEave, dz + outZ, opts.trimSlab, 5, 'roofTrim', { half: 'top' });
    }
  }

  // Optional central rooftop cupola / bell lantern
  if (opts.hasCupola && hx - lx >= 4) {
    const cx = Math.round((minX + maxX) / 2);
    const cz = Math.round((minZ + maxZ) / 2);
    b.hollowBox(cx - 2, yTop, cz - 2, cx + 2, yTop + 3, cz + 2, opts.dormerWall, { phase: 4, role: 'wallAlt' });
    for (const [gx, gz] of [
      [cx, cz - 2],
      [cx, cz + 2],
      [cx - 2, cz],
      [cx + 2, cz],
    ]) {
      setRole(b, gx, yTop + 1, gz, opts.glass, 4, 'glass');
      setRole(b, gx, yTop + 2, gz, opts.glass, 4, 'glass');
    }
    b.set(cx, yTop + 2, cz, 'lantern', { phase: 5, role: 'light', half: 'top' });
    buildPointedSpire(b, cx, yTop + 4, cz, 2.4, 5, opts.roofBlock, opts.trimBlock, opts.crestBlock);
  }
}

/**
 * Steep pointed turret needle spire (Château / Victorian Gothic).
 */
function buildPointedSpire(
  b: VoxelBuilder,
  cx: number,
  yBase: number,
  cz: number,
  radius: number,
  height: number,
  roofMat: string,
  trimMat: string,
  finialMat: string,
) {
  b.phase(4);
  for (let dy = 0; dy < height; dy++) {
    const t = dy / Math.max(1, height - 1);
    const r = radius * Math.pow(1 - t, 1.15);
    if (r < 0.65) {
      setRole(b, cx, yBase + dy, cz, trimMat, 4, 'roofTrim');
      setRole(b, cx, yBase + dy + 1, cz, finialMat, 5, 'fence');
      setRole(b, cx, yBase + dy + 2, cz, finialMat, 5, 'fence');
      return;
    }
    const mat = dy === 0 || dy % 3 === 0 ? trimMat : roofMat;
    b.cylinder(cx, yBase + dy, cz, r, 1, mat, r > 1.6, { phase: 4, role: dy === 0 ? 'roofTrim' : 'roof' });
  }
  setRole(b, cx, yBase + height, cz, finialMat, 5, 'fence');
  setRole(b, cx, yBase + height + 1, cz, finialMat, 5, 'fence');
}

/**
 * Sculpted bulbous onion / ribbed dome (Moroccan Palace / Baroque Pavilion / Observatory).
 */
function buildOnionDome(
  b: VoxelBuilder,
  cx: number,
  yBase: number,
  cz: number,
  radius: number,
  height: number,
  domeMat: string,
  ribMat: string,
  finialMat: string,
) {
  b.phase(4);
  for (let dy = 0; dy < height; dy++) {
    const t = dy / Math.max(1, height - 1);
    // Slight bulge at t=0.22 then smooth ogee taper to spire tip
    const profile = t < 0.25 ? 0.92 + Math.sin((t / 0.25) * (Math.PI / 2)) * 0.16 : Math.pow(Math.cos(((t - 0.25) / 0.75) * (Math.PI / 2)), 0.75) * 1.08;
    const r = radius * profile;
    if (r < 0.7) {
      setRole(b, cx, yBase + dy, cz, finialMat, 4, 'accent');
      continue;
    }
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= r + 0.3 && d >= Math.max(0, r - 1.15)) {
          const isRib = Math.abs(dx) === 0 || Math.abs(dz) === 0;
          setRole(b, cx + dx, yBase + dy, cz + dz, isRib ? ribMat : domeMat, 4, isRib ? 'roofTrim' : 'roof');
        }
      }
    }
  }
  setRole(b, cx, yBase + height, cz, finialMat, 5, 'accent');
  setRole(b, cx, yBase + height + 1, cz, 'iron_bars', 5, 'fence');
  setRole(b, cx, yBase + height + 2, cz, finialMat, 5, 'accent');
}

/**
 * Sweeping symmetrical double grand staircase rising along -Z toward entrance landing.
 */
function buildDoubleGrandStair(
  b: VoxelBuilder,
  cx: number,
  yBottom: number,
  yTop: number,
  zLanding: number,
  spread: number,
  stepMat: string,
  stairMat: string,
  railMat: string,
  lightMat: string,
) {
  const steps = Math.max(2, yTop - yBottom);
  // Central elevated entry landing
  b.fill(cx - 2, yBottom, zLanding, cx + 2, yTop - 1, zLanding + 2, stepMat, { phase: 1, role: 'foundation' });
  b.fill(cx - 2, yTop, zLanding, cx + 2, yTop, zLanding + 2, stepMat, { phase: 2, role: 'floor' });
  // Balustrade on front of landing
  for (let x = cx - 2; x <= cx + 2; x++) {
    setRole(b, x, yTop + 1, zLanding + 2, railMat, 5, 'fence');
  }
  setRole(b, cx - 2, yTop + 2, zLanding + 2, lightMat, 5, 'light', { half: 'bottom' });
  setRole(b, cx + 2, yTop + 2, zLanding + 2, lightMat, 5, 'light', { half: 'bottom' });

  // Twin symmetrical sweeping wings curving outward & forward
  for (const side of [-1, 1]) {
    for (let s = 0; s < steps; s++) {
      const y = yTop - s;
      const sx = cx + side * (3 + Math.round((s / steps) * spread));
      const sz = zLanding + 1 + Math.round((s / steps) * (steps + 1));
      for (let w = 0; w <= 1; w++) {
        b.fill(sx, yBottom, sz + w, sx + side, y - 1, sz + w, stepMat, { phase: 1, role: 'foundation' });
        setRole(b, sx, y, sz + w, stairMat, 2, 'foundation', { facing: side > 0 ? 'west' : 'east', half: 'bottom' });
        setRole(b, sx + side, y, sz + w, stepMat, 2, 'floor');
      }
      setRole(b, sx + side, y + 1, sz + 1, railMat, 5, 'fence');
      if (s === steps - 1) {
        setRole(b, sx + side, y + 2, sz + 1, lightMat, 5, 'light', { half: 'bottom' });
      }
    }
  }
}

/**
 * Interior grand chandelier suspended from ceiling.
 */
function buildChandelier(b: VoxelBuilder, cx: number, yCeiling: number, cz: number, lightMat = 'lantern') {
  b.phase(6);
  setRole(b, cx, yCeiling, cz, 'chain', 6);
  setRole(b, cx, yCeiling - 1, cz, 'chain', 6);
  setRole(b, cx, yCeiling - 2, cz, 'gold_block', 6, 'accent');
  for (const [dx, dz] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]) {
    setRole(b, cx + dx, yCeiling - 2, cz + dz, 'iron_bars', 6, 'fence');
    setRole(b, cx + dx, yCeiling - 3, cz + dz, lightMat, 6, 'light', { half: 'top' });
  }
}

/**
 * Interior luxury hearth fireplace with mantel, blazing campfire, and stonework surround.
 */
function buildHearthFireplace(
  b: VoxelBuilder,
  cx: number,
  yFloor: number,
  zWall: number,
  inwardDirZ: 1 | -1,
  stoneMat: string,
  mantelSlab: string,
) {
  b.phase(6);
  const zFront = zWall + inwardDirZ;
  b.fill(cx - 2, yFloor + 1, zWall, cx + 2, yFloor + 4, zWall, stoneMat, { phase: 6, role: 'foundation' });
  b.clear(cx - 1, yFloor + 1, zWall, cx + 1, yFloor + 2, zWall);
  setRole(b, cx, yFloor + 1, zWall, 'campfire', 6);
  setRole(b, cx - 1, yFloor + 1, zFront, 'iron_bars', 6, 'fence');
  setRole(b, cx + 1, yFloor + 1, zFront, 'iron_bars', 6, 'fence');
  for (let x = cx - 2; x <= cx + 2; x++) {
    setRole(b, x, yFloor + 3, zFront, mantelSlab, 6, 'trim', { half: 'bottom' });
  }
  setRole(b, cx, yFloor + 4, zFront, 'painting', 6, undefined, { facing: inwardDirZ > 0 ? 'south' : 'north' });
}

/**
 * Furnishes a multi-zone grand hall / luxury floor with carpets, banquet tables,
 * libraries, bedrooms, enchanting studies, chests, and chandeliers (Phase 6).
 */
function furnishGrandFloor(
  b: VoxelBuilder,
  x1: number,
  yFloor: number,
  z1: number,
  x2: number,
  z2: number,
  yCeiling: number,
  rng: RNG,
  mode: 'banquet' | 'royal_suite' | 'library' | 'modern_lounge' | 'throne',
) {
  b.phase(6);
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minZ = Math.min(z1, z2);
  const maxZ = Math.max(z1, z2);
  const cx = Math.round((minX + maxX) / 2);
  const cz = Math.round((minZ + maxZ) / 2);
  const w = maxX - minX + 1;
  const d = maxZ - minZ + 1;
  const y = yFloor + 1;

  if (w < 4 || d < 4) {
    b.furnishRoom(minX, yFloor, minZ, maxX, maxZ, rng);
    return;
  }

  // Grand central carpet runner
  const rugX1 = Math.max(minX + 1, cx - Math.min(3, Math.floor(w / 3)));
  const rugX2 = Math.min(maxX - 1, cx + Math.min(3, Math.floor(w / 3)));
  const rugZ1 = Math.max(minZ + 1, cz - Math.min(2, Math.floor(d / 3)));
  const rugZ2 = Math.min(maxZ - 1, cz + Math.min(2, Math.floor(d / 3)));
  for (let x = rugX1; x <= rugX2; x++) {
    for (let z = rugZ1; z <= rugZ2; z++) {
      b.setIfEmpty(x, y, z, b.style.carpet, { phase: 6 });
    }
  }

  if (mode === 'banquet') {
    // Long banquet table & flanking chairs
    for (let x = Math.max(minX + 2, cx - 3); x <= Math.min(maxX - 2, cx + 3); x++) {
      setRole(b, x, y, cz, 'table', 6);
      if (cz - 1 > minZ) setRole(b, x, y, cz - 1, 'chair', 6, undefined, { facing: 'south' });
      if (cz + 1 < maxZ) setRole(b, x, y, cz + 1, 'chair', 6, undefined, { facing: 'north' });
    }
    // Side storage, barrels, kitchen corner & banners
    setRole(b, minX, y, minZ, 'furnace', 6, undefined, { facing: 'south' });
    setRole(b, minX + 1, y, minZ, 'crafting_table', 6);
    setRole(b, maxX, y, minZ, 'chest', 6, undefined, { facing: 'south' });
    setRole(b, maxX - 1, y, minZ, 'barrel', 6);
    setRole(b, minX, y + 2, minZ, 'banner_gold', 6);
    setRole(b, maxX, y + 2, minZ, 'banner_red', 6);
  } else if (mode === 'royal_suite') {
    // Canopy royal bed, study desks, bookshelves, chests
    setRole(b, minX + 1, y, minZ + 1, b.style.bed, 6, undefined, { facing: 'north' });
    setRole(b, minX + 2, y, minZ + 1, b.style.bed, 6, undefined, { facing: 'north' });
    setRole(b, minX, y, minZ + 1, 'barrel', 6);
    setRole(b, minX + 3, y, minZ + 1, 'barrel', 6);
    for (let z = minZ + 1; z <= Math.min(maxZ - 1, minZ + 4); z++) {
      setRole(b, maxX, y, z, 'bookshelf', 6);
      setRole(b, maxX, y + 1, z, 'bookshelf', 6);
    }
    setRole(b, maxX - 2, y, minZ + 1, 'chest', 6, undefined, { facing: 'south' });
    setRole(b, maxX - 3, y, minZ + 1, 'chest', 6, undefined, { facing: 'south' });
    setRole(b, cx, y, maxZ - 1, 'table', 6);
    setRole(b, cx - 1, y, maxZ - 1, 'chair', 6, undefined, { facing: 'east' });
  } else if (mode === 'library') {
    // Tall bookshelf alcoves + enchanting table centerpiece
    for (let x = minX; x <= maxX; x++) {
      if (Math.abs(x - cx) > 1) {
        setRole(b, x, y, minZ, 'bookshelf', 6);
        setRole(b, x, y + 1, minZ, 'bookshelf', 6);
      }
    }
    setRole(b, cx, y, cz, 'enchanting_table', 6);
    setRole(b, minX, y, maxZ - 1, 'chest', 6, undefined, { facing: 'east' });
    setRole(b, maxX, y, maxZ - 1, 'anvil', 6);
  } else if (mode === 'modern_lounge') {
    // Contemporary sectional seating, glass coffee table, media hearth, minimalist bar
    for (let x = cx - 2; x <= cx + 2; x++) {
      setRole(b, x, y, minZ + 1, 'quartz_stairs', 6, 'trim', { facing: 'south', half: 'bottom' });
    }
    setRole(b, cx, y, cz, 'table', 6);
    setRole(b, cx - 1, y, cz, 'table', 6);
    setRole(b, minX, y, minZ, 'bookshelf', 6);
    setRole(b, minX, y + 1, minZ, 'bookshelf', 6);
    setRole(b, maxX, y, minZ, 'barrel', 6);
    setRole(b, maxX, y, minZ + 1, 'cauldron', 6);
    setRole(b, maxX, y, minZ + 2, 'crafting_table', 6);
    setRole(b, minX + 1, y, maxZ - 1, b.style.bed, 6, undefined, { facing: 'west' });
  } else {
    // Throne room: raised dais, gilded throne, flanking armor anvils & banners
    b.fill(cx - 2, y, minZ, cx + 2, y, minZ + 2, 'quartz_slab', { phase: 6, half: 'bottom' });
    setRole(b, cx, y + 1, minZ + 1, 'gold_block', 6, 'accent');
    setRole(b, cx, y + 2, minZ, 'banner_gold', 6);
    setRole(b, cx - 2, y + 2, minZ, 'banner_red', 6);
    setRole(b, cx + 2, y + 2, minZ, 'banner_red', 6);
    setRole(b, minX + 1, y, cz, 'anvil', 6);
    setRole(b, maxX - 1, y, cz, 'enchanting_table', 6);
    setRole(b, minX, y, minZ, 'chest', 6, undefined, { facing: 'south' });
    setRole(b, maxX, y, minZ, 'chest', 6, undefined, { facing: 'south' });
  }

  // Lighting
  if (yCeiling - yFloor >= 5) {
    buildChandelier(b, cx, yCeiling, cz, b.style.light);
  } else {
    setRole(b, cx, yCeiling, cz, b.style.light, 6, 'light', { half: 'top' });
    if (w >= 9) {
      setRole(b, minX + 2, yCeiling, cz, b.style.light, 6, 'light', { half: 'top' });
      setRole(b, maxX - 2, yCeiling, cz, b.style.light, 6, 'light', { half: 'top' });
    }
  }
}

/**
 * Formal European hedge parterre garden with central basin or pathway.
 */
function buildFormalGarden(
  b: VoxelBuilder,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  y: number,
  opts: { hedge: string; path: string; flowerA: string; flowerB: string; light: string },
) {
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minZ = Math.min(z1, z2);
  const maxZ = Math.max(z1, z2);
  const cx = Math.round((minX + maxX) / 2);

  b.phase(5);
  // Central axial path
  b.fill(cx - 1, y, minZ, cx + 1, y, maxZ, opts.path, { phase: 1, role: 'path' });
  // Flanking clipped boxwood parterre beds
  for (const side of [-1, 1]) {
    const bx1 = side < 0 ? minX + 1 : cx + 3;
    const bx2 = side < 0 ? cx - 3 : maxX - 1;
    if (bx2 - bx1 < 2 || maxZ - minZ < 3) continue;
    for (let x = bx1; x <= bx2; x++) {
      for (let z = minZ + 1; z <= maxZ - 1; z++) {
        const edge = x === bx1 || x === bx2 || z === minZ + 1 || z === maxZ - 1;
        if (edge) {
          setRole(b, x, y + 1, z, opts.hedge, 5, 'foliage');
        } else {
          setRole(b, x, y + 1, z, (x + z) % 2 === 0 ? opts.flowerA : opts.flowerB, 5);
        }
      }
    }
    // Corner topiary lantern posts
    b.lanternPost(side < 0 ? cx - 2 : cx + 2, y, maxZ, 2);
  }
}

/**
 * Tiered stone/quartz plaza fountain.
 */
function buildCourtyardFountain(
  b: VoxelBuilder,
  cx: number,
  yBase: number,
  cz: number,
  radius: number,
  rimMat: string,
  slabMat: string,
  lightMat: string,
) {
  b.phase(5);
  b.circleFloor(cx, yBase, cz, radius, rimMat, { phase: 1, role: 'foundation' });
  b.circleFloor(cx, yBase + 1, cz, radius, rimMat, { phase: 5, role: 'trim' });
  b.circleFloor(cx, yBase + 1, cz, Math.max(1.2, radius - 1), 'water', { phase: 5 });
  // Center spire jet
  b.fill(cx, yBase + 1, cz, cx, yBase + 4, cz, rimMat, { phase: 5, role: 'pillar' });
  setRole(b, cx, yBase + 3, cz, lightMat, 5, 'light');
  for (const [dx, dz] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ]) {
    setRole(b, cx + dx, yBase + 3, cz + dz, slabMat, 5, 'trim', { half: 'top' });
    setRole(b, cx + dx, yBase + 2, cz + dz, 'water', 5);
  }
  setRole(b, cx, yBase + 5, cz, 'water', 5);
}

/**
 * Battered Japanese Ishigaki fortress stone base (flared skirt widening downward).
 */
function buildIshigakiBase(
  b: VoxelBuilder,
  cx: number,
  cz: number,
  topHalfW: number,
  topHalfD: number,
  yBottom: number,
  yTop: number,
  stoneMat: string,
  altMat: string,
  quoinMat: string,
  rng: RNG,
) {
  b.phase(1);
  const h = Math.max(1, yTop - yBottom);
  for (let y = yBottom; y <= yTop; y++) {
    const frac = (yTop - y) / h; // 0 at top, 1 at bottom
    const flare = Math.round(frac * frac * 3.2);
    const lx = cx - topHalfW - flare;
    const hx = cx + topHalfW + flare;
    const lz = cz - topHalfD - flare;
    const hz = cz + topHalfD + flare;
    for (let x = lx; x <= hx; x++) {
      for (let z = lz; z <= hz; z++) {
        const onEdge = x === lx || x === hx || z === lz || z === hz;
        if (!onEdge && y < yTop) continue;
        const isCorner = (x <= lx + 1 || x >= hx - 1) && (z <= lz + 1 || z >= hz - 1);
        const mat = isCorner ? quoinMat : rng.chance(0.28) ? altMat : stoneMat;
        setRole(b, x, y, z, mat, 1, 'foundation', { exteriorWall: onEdge });
      }
    }
  }
}

/**
 * Sweeping Japanese upturned eave tier with curved corners and optional gold shachihoko finials.
 */
function buildJapaneseEave(
  b: VoxelBuilder,
  x1: number,
  yEave: number,
  z1: number,
  x2: number,
  z2: number,
  flare: number,
  roofMat: string,
  stairMat: string,
  slabMat: string,
  trimMat: string,
  goldTips: boolean,
) {
  b.phase(4);
  const lx = Math.min(x1, x2) - flare;
  const hx = Math.max(x1, x2) + flare;
  const lz = Math.min(z1, z2) - flare;
  const hz = Math.max(z1, z2) + flare;

  // Wide flared lower slab ring
  for (let x = lx; x <= hx; x++) {
    setRole(b, x, yEave, lz, slabMat, 4, 'roof', { half: 'bottom' });
    setRole(b, x, yEave, hz, slabMat, 4, 'roof', { half: 'bottom' });
  }
  for (let z = lz; z <= hz; z++) {
    setRole(b, lx, yEave, z, slabMat, 4, 'roof', { half: 'bottom' });
    setRole(b, hx, yEave, z, slabMat, 4, 'roof', { half: 'bottom' });
  }

  // Stepped inner roof collar
  for (let step = 1; step <= flare; step++) {
    const sx1 = lx + step;
    const sx2 = hx - step;
    const sz1 = lz + step;
    const sz2 = hz - step;
    if (sx1 >= sx2 || sz1 >= sz2) break;
    for (let x = sx1; x <= sx2; x++) {
      setRole(b, x, yEave + step, sz1, stairMat, 4, 'roof', { facing: 'south', half: 'bottom' });
      setRole(b, x, yEave + step, sz2, stairMat, 4, 'roof', { facing: 'north', half: 'bottom' });
    }
    for (let z = sz1 + 1; z < sz2; z++) {
      setRole(b, sx1, yEave + step, z, stairMat, 4, 'roof', { facing: 'east', half: 'bottom' });
      setRole(b, sx2, yEave + step, z, stairMat, 4, 'roof', { facing: 'west', half: 'bottom' });
    }
    // Corner hip blocks
    for (const [cx, cz] of [
      [sx1, sz1],
      [sx2, sz1],
      [sx1, sz2],
      [sx2, sz2],
    ]) {
      setRole(b, cx, yEave + step, cz, roofMat, 4, 'roof');
    }
  }

  // Upturned winged corners
  for (const [cx, cz] of [
    [lx, lz],
    [hx, lz],
    [lx, hz],
    [hx, hz],
  ]) {
    setRole(b, cx, yEave, cz, trimMat, 4, 'roofTrim');
    setRole(b, cx, yEave + 1, cz, goldTips ? 'gold_block' : trimMat, 4, 'roofTrim');
    setRole(b, cx, yEave + 2, cz, slabMat, 4, 'roofTrim', { half: 'bottom' });
  }
}

/**
 * Sculpted floating sky-island underside with organic jagged rocky stalactite base.
 */
function buildSkyIslandMass(
  b: VoxelBuilder,
  cx: number,
  cz: number,
  yTop: number,
  radius: number,
  depth: number,
  rng: RNG,
  topMat: string,
  subMat: string,
  rockMat: string,
  altRock: string,
) {
  b.phase(1);
  for (let dy = 0; dy <= depth; dy++) {
    const y = yTop - dy;
    const t = dy / Math.max(1, depth);
    // Broad lush crown tapering sharply into craggy spire tip
    const baseR = radius * Math.pow(1 - t, 0.72);
    const ri = Math.ceil(baseR + 1);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const angle = Math.atan2(dz, dx);
        const ripple = Math.sin(angle * 3 + cx * 0.4) * 0.14 + Math.cos(angle * 5 - cz * 0.3) * 0.09;
        const rHere = baseR * (1 + ripple * (0.4 + t * 0.6));
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= rHere) {
          let mat = rockMat;
          if (dy === 0) mat = topMat;
          else if (dy === 1) mat = subMat;
          else if (rng.chance(0.32)) mat = altRock;
          setRole(b, cx + dx, y, cz + dz, mat, 1, dy === 0 ? undefined : 'foundation');
        }
      }
    }
  }
}

// ============================================================================
// MAIN PACK 2 GENERATOR (13 ARCHETYPES × 6 STRUCTURALLY DISTINCT VARIANTS)
// ============================================================================

export function generatePack2(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const arch = meta.archetype;
  const v = Number(meta.params.variant ?? 0);

  // ==========================================================================
  // 1. FRENCH CHATEAU MANSARD
  // ==========================================================================
  if (arch === 'french_chateau_mansard') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'diorite', wallAlt: 'white_terracotta', trim: 'quartz_block', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'quartz_block', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab', floor: 'oak_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'iron_bars', path: 'gravel', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'grass_block' },
      { foundation: 'cut_sandstone', foundationStair: 'sandstone_stairs', foundationSlab: 'sandstone_slab', wall: 'sandstone', wallAlt: 'cut_sandstone', trim: 'white_concrete', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'deepslate_bricks', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'sandstone', roofTrimStair: 'sandstone_stairs', roofTrimSlab: 'sandstone_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'stone_wall', path: 'sandstone', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'grass_block' },
      { foundation: 'andesite', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'quartz_block', wallAlt: 'diorite', trim: 'quartz_pillar', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'quartz_block', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'cyan_glass', fence: 'iron_bars', path: 'quartz_block', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_blue', ground: 'grass_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'bricks', wallAlt: 'white_terracotta', trim: 'quartz_block', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'quartz_block', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab', floor: 'dark_oak_planks', accent: 'bricks', glass: 'glass_pane', fence: 'iron_bars', path: 'gravel', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'grass_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'diorite', wallAlt: 'quartz_block', trim: 'cherry_planks', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'cherry_planks', roofTrimStair: 'cherry_stairs', roofTrimSlab: 'cherry_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'cherry_fence', path: 'diorite', foliage: 'cherry_leaves', light: 'lantern', carpet: 'carpet_cream', ground: 'grass_block' },
      { foundation: 'cobbled_deepslate', foundationStair: 'deepslate_stairs', foundationSlab: 'deepslate_slab', wall: 'tuff_bricks', wallAlt: 'andesite', trim: 'deepslate_bricks', trimSlab: 'deepslate_slab', pillar: 'basalt_pillar', roof: 'blackstone_bricks', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab', roofTrim: 'copper_block', roofTrimStair: 'copper_stairs', roofTrimSlab: 'copper_slab', floor: 'dark_oak_planks', accent: 'gold_block', glass: 'tinted_glass', fence: 'iron_bars', path: 'cobbled_deepslate', foliage: 'spruce_leaves', light: 'soul_lantern', carpet: 'carpet_red', ground: 'grass_block' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const bodyW = Number(meta.params.bodyW || 18);
    const bodyD = Number(meta.params.bodyD || 10);
    const hw = Math.floor(bodyW / 2);
    const hd = Math.floor(bodyD / 2);
    const turretMode = String(meta.params.turretMode || 'front');
    const turretR = Number(meta.params.turretR || 3);
    const mansardH = Number(meta.params.mansardH || 6);
    const hasCupola = Boolean(meta.params.cupola);
    const stairStyle = String(meta.params.stairStyle || 'double_curve');

    // Phase 1: Estate ground pad, elevated masonry plinth & formal courtyard
    b.phase(1);
    b.groundPad(-hw - 7, -hd - 6, hw + 7, hd + 12, 0);
    b.fill(-hw, 1, -hd, hw, 3, hd, b.style.foundation, { role: 'foundation' });
    b.clear(-hw + 1, 2, -hd + 1, hw - 1, 3, hd - 1);
    // Projecting central front pavilion plinth
    b.fill(-4, 1, hd, 4, 3, hd + 2, b.style.foundation, { role: 'foundation' });

    // Phase 2: Piano nobile floor (y=3), upper ballroom floor (y=9), attic floor (y=14)
    b.phase(2);
    b.fill(-hw + 1, 3, -hd + 1, hw - 1, 3, hd - 1, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, 9, -hd + 1, hw - 1, 9, hd - 1, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, 14, -hd + 1, hw - 1, 14, hd - 1, b.style.floor, { role: 'floor' });
    // Interior grand staircase connecting floor 1 to floor 2
    for (let s = 0; s < 6; s++) {
      b.fill(-1, 4 + s, -hd + 2 + s, 1, 4 + s, -hd + 2 + s, b.style.foundationStair || 'quartz_stairs', {
        phase: 2,
        facing: 'south',
        half: 'bottom',
      });
    }
    b.clear(-1, 9, -hd + 2, 1, 11, -hd + 6);

    // Sweeping exterior grand stair variations
    if (stairStyle === 'terrace_pool') {
      buildDoubleGrandStair(b, 0, 1, 3, hd + 2, 5, b.style.trim, b.style.foundationStair || 'quartz_stairs', b.style.fence, b.style.light);
      b.fill(-4, 0, hd + 5, 4, 0, hd + 10, 'water', { phase: 2 });
      b.hollowBox(-5, 1, hd + 4, 5, 1, hd + 11, b.style.trimSlab || 'quartz_slab', { phase: 5, half: 'bottom' });
    } else if (stairStyle === 'bridge_entry') {
      b.fill(-hw - 5, 0, hd + 3, hw + 5, 0, hd + 7, 'water', { phase: 1 });
      b.archBridge(-3, 3, 3, hd + 5, 2, 2, { stoneMat: b.style.foundation, deckMat: b.style.trim, covered: false });
      b.fill(-2, 1, hd + 8, 2, 3, hd + 8, b.style.foundation, { phase: 1 });
      for (let s = 0; s < 3; s++) {
        b.fill(-2, 3 - s, hd + 8 + s, 2, 3 - s, hd + 8 + s, b.style.foundationStair || 'stone_brick_stairs', { phase: 2, facing: 'north' });
      }
    } else {
      buildDoubleGrandStair(b, 0, 1, 3, hd + 2, stairStyle === 'grand_split' ? 6 : 4, b.style.trim, b.style.foundationStair || 'stone_brick_stairs', b.style.fence, b.style.light);
    }

    // Phase 3: Textured limestone walls, cornice stringcourses, pilasters & tall French windows
    b.phase(3);
    b.texturedWallBox(-hw, 4, -hd, hw, 14, hd, b.style.wall, [b.style.wallAlt], b.style.pillar, rng, { role: 'wall' });
    // Central frontispiece projection
    b.hollowBox(-4, 4, hd, 4, 15, hd + 2, b.style.wallAlt, { phase: 3, role: 'wallAlt', exteriorWall: true });
    b.clear(-3, 4, hd, 3, 13, hd);
    // Horizontal stringcourse bands
    for (let x = -hw - 1; x <= hw + 1; x++) {
      setRole(b, x, 9, hd, b.style.trim, 3, 'trim', { exteriorWall: true });
      setRole(b, x, 9, -hd, b.style.trim, 3, 'trim', { exteriorWall: true });
      setRole(b, x, 14, hd, b.style.trim, 3, 'trim', { exteriorWall: true });
      setRole(b, x, 14, -hd, b.style.trim, 3, 'trim', { exteriorWall: true });
    }
    // Grand double arched entrance doors
    b.doorway(-1, 4, hd + 2, 'south', true, false);
    b.doorway(1, 4, hd + 2, 'south', true, false);
    setRole(b, 0, 4, hd + 2, b.style.pillar, 3, 'pillar');
    setRole(b, 0, 5, hd + 2, b.style.pillar, 3, 'pillar');
    setRole(b, 0, 6, hd + 2, b.style.accent, 3, 'accent');
    // Central tall balcony window above door
    b.recessedWindow(-1, 10, hd + 2, 3, 3, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'quartz_stairs', withPlanter: true, flowerBlock: 'flower_red' });

    // Rhythm of tall symmetrical French casement windows on front and rear
    for (const wx of [-hw + 3, -hw + 6, hw - 4, hw - 7]) {
      if (Math.abs(wx) <= 4) continue;
      b.recessedWindow(wx, 5, hd, 2, 3, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'quartz_stairs', flowerBlock: 'flower_blue' });
      b.recessedWindow(wx, 10, hd, 2, 3, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'quartz_stairs', flowerBlock: 'flower_gold' });
      b.recessedWindow(wx, 5, -hd, 2, 3, 'x', 'north', { sillBlock: b.style.roofTrimStair || 'quartz_stairs', withPlanter: false });
      b.recessedWindow(wx, 10, -hd, 2, 3, 'x', 'north', { sillBlock: b.style.roofTrimStair || 'quartz_stairs', withPlanter: false });
    }

    // Cylindrical corner turrets with conical needle spires
    const turretCoords: [number, number][] =
      turretMode === 'four'
        ? [
            [-hw, hd],
            [hw, hd],
            [-hw, -hd],
            [hw, -hd],
          ]
        : turretMode === 'rear'
        ? [
            [-hw, -hd],
            [hw, -hd],
          ]
        : [
            [-hw, hd],
            [hw, hd],
          ];
    const turretTopY = turretMode === 'tall_front' ? 18 : 16;
    for (const [tx, tz] of turretCoords) {
      b.cylinder(tx, 1, tz, turretR, 3, b.style.foundation, false, { phase: 1, role: 'foundation' });
      b.cylinder(tx, 4, tz, turretR, turretTopY - 4, b.style.wall, true, { phase: 3, role: 'wall', exteriorWall: true });
      // Corbelled ring & turret windows
      b.cylinder(tx, turretTopY, tz, turretR + 0.5, 1, b.style.trim, true, { phase: 4, role: 'roofTrim' });
      const outZ = tz > 0 ? Math.round(turretR) : -Math.round(turretR);
      setRole(b, tx, 6, tz + outZ, b.style.glass, 3, 'glass', { exteriorWall: true });
      setRole(b, tx, 7, tz + outZ, b.style.glass, 3, 'glass', { exteriorWall: true });
      setRole(b, tx, 11, tz + outZ, b.style.glass, 3, 'glass', { exteriorWall: true });
      setRole(b, tx, 12, tz + outZ, b.style.glass, 3, 'glass', { exteriorWall: true });
      // Conical spire
      buildPointedSpire(b, tx, turretTopY + 1, tz, turretR + 0.6, 9, b.style.roof, b.style.roofTrim, b.style.fence);
    }

    // Phase 4: Steep Mansard roof over main body + frontispiece crown
    buildMansardRoof(b, -hw, 15, -hd, hw, hd, mansardH, {
      roofBlock: b.style.roof,
      roofStair: b.style.roofStair,
      roofSlab: b.style.roofSlab,
      trimBlock: b.style.roofTrim,
      trimSlab: b.style.roofTrimSlab || b.style.roofSlab,
      crestBlock: b.style.fence,
      dormerWall: b.style.wallAlt,
      glass: b.style.glass,
      hasCupola,
    });
    // Frontispiece steep mansard crown
    buildMansardRoof(b, -4, 16, hd - 1, 4, hd + 2, 4, {
      roofBlock: b.style.roof,
      roofStair: b.style.roofStair,
      roofSlab: b.style.roofSlab,
      trimBlock: b.style.accent,
      trimSlab: b.style.roofTrimSlab || b.style.roofSlab,
      crestBlock: b.style.fence,
      dormerWall: b.style.wallAlt,
      glass: b.style.glass,
      hasCupola: false,
    });

    // Phase 5: Formal parterre gardens, chimneys, cypress trees & gate lanterns
    b.chimney(-hw + 3, 14, 15 + mansardH + 3, -hd + 1);
    b.chimney(hw - 3, 14, 15 + mansardH + 3, -hd + 1);
    buildFormalGarden(b, -hw - 4, hd + 4, hw + 4, hd + 11, 0, {
      hedge: b.style.foliage,
      path: b.style.path,
      flowerA: 'flower_red',
      flowerB: 'flower_gold',
      light: b.style.light,
    });
    b.tree(-hw - 5, 0, -hd - 2, 6, b.style.foliage, v === 4 ? 'cherry' : 'oak');
    b.tree(hw + 5, 0, -hd - 2, 6, b.style.foliage, v === 4 ? 'cherry' : 'oak');

    // Phase 6: Grand ballroom, royal suites & hearth
    furnishGrandFloor(b, -hw + 2, 3, -hd + 2, hw - 2, hd - 2, 8, rng, 'banquet');
    buildHearthFireplace(b, 0, 3, -hd + 1, 1, b.style.foundation, b.style.trimSlab || 'quartz_slab');
    furnishGrandFloor(b, -hw + 2, 9, -hd + 2, hw - 2, hd - 2, 13, rng, 'royal_suite');
    return b;
  }

  // ==========================================================================
  // 2. VICTORIAN GOTHIC MANOR
  // ==========================================================================
  if (arch === 'victorian_gothic_manor') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'cobbled_deepslate', foundationStair: 'deepslate_stairs', foundationSlab: 'deepslate_slab', wall: 'deepslate_bricks', wallAlt: 'tuff_bricks', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'stone_bricks', roofTrimStair: 'stone_brick_stairs', roofTrimSlab: 'stone_brick_slab', floor: 'dark_oak_planks', accent: 'iron_bars', glass: 'tinted_glass', fence: 'iron_bars', path: 'gravel', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'grass_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'bricks', wallAlt: 'red_terracotta', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'white_terracotta', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab', floor: 'spruce_planks', accent: 'bricks', glass: 'glass_pane', fence: 'dark_oak_fence', path: 'cobblestone', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'grass_block' },
      { foundation: 'mossy_cobblestone', foundationStair: 'cobble_stairs', foundationSlab: 'cobble_slab', wall: 'dark_oak_planks', wallAlt: 'spruce_planks', trim: 'stripped_spruce_log', trimSlab: 'spruce_slab', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab', floor: 'spruce_planks', accent: 'mossy_cobblestone', glass: 'glass_pane', fence: 'dark_oak_fence', path: 'gravel', foliage: 'spruce_leaves', light: 'soul_lantern', carpet: 'carpet_emerald', ground: 'moss_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'andesite', wallAlt: 'stone_bricks', trim: 'copper_block', trimSlab: 'copper_slab', pillar: 'basalt_pillar', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'deepslate_bricks', roofTrimStair: 'deepslate_stairs', roofTrimSlab: 'deepslate_slab', floor: 'oak_planks', accent: 'gold_block', glass: 'amber_glass', fence: 'iron_bars', path: 'stone_bricks', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_blue', ground: 'grass_block' },
      { foundation: 'cobbled_deepslate', foundationStair: 'deepslate_stairs', foundationSlab: 'deepslate_slab', wall: 'diorite', wallAlt: 'white_concrete', trim: 'spruce_planks', trimSlab: 'spruce_slab', pillar: 'spruce_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'snow_block', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab', floor: 'spruce_planks', accent: 'stone_bricks', glass: 'glass_pane', fence: 'spruce_fence', path: 'gravel', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'snow_block' },
      { foundation: 'blackstone_bricks', foundationStair: 'blackstone_stairs', foundationSlab: 'blackstone_slab', wall: 'blackstone_bricks', wallAlt: 'nether_bricks', trim: 'crimson_planks', trimSlab: 'crimson_slab', pillar: 'crimson_stem', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'crimson_planks', roofTrimStair: 'crimson_stairs', roofTrimSlab: 'crimson_slab', floor: 'dark_oak_planks', accent: 'obsidian', glass: 'tinted_glass', fence: 'iron_bars', path: 'blackstone_bricks', foliage: 'spruce_leaves', light: 'soul_lantern', carpet: 'carpet_red', ground: 'moss_block' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const side = Number(meta.params.wingSide || 1);
    const mainW = Number(meta.params.mainW || 14);
    const mainD = Number(meta.params.mainD || 10);
    const towerH = Number(meta.params.towerH || 20);
    const towerR = Number(meta.params.towerR || 3);
    const secondSpire = Boolean(meta.params.secondSpire);
    const hw = Math.floor(mainW / 2);
    const hd = Math.floor(mainD / 2);

    // Phase 1: Elevated gothic manor stonework plinth & wrap-porch foundation
    b.phase(1);
    b.groundPad(-hw - 8, -hd - 7, hw + 8, hd + 10, 0);
    b.fill(-hw, 1, -hd, hw, 2, hd, b.style.foundation, { role: 'foundation' });
    // Asymmetrical cross wing projecting forward on `side`
    const wx1 = side > 0 ? 1 : -hw - 4;
    const wx2 = side > 0 ? hw + 4 : -1;
    b.fill(wx1, 1, -hd + 2, wx2, 2, hd + 4, b.style.foundation, { role: 'foundation' });

    // Phase 2: Wrap-around gingerbread veranda + 2 main floors + attic
    b.phase(2);
    b.fill(-hw + 1, 2, -hd + 1, hw - 1, 2, hd - 1, b.style.floor, { role: 'floor' });
    b.fill(wx1 + 1, 2, -hd + 3, wx2 - 1, 2, hd + 3, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, 7, -hd + 1, hw - 1, 7, hd - 1, b.style.floor, { role: 'floor' });
    b.fill(wx1 + 1, 7, -hd + 3, wx2 - 1, 7, hd + 3, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, 12, -hd + 1, hw - 1, 12, hd - 1, b.style.floor, { role: 'floor' });

    // Wrap-around porch along front & non-wing side
    const px1 = side > 0 ? -hw - 3 : -hw - 3;
    const px2 = side > 0 ? 1 : hw + 3;
    b.fill(px1, 2, hd, px2, 2, hd + 3, b.style.trim, { phase: 2, role: 'floor' });
    const sidePx = side > 0 ? -hw - 3 : hw + 1;
    b.fill(sidePx, 2, -hd + 1, sidePx + 2, 2, hd + 3, b.style.trim, { phase: 2, role: 'floor' });
    // Front porch stairs
    const entryX = side > 0 ? -3 : 3;
    b.fill(entryX - 1, 1, hd + 4, entryX + 1, 1, hd + 5, b.style.foundation, { phase: 1 });
    b.fill(entryX - 1, 2, hd + 4, entryX + 1, 2, hd + 4, b.style.foundationStair || 'stone_brick_stairs', { phase: 2, facing: 'north' });

    // Phase 3: Textured Victorian walls + projecting bay windows + tall needle tower
    b.phase(3);
    b.texturedWallBox(-hw, 3, -hd, hw, 12, hd, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.texturedWallBox(wx1, 3, -hd + 2, wx2, 13, hd + 4, b.style.wallAlt, [b.style.wall], b.style.pillar, rng);
    // Open interior passage between main hall and wing
    b.clear(side > 0 ? 1 : -1, 3, -hd + 3, side > 0 ? 1 : -1, 11, hd - 2);

    // Grand Victorian doorway
    b.doorway(entryX, 3, hd, 'south', true, false);
    // Multi-facet bay window on projecting wing front
    const bayCx = Math.round((wx1 + wx2) / 2);
    b.hollowBox(bayCx - 2, 3, hd + 4, bayCx + 2, 11, hd + 6, b.style.wall, { phase: 3, role: 'wall', exteriorWall: true });
    b.clear(bayCx - 1, 3, hd + 4, bayCx + 1, 11, hd + 4);
    b.recessedWindow(bayCx - 1, 4, hd + 6, 3, 2, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'stone_brick_stairs', withShutters: true });
    b.recessedWindow(bayCx - 1, 8, hd + 6, 3, 2, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'stone_brick_stairs', withShutters: true });
    b.hipRoof(bayCx - 2, 12, hd + 4, bayCx + 2, hd + 6, 0);

    // Side bay window
    const sideBayX = side > 0 ? wx2 : wx1;
    b.recessedWindow(sideBayX, 4, 0, 3, 2, 'z', side > 0 ? 'east' : 'west', { sillBlock: b.style.roofTrimStair || 'stone_brick_stairs' });
    b.recessedWindow(sideBayX, 8, 0, 3, 2, 'z', side > 0 ? 'east' : 'west', { sillBlock: b.style.roofTrimStair || 'stone_brick_stairs' });
    // Upper gothic front windows
    b.recessedWindow(entryX - 1, 8, hd, 3, 2, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'stone_brick_stairs', flowerBlock: 'flower_red' });

    // Primary octagonal needle-spire Gothic tower
    const tx = side > 0 ? -hw : hw;
    const tz = hd;
    b.cylinder(tx, 1, tz, towerR, 2, b.style.foundation, false, { phase: 1, role: 'foundation' });
    b.cylinder(tx, 3, tz, towerR, towerH - 6, b.style.wall, true, { phase: 3, role: 'wall', exteriorWall: true });
    // Gothic lancet tower windows & corbel crown
    for (const wy of [5, 9, 13, towerH - 5]) {
      if (wy < towerH - 3) {
        setRole(b, tx, wy, tz + Math.round(towerR), b.style.glass, 3, 'glass', { exteriorWall: true });
        setRole(b, tx, wy + 1, tz + Math.round(towerR), b.style.glass, 3, 'glass', { exteriorWall: true });
        setRole(b, tx + (side > 0 ? -Math.round(towerR) : Math.round(towerR)), wy, tz, b.style.glass, 3, 'glass', { exteriorWall: true });
      }
    }
    b.cylinder(tx, towerH - 3, tz, towerR + 0.6, 1, b.style.trim, true, { phase: 4, role: 'roofTrim' });
    buildPointedSpire(b, tx, towerH - 2, tz, towerR + 0.7, 11, b.style.roof, b.style.roofTrim, 'iron_bars');

    // Optional secondary rear clock/bell turret
    if (secondSpire) {
      const stx = side > 0 ? wx2 : wx1;
      const stz = -hd + 2;
      b.cylinder(stx, 1, stz, 2.5, 2, b.style.foundation, false, { phase: 1 });
      b.cylinder(stx, 3, stz, 2.5, 13, b.style.wallAlt, true, { phase: 3, exteriorWall: true });
      buildPointedSpire(b, stx, 16, stz, 3, 8, b.style.roof, b.style.roofTrim, 'iron_bars');
    }

    // Phase 4: Steep cross-gabled Victorian roofs + iron cresting + porch awning
    b.gabledRoof(-hw, 13, -hd, hw, hd, 'x', 1, true);
    b.gabledRoof(wx1, 14, -hd + 2, wx2, hd + 4, 'z', 1, true);
    // Decorative wrought-iron roof ridge cresting
    for (let x = -hw + 2; x <= hw - 2; x += 2) {
      setRole(b, x, 13 + Math.ceil(mainD / 2) + 2, 0, 'iron_bars', 5, 'fence');
    }
    // Porch awning & spindle posts
    b.fill(px1, 6, hd + 1, px2, 6, hd + 3, b.style.roofSlab, { phase: 4, role: 'roof', half: 'bottom' });
    b.fill(sidePx, 6, -hd + 1, sidePx + 2, 6, hd + 3, b.style.roofSlab, { phase: 4, role: 'roof', half: 'bottom' });

    // Phase 5: Gingerbread railings, tall Gothic chimneys, wrought-iron perimeter fence & gnarled trees
    b.phase(5);
    for (let x = px1; x <= px2; x++) {
      if (Math.abs(x - entryX) > 1) setRole(b, x, 3, hd + 3, b.style.fence, 5, 'fence');
      if ((x - px1) % 3 === 0) {
        b.fill(x, 3, hd + 3, x, 5, hd + 3, b.style.fence, { phase: 5, role: 'fence' });
      }
    }
    for (let z = -hd + 1; z <= hd + 3; z++) {
      const fx = side > 0 ? -hw - 3 : hw + 3;
      setRole(b, fx, 3, z, b.style.fence, 5, 'fence');
      if (z % 3 === 0) b.fill(fx, 3, z, fx, 5, z, b.style.fence, { phase: 5, role: 'fence' });
    }
    b.chimney(side > 0 ? hw - 2 : -hw + 2, 12, 24, -hd + 1);
    b.chimney(bayCx, 13, 23, -hd + 3);
    // Front wrought-iron yard fence & gate pillars
    for (let x = -hw - 5; x <= hw + 5; x++) {
      if (Math.abs(x - entryX) <= 2) continue;
      setRole(b, x, 1, hd + 9, x % 4 === 0 ? b.style.foundation : 'iron_bars', 5, 'fence');
    }
    b.lanternPost(entryX - 2, 0, hd + 9, 3);
    b.lanternPost(entryX + 2, 0, hd + 9, 3);
    b.fill(entryX - 1, 0, hd + 5, entryX + 1, 0, hd + 10, b.style.path, { phase: 1, role: 'path' });
    b.tree(side > 0 ? -hw - 6 : hw + 6, 0, hd + 6, 6, b.style.foliage, 'spruce');
    b.tree(side > 0 ? hw + 6 : -hw - 6, 0, -hd - 3, 7, b.style.foliage, 'spruce');

    // Phase 6: Gothic parlor, library, hearth & upstairs bedroom suite
    furnishGrandFloor(b, -hw + 2, 2, -hd + 2, hw - 2, hd - 2, 6, rng, 'library');
    buildHearthFireplace(b, 0, 2, -hd + 1, 1, b.style.foundation, b.style.trimSlab || 'dark_oak_slab');
    furnishGrandFloor(b, -hw + 2, 7, -hd + 2, hw - 2, hd - 2, 11, rng, 'royal_suite');
    return b;
  }

  // ==========================================================================
  // 3. CLIFF CANTILEVER PALACE
  // ==========================================================================
  if (arch === 'cliff_cantilever_palace') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'basalt_pillar', wall: 'gray_concrete', wallAlt: 'white_concrete', trim: 'stripped_spruce_log', trimSlab: 'spruce_slab', pillar: 'basalt_pillar', roof: 'gray_concrete', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'white_concrete', roofTrimSlab: 'quartz_slab', floor: 'dark_oak_planks', accent: 'sea_lantern', glass: 'tinted_glass', fence: 'iron_bars', path: 'andesite', foliage: 'azalea_leaves', light: 'sea_lantern', carpet: 'carpet_cream', ground: 'stone' },
      { foundation: 'cobbled_deepslate', wall: 'white_concrete', wallAlt: 'light_gray_concrete', trim: 'quartz_block', trimSlab: 'quartz_slab', pillar: 'basalt_pillar', roof: 'white_concrete', roofStair: 'quartz_stairs', roofSlab: 'quartz_slab', roofTrim: 'gray_concrete', roofTrimSlab: 'deepslate_slab', floor: 'birch_planks', accent: 'sea_lantern', glass: 'cyan_glass', fence: 'iron_bars', path: 'quartz_block', foliage: 'spruce_leaves', light: 'sea_lantern', carpet: 'carpet_blue', ground: 'snow_block' },
      { foundation: 'red_sandstone', wall: 'sandstone', wallAlt: 'white_terracotta', trim: 'basalt_pillar', trimSlab: 'sandstone_slab', pillar: 'basalt_pillar', roof: 'sandstone', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab', roofTrim: 'terracotta', roofTrimSlab: 'sandstone_slab', floor: 'acacia_planks', accent: 'glowstone', glass: 'amber_glass', fence: 'iron_bars', path: 'cut_sandstone', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'red_sandstone' },
      { foundation: 'tuff_bricks', wall: 'quartz_block', wallAlt: 'white_concrete', trim: 'spruce_planks', trimSlab: 'spruce_slab', pillar: 'spruce_log', roof: 'quartz_block', roofStair: 'quartz_stairs', roofSlab: 'quartz_slab', roofTrim: 'spruce_planks', roofTrimSlab: 'spruce_slab', floor: 'oak_planks', accent: 'sea_lantern', glass: 'tinted_glass', fence: 'iron_bars', path: 'stone_bricks', foliage: 'azalea_leaves', light: 'sea_lantern', carpet: 'carpet_emerald', ground: 'moss_block' },
      { foundation: 'stone', wall: 'white_concrete', wallAlt: 'quartz_block', trim: 'cyan_terracotta', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'white_concrete', roofStair: 'quartz_stairs', roofSlab: 'quartz_slab', roofTrim: 'cyan_terracotta', roofTrimSlab: 'quartz_slab', floor: 'birch_planks', accent: 'sea_lantern', glass: 'cyan_glass', fence: 'iron_bars', path: 'quartz_block', foliage: 'oak_leaves', light: 'sea_lantern', carpet: 'carpet_blue', ground: 'sandstone' },
      { foundation: 'blackstone_bricks', wall: 'gray_concrete', wallAlt: 'deepslate_tiles', trim: 'basalt_pillar', trimSlab: 'blackstone_slab', pillar: 'basalt_pillar', roof: 'blackstone_bricks', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab', roofTrim: 'white_concrete', roofTrimSlab: 'quartz_slab', floor: 'dark_oak_planks', accent: 'sea_lantern', glass: 'tinted_glass', fence: 'iron_bars', path: 'deepslate_bricks', foliage: 'spruce_leaves', light: 'sea_lantern', carpet: 'carpet_cream', ground: 'cobbled_deepslate' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const dir = Number(meta.params.cantileverDir || 1);
    const cliffH = Number(meta.params.cliffH || 12);
    const tiers = Number(meta.params.tiers || 3);
    const doubleFall = Boolean(meta.params.doubleFall);

    // Phase 1: Sculpted cliff face in back (z in [-15, -3]), plunge basin in front (z in [-2, 12])
    b.phase(1);
    b.fill(-18, 0, -16, 18, 0, 12, b.style.foundation, { role: 'foundation' });
    b.fill(-16, 0, -1, 16, 0, 11, 'water');
    // Layered rocky mountain cliff mass (hollow-shelled so Phase 1 is crisp & fast to build)
    for (let x = -18; x <= 18; x++) {
      for (let z = -16; z <= -3; z++) {
        const edgeNoise = Math.round(Math.sin(x * 0.35 + v) * 1.8 + Math.cos(z * 0.5) * 1.2);
        const hHere = clampCoord(cliffH + Math.round((-z - 3) * 0.65) + edgeNoise, 4, cliffH + 7);
        const onOuter = x === -18 || x === 18 || z === -16 || z === -3 || z === -4;
        for (let y = 1; y <= hHere; y++) {
          const isTop = y >= hHere - 1;
          if (!onOuter && !isTop) continue;
          const mat = y === hHere ? b.style.ground : rng.chance(0.28) ? 'andesite' : b.style.foundation;
          setRole(b, x, y, z, mat, 1, y === hHere ? undefined : 'foundation');
        }
      }
    }
    // Massive cantilevered basalt structural piers plunging into the lagoon
    for (const px of [-10, 0, 10]) {
      b.fill(px, 1, 2, px + 1, 8, 3, b.style.pillar, { phase: 1, role: 'pillar', axis: 'y' });
    }

    // Phase 2: Three cantilevered architectural trays + infinity pool deck
    b.phase(2);
    // Tier 1 Deck (y=8): Wide cantilevered glass-edge infinity pool deck
    b.fill(-13, 8, -4, 13, 8, 8, b.style.wallAlt, { role: 'floor' });
    // Infinity pool embedded in Tier 1 cantilever
    const poolX1 = dir > 0 ? 1 : -12;
    const poolX2 = dir > 0 ? 12 : -1;
    b.fill(poolX1, 8, 1, poolX2, 8, 7, 'water', { phase: 2 });
    b.fill(poolX1, 7, 1, poolX2, 7, 7, 'sea_lantern', { phase: 2 });
    // Frameless glass pool infinity edge
    for (let x = poolX1; x <= poolX2; x++) {
      setRole(b, x, 8, 8, 'cyan_glass', 3, 'glass');
    }

    // Tier 2 Living Tray (y=14): Shifted dramatically to `dir`
    const t2x1 = dir > 0 ? -15 : -9;
    const t2x2 = dir > 0 ? 9 : 15;
    b.fill(t2x1, 14, -10, t2x2, 14, 5, b.style.wallAlt, { role: 'floor' });
    b.fill(t2x1 + 1, 14, -9, t2x2 - 1, 14, 3, b.style.floor, { role: 'floor' });

    // Tier 3 Master Penthouse Tray (y=20): Counter-cantilevered opposite direction
    const t3x1 = dir > 0 ? -8 : -14;
    const t3x2 = dir > 0 ? 14 : 8;
    b.fill(t3x1, 20, -12, t3x2, 20, 2, b.style.wall, { role: 'floor' });
    b.fill(t3x1 + 1, 20, -11, t3x2 - 1, 20, 0, b.style.floor, { role: 'floor' });

    // Optional Tier 4 Skydeck Pavilion (y=26)
    if (tiers >= 4) {
      b.fill(-6, 26, -12, 6, 26, -2, b.style.wallAlt, { role: 'floor' });
    }

    // Phase 3: Floor-to-ceiling wrap glazing, bold concrete frames & vertical timber louvers
    b.phase(3);
    // Tier 1 lower glass lounge (opposite pool side)
    const l1x1 = dir > 0 ? -12 : 1;
    const l1x2 = dir > 0 ? -1 : 12;
    b.hollowBox(l1x1, 9, -4, l1x2, 13, 5, b.style.glass, { phase: 3, role: 'glass', exteriorWall: true });
    b.pillars(l1x1, 9, -4, l1x2, 13, 5, b.style.pillar, { phase: 3, role: 'pillar' });
    b.fill(l1x1, 9, -4, l1x2, 13, -4, b.style.wall, { phase: 3, role: 'wall' });

    // Tier 2 main pavilion walls & panoramic curtain glass
    b.hollowBox(t2x1, 15, -10, t2x2, 19, 3, b.style.glass, { phase: 3, role: 'glass', exteriorWall: true });
    b.fill(t2x1, 15, -10, t2x2, 19, -10, b.style.wall, { phase: 3, role: 'wall' });
    b.pillars(t2x1, 15, -10, t2x2, 19, 3, b.style.pillar, { phase: 3, role: 'pillar' });
    // Architectural vertical timber louvers on one flank
    for (let x = t2x1 + 2; x <= t2x1 + 6; x += 2) {
      b.fill(x, 15, 4, x, 19, 4, b.style.trim, { phase: 3, role: 'trim', axis: 'y' });
    }

    // Tier 3 penthouse glazing & thick overhanging fascia box
    b.hollowBox(t3x1, 21, -12, t3x2, 25, 0, b.style.glass, { phase: 3, role: 'glass', exteriorWall: true });
    b.fill(t3x1, 21, -12, t3x2, 25, -12, b.style.wallAlt, { phase: 3, role: 'wallAlt' });
    b.pillars(t3x1, 21, -12, t3x2, 25, 0, b.style.pillar, { phase: 3, role: 'pillar' });

    // Glass elevator / stair spine linking all tiers
    b.hollowBox(-2, 9, -5, 2, tiers >= 4 ? 30 : 25, -2, b.style.glass, { phase: 3, role: 'glass' });
    for (let y = 9; y <= (tiers >= 4 ? 26 : 20); y++) {
      setRole(b, 0, y, -4, 'ladder', 2, undefined, { facing: 'south' });
      setRole(b, 0, y, -5, b.style.pillar, 3, 'pillar');
    }

    // Phase 4: Sleek cantilevered flat roofs, roof pergola & skydeck parapet
    b.flatModernRoof(t2x1, 20, -10, t2x2, 4, 1, false);
    b.flatModernRoof(t3x1, 26, -12, t3x2, 1, 1, true);
    if (tiers >= 4) {
      b.pillars(-6, 27, -12, 6, 30, -2, b.style.pillar, { phase: 3, role: 'pillar' });
      b.flatModernRoof(-6, 31, -12, 6, -2, 1, true);
    }

    // Phase 5: Plunging cliffside waterfall(s), glass deck railings, cliff pines & glowing underwater pool lights
    b.phase(5);
    const fallX = dir > 0 ? -15 : 15;
    b.fill(fallX - 1, 1, -3, fallX + 1, cliffH + 2, -2, 'water', { phase: 5 });
    b.fill(fallX - 1, 1, -1, fallX + 1, 1, 2, 'water', { phase: 5 });
    if (doubleFall) {
      b.fill(-fallX - 1, 1, -3, -fallX + 1, cliffH + 2, -2, 'water', { phase: 5 });
    }
    // Skydeck cantilevered railings & outdoor lounge firepit
    for (let x = t3x1; x <= t3x2; x++) {
      setRole(b, x, 27, 1, 'glass_pane', 5, 'glass');
    }
    setRole(b, dir > 0 ? 6 : -6, 27, -4, 'campfire', 5);
    b.tree(-16, cliffH + 3, -13, 6, b.style.foliage, 'spruce');
    b.tree(16, cliffH + 3, -13, 6, b.style.foliage, 'spruce');
    b.lanternPost(l1x1 + 1, 8, 7, 2);

    // Phase 6: Luxury modern interiors on every tier
    furnishGrandFloor(b, l1x1 + 1, 8, -3, l1x2 - 1, 4, 13, rng, 'modern_lounge');
    furnishGrandFloor(b, t2x1 + 2, 14, -9, t2x2 - 2, 2, 19, rng, 'banquet');
    furnishGrandFloor(b, t3x1 + 2, 20, -11, t3x2 - 2, -1, 25, rng, 'royal_suite');
    return b;
  }

  // ==========================================================================
  // 4. SAMURAI TENSHUKAKU CASTLE
  // ==========================================================================
  if (arch === 'samurai_tenshukaku_castle') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'stone_bricks', wall: 'white_concrete', wallAlt: 'diorite', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'quartz_block', roofTrimSlab: 'quartz_slab', floor: 'bamboo_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'dark_oak_fence', path: 'gravel', foliage: 'cherry_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'grass_block' },
      { foundation: 'cobbled_deepslate', wall: 'blackstone_bricks', wallAlt: 'gray_concrete', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'deepslate_bricks', roofTrimSlab: 'deepslate_slab', floor: 'spruce_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'dark_oak_fence', path: 'cobbled_deepslate', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'grass_block' },
      { foundation: 'stone_bricks', wall: 'diorite', wallAlt: 'white_concrete', trim: 'gold_block', trimSlab: 'spruce_slab', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'gold_block', roofTrimSlab: 'deepslate_slab', floor: 'bamboo_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'spruce_fence', path: 'gravel', foliage: 'cherry_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'grass_block' },
      { foundation: 'stone_bricks', wall: 'white_concrete', wallAlt: 'white_terracotta', trim: 'cherry_planks', trimSlab: 'cherry_slab', pillar: 'cherry_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'cherry_planks', roofTrimSlab: 'cherry_slab', floor: 'bamboo_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'cherry_fence', path: 'diorite', foliage: 'cherry_leaves', light: 'lantern', carpet: 'carpet_cream', ground: 'grass_block' },
      { foundation: 'tuff_bricks', wall: 'diorite', wallAlt: 'bamboo_planks', trim: 'bamboo_planks', trimSlab: 'bamboo_slab', pillar: 'spruce_log', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'copper_warm', roofTrimSlab: 'copper_slab', floor: 'bamboo_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'bamboo_fence', path: 'gravel', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_emerald', ground: 'grass_block' },
      { foundation: 'blackstone_bricks', wall: 'crimson_planks', wallAlt: 'white_concrete', trim: 'crimson_stem', trimSlab: 'crimson_slab', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'gold_block', roofTrimSlab: 'deepslate_slab', floor: 'dark_oak_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'crimson_fence', path: 'cobbled_deepslate', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'snow_block' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const tiers = Number(meta.params.tiers || 3);
    const baseW = Number(meta.params.baseW || 16);
    const ishigakiH = Number(meta.params.ishigakiH || 5);
    const hasMoat = Boolean(meta.params.hasMoat);
    const goldTrim = Boolean(meta.params.goldTrim);
    const halfBase = Math.floor(baseW / 2);

    // Phase 1: Outer courtyard, optional defensive koi moat, and battered ishigaki stone rampart
    b.phase(1);
    b.groundPad(-halfBase - 9, -halfBase - 7, halfBase + 9, halfBase + 11, 0);
    if (hasMoat) {
      b.fill(-halfBase - 7, 0, -halfBase - 5, halfBase + 7, 0, halfBase + 7, 'water');
      b.fill(-halfBase - 4, 0, -halfBase - 2, halfBase + 4, 0, halfBase + 4, b.style.ground);
    }
    buildIshigakiBase(
      b,
      0,
      -2,
      halfBase,
      halfBase - 2,
      1,
      ishigakiH,
      b.style.foundation,
      'cracked_stone_bricks',
      'deepslate_bricks',
      rng,
    );

    // Phase 2..4: Stacked 3-to-4-tier Tenshukaku Castle Keep
    let curY = ishigakiH;
    let curHW = halfBase - 1;
    let curHD = halfBase - 3;

    for (let t = 0; t < tiers; t++) {
      const tierH = t === 0 ? 5 : 4;
      const x1 = -curHW;
      const x2 = curHW;
      const z1 = -2 - curHD;
      const z2 = -2 + curHD;

      // Phase 2: Tatami floor deck
      b.phase(2);
      b.fill(x1 + 1, curY, z1 + 1, x2 - 1, curY, z2 - 1, b.style.floor, { role: 'floor' });

      // Phase 3: Plaster & timber frame walls with traditional lattice windows
      b.phase(3);
      b.texturedWallBox(x1, curY + 1, z1, x2, curY + tierH, z2, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
      // Dark timber lower wainscoting band
      b.hollowBox(x1, curY + 1, z1, x2, curY + 1, z2, b.style.trim, { phase: 3, role: 'trim', exteriorWall: true });
      // Shoji / defensive lattice windows
      for (let wx = x1 + 2; wx <= x2 - 2; wx += 3) {
        setRole(b, wx, curY + 2, z2, b.style.glass, 3, 'glass', { exteriorWall: true });
        setRole(b, wx, curY + 3, z2, b.style.glass, 3, 'glass', { exteriorWall: true });
        setRole(b, wx, curY + 2, z1, b.style.glass, 3, 'glass', { exteriorWall: true });
      }
      if (t === 0) {
        b.doorway(0, curY + 1, z2, 'south', true, false);
      }
      // Interior ladder shaft
      b.fill(x1 + 2, curY + 1, z1 + 2, x1 + 2, curY + tierH, z1 + 2, 'ladder', { phase: 2, facing: 'south' });

      // Phase 4: Sweeping flared Japanese castle eave
      const flare = t === tiers - 1 ? 2 : 3;
      buildJapaneseEave(
        b,
        x1,
        curY + tierH,
        z1,
        x2,
        z2,
        flare,
        b.style.roof,
        b.style.roofStair,
        b.style.roofSlab,
        b.style.roofTrim,
        goldTrim,
      );

      // Phase 6: Interior furnishing per tier
      furnishGrandFloor(
        b,
        x1 + 2,
        curY,
        z1 + 2,
        x2 - 2,
        z2 - 2,
        curY + tierH - 1,
        rng,
        t === 0 ? 'throne' : t === tiers - 1 ? 'library' : 'royal_suite',
      );

      curY += tierH + 1;
      curHW = Math.max(3, curHW - 2);
      curHD = Math.max(3, curHD - 2);
    }

    // Topmost gabled irimoya ridge cap with gleaming golden shachihoko dolphins!
    const topHW = curHW + 1;
    const topHD = curHD + 1;
    b.gabledRoof(-topHW, curY, -2 - topHD, topHW, -2 + topHD, 'x', 2, false);
    const ridgeY = curY + Math.ceil((topHD * 2) / 2) + 1;
    setRole(b, -topHW - 2, ridgeY, -2, 'gold_block', 4, 'accent');
    setRole(b, -topHW - 2, ridgeY + 1, -2, 'gold_block', 4, 'accent');
    setRole(b, topHW + 2, ridgeY, -2, 'gold_block', 4, 'accent');
    setRole(b, topHW + 2, ridgeY + 1, -2, 'gold_block', 4, 'accent');

    // Phase 2 & 5: Sweeping stone entry stair up the ishigaki + Courtyard Kabukimon Gate + Wall
    const gateZ = halfBase + 7;
    b.phase(5);
    // Stone ramp stair to main keep entrance
    for (let s = 0; s < ishigakiH; s++) {
      b.fill(-2, 1, halfBase - 2 + 2 + s, 2, ishigakiH - s, halfBase - 2 + 2 + s, b.style.foundation, { phase: 1 });
      b.fill(-2, ishigakiH - s, halfBase - 2 + 2 + s, 2, ishigakiH - s, halfBase - 2 + 2 + s, 'stone_brick_stairs', {
        phase: 2,
        facing: 'north',
      });
    }
    // Perimeter castle courtyard wall + tiled coping
    for (let x = -halfBase - 5; x <= halfBase + 5; x++) {
      if (Math.abs(x) <= 2) continue;
      b.fill(x, 1, gateZ, x, 3, gateZ, b.style.wall, { phase: 5, role: 'wall' });
      setRole(b, x, 4, gateZ, b.style.roofSlab, 4, 'roof', { half: 'bottom' });
    }
    // Kabukimon entrance gatehouse
    b.pillars(-3, 1, gateZ - 1, 3, 5, gateZ + 1, b.style.pillar, { phase: 5, role: 'pillar' });
    buildJapaneseEave(b, -3, 5, gateZ - 1, 3, gateZ + 1, 1, b.style.roof, b.style.roofStair, b.style.roofSlab, b.style.roofTrim, goldTrim);
    b.fill(-1, 0, gateZ - 2, 1, 0, gateZ + 3, b.style.path, { phase: 1, role: 'path' });
    b.lanternPost(-4, 0, gateZ + 2, 3);
    b.lanternPost(4, 0, gateZ + 2, 3);
    b.tree(-halfBase - 6, 0, gateZ - 2, 6, b.style.foliage, v === 1 || v === 5 ? 'spruce' : 'cherry');
    b.tree(halfBase + 6, 0, gateZ - 2, 6, b.style.foliage, v === 1 || v === 5 ? 'spruce' : 'cherry');
    return b;
  }

  // ==========================================================================
  // 5. DESERT OASIS PALACE
  // ==========================================================================
  if (arch === 'desert_oasis_palace') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'cut_sandstone', wall: 'sandstone', wallAlt: 'white_terracotta', trim: 'terracotta', trimSlab: 'sandstone_slab', pillar: 'quartz_pillar', roof: 'prismarine_bricks', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'gold_block', roofTrimSlab: 'sandstone_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'cyan_glass', fence: 'birch_fence', path: 'cut_sandstone', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_blue', ground: 'sand' },
      { foundation: 'mud_bricks', wall: 'terracotta', wallAlt: 'sandstone', trim: 'red_terracotta', trimSlab: 'sandstone_slab', pillar: 'stripped_oak_log', roof: 'white_terracotta', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab', roofTrim: 'gold_block', roofTrimSlab: 'sandstone_slab', floor: 'oak_planks', accent: 'prismarine_bricks', glass: 'amber_glass', fence: 'oak_fence', path: 'sandstone', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'sand' },
      { foundation: 'cut_sandstone', wall: 'cut_sandstone', wallAlt: 'sandstone', trim: 'gold_block', trimSlab: 'sandstone_slab', pillar: 'quartz_pillar', roof: 'gold_block', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab', roofTrim: 'white_concrete', roofTrimSlab: 'quartz_slab', floor: 'birch_planks', accent: 'prismarine_bricks', glass: 'amber_glass', fence: 'birch_fence', path: 'sandstone', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'sand' },
      { foundation: 'red_sandstone', wall: 'red_sandstone', wallAlt: 'terracotta', trim: 'copper_block', trimSlab: 'copper_slab', pillar: 'stripped_oak_log', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'sandstone', roofTrimSlab: 'sandstone_slab', floor: 'acacia_planks', accent: 'gold_block', glass: 'cyan_glass', fence: 'oak_fence', path: 'red_sandstone', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'red_sandstone' },
      { foundation: 'quartz_block', wall: 'white_concrete', wallAlt: 'diorite', trim: 'prismarine_bricks', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'prismarine_bricks', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'gold_block', roofTrimSlab: 'quartz_slab', floor: 'quartz_block', accent: 'sea_lantern', glass: 'cyan_glass', fence: 'birch_fence', path: 'quartz_block', foliage: 'azalea_leaves', light: 'sea_lantern', carpet: 'carpet_blue', ground: 'sand' },
      { foundation: 'mud_bricks', wall: 'sandstone', wallAlt: 'mud_bricks', trim: 'terracotta', trimSlab: 'sandstone_slab', pillar: 'birch_log', roof: 'terracotta', roofStair: 'mud_brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'copper_block', roofTrimSlab: 'copper_slab', floor: 'birch_planks', accent: 'prismarine_bricks', glass: 'amber_glass', fence: 'birch_fence', path: 'cut_sandstone', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_emerald', ground: 'sand' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const span = Number(meta.params.span || 22);
    const hs = Math.floor(span / 2);
    const minaretCount = Number(meta.params.minaretCount || 2);
    const minaretH = Number(meta.params.minaretH || 19);
    const domeStyle = String(meta.params.domeStyle || 'single_grand');
    const poolShape = String(meta.params.poolShape || 'cross');

    // Phase 1: Desert plinth + sunken turquoise mosaic courtyard pool
    b.phase(1);
    b.groundPad(-hs - 5, -hs - 5, hs + 5, hs + 6, 0);
    b.fill(-hs, 1, -hs, hs, 1, hs, b.style.foundation, { role: 'foundation' });

    // Sunken turquoise courtyard pool
    b.phase(2);
    const pR = Math.max(4, hs - 6);
    if (poolShape === 'cross') {
      b.fill(-pR, 1, -2, pR, 1, 2, 'water');
      b.fill(-2, 1, -pR, 2, 1, pR, 'water');
      b.fill(-pR, 0, -2, pR, 0, 2, 'prismarine_bricks');
      b.fill(-2, 0, -pR, 2, 0, pR, 'prismarine_bricks');
      setRole(b, 0, 1, 0, 'sea_lantern', 5, 'light');
      setRole(b, 0, 2, 0, 'gold_block', 5, 'accent');
      setRole(b, 0, 3, 0, 'water', 5);
    } else if (poolShape === 'octagonal') {
      b.circleFloor(0, 0, 0, pR, 'prismarine_bricks', { phase: 1 });
      b.circleFloor(0, 1, 0, pR - 0.6, 'water', { phase: 2 });
      buildCourtyardFountain(b, 0, 1, 0, 2.5, b.style.wall, b.style.trimSlab || 'sandstone_slab', 'sea_lantern');
    } else if (poolShape === 'l_canal') {
      b.fill(-pR, 1, -2, pR - 1, 1, 2, 'water');
      b.fill(-pR, 0, -2, pR - 1, 0, 2, 'prismarine_bricks');
      b.fill(1, 1, -pR, 4, 1, 2, 'water');
      b.fill(1, 0, -pR, 4, 0, 2, 'prismarine_bricks');
    } else {
      b.fill(-pR + 1, 0, -pR + 2, pR - 1, 0, pR - 2, 'prismarine_bricks', { phase: 1 });
      b.fill(-pR + 1, 1, -pR + 2, pR - 1, 1, pR - 2, 'water', { phase: 2 });
      setRole(b, 0, 1, 0, 'sea_lantern', 5, 'light');
    }

    // Phase 2 & 3: Enclosed Moroccan Riad wings + grand rear domed palace hall + horseshoe arches
    b.phase(3);
    // Main grand rear hall (z in [-hs, -hs+6])
    b.texturedWallBox(-hs, 2, -hs, hs, 10, -hs + 6, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.fill(-hs + 1, 2, -hs + 1, hs - 1, 2, -hs + 5, b.style.floor, { phase: 2, role: 'floor' });
    b.fill(-hs + 1, 7, -hs + 1, hs - 1, 7, -hs + 5, b.style.floor, { phase: 2, role: 'floor' });

    // Flanking side colonnade gallery wings
    for (const side of [-1, 1]) {
      const wx1 = side < 0 ? -hs : hs - 4;
      const wx2 = side < 0 ? -hs + 4 : hs;
      b.texturedWallBox(wx1, 2, -hs + 6, wx2, 8, hs - 2, b.style.wallAlt, [b.style.wall], b.style.pillar, rng);
      b.fill(wx1 + 1, 2, -hs + 7, wx2 - 1, 2, hs - 3, b.style.floor, { phase: 2, role: 'floor' });
      // Open arched loggia facing courtyard
      const innerX = side < 0 ? wx2 : wx1;
      for (let z = -hs + 8; z <= hs - 4; z += 3) {
        b.clear(innerX, 2, z, innerX, 5, z + 1);
        setRole(b, innerX, 5, z, b.style.trim, 3, 'trim');
        setRole(b, innerX, 6, z, b.style.trimSlab || 'sandstone_slab', 3, 'trim', { half: 'top' });
      }
    }

    // Front grand arched iwan gateway wall (z = hs)
    b.fill(-hs, 2, hs - 2, hs, 7, hs, b.style.wall, { phase: 3, role: 'wall', exteriorWall: true });
    b.clear(-3, 2, hs - 2, 3, 6, hs);
    // Raised monumental iwan portal frame
    b.hollowBox(-4, 2, hs - 2, 4, 11, hs + 1, b.style.wallAlt, { phase: 3, role: 'wallAlt', exteriorWall: true });
    b.clear(-3, 2, hs - 2, 3, 8, hs + 1);
    setRole(b, -3, 8, hs + 1, b.style.trim, 3, 'trim');
    setRole(b, 3, 8, hs + 1, b.style.trim, 3, 'trim');
    setRole(b, 0, 9, hs + 1, b.style.accent, 3, 'accent');

    // Grand central horseshoe arch opening from rear hall to courtyard
    b.clear(-3, 2, -hs + 6, 3, 6, -hs + 6);
    setRole(b, -3, 6, -hs + 6, b.style.trim, 3, 'trim');
    setRole(b, 3, 6, -hs + 6, b.style.trim, 3, 'trim');

    // Phase 4: Scalloped onion domes + stepped rooftop merlons
    b.phase(4);
    b.fill(-hs, 11, -hs, hs, 11, -hs + 6, b.style.wall, { role: 'roof' });
    b.fill(-hs, 9, -hs + 6, -hs + 4, 9, hs - 2, b.style.wallAlt, { role: 'roof' });
    b.fill(hs - 4, 9, -hs + 6, hs, 9, hs - 2, b.style.wallAlt, { role: 'roof' });
    // Stepped crenellations around roof parapets
    for (let x = -hs; x <= hs; x += 2) {
      setRole(b, x, 12, -hs, b.style.trim, 4, 'roofTrim');
      setRole(b, x, 12, -hs + 6, b.style.trim, 4, 'roofTrim');
      setRole(b, x, 8, hs, b.style.trim, 4, 'roofTrim');
    }

    if (domeStyle === 'triple') {
      buildOnionDome(b, 0, 12, -hs + 3, 4.5, 9, b.style.roof, b.style.roofTrim, b.style.accent);
      buildOnionDome(b, -hs + 4, 12, -hs + 3, 3, 6, b.style.roof, b.style.roofTrim, b.style.accent);
      buildOnionDome(b, hs - 4, 12, -hs + 3, 3, 6, b.style.roof, b.style.roofTrim, b.style.accent);
    } else if (domeStyle === 'twin_offset') {
      buildOnionDome(b, -3, 12, -hs + 3, 4.2, 8, b.style.roof, b.style.roofTrim, b.style.accent);
      buildOnionDome(b, hs - 2, 10, 0, 3.2, 7, b.style.roof, b.style.roofTrim, b.style.accent);
    } else if (domeStyle === 'stepped') {
      b.cylinder(0, 12, -hs + 3, 5.2, 2, b.style.wallAlt, true, { phase: 4 });
      buildOnionDome(b, 0, 14, -hs + 3, 4.6, 8, b.style.roof, b.style.roofTrim, b.style.accent);
    } else {
      buildOnionDome(b, 0, 12, -hs + 3, 5.2, 10, b.style.roof, b.style.roofTrim, b.style.accent);
    }

    // Slender carved corner minarets with balcony rings & mini onion caps
    const minarets: [number, number][] =
      minaretCount >= 4
        ? [
            [-hs, -hs],
            [hs, -hs],
            [-hs, hs],
            [hs, hs],
          ]
        : minaretCount === 3
        ? [
            [-hs, -hs],
            [hs, -hs],
            [hs, hs],
          ]
        : [
            [-hs, hs],
            [hs, hs],
          ];
    for (const [mx, mz] of minarets) {
      b.cylinder(mx, 1, mz, 2.2, minaretH, b.style.wall, true, { phase: 3, role: 'wall', exteriorWall: true });
      b.cylinder(mx, minaretH - 4, mz, 3, 1, b.style.trim, true, { phase: 5, role: 'trim' });
      setRole(b, mx, minaretH - 3, mz + 2, b.style.light, 5, 'light');
      buildOnionDome(b, mx, minaretH, mz, 2.4, 5, b.style.roof, b.style.roofTrim, b.style.accent);
    }

    // Phase 5: Oasis palm trees, hanging courtyard lanterns & flower planters
    b.phase(5);
    for (const [px, pz] of [
      [-hs + 6, hs - 4],
      [hs - 6, hs - 4],
      [-hs - 3, hs + 3],
      [hs + 3, hs + 3],
    ]) {
      b.fill(px, 1, pz, px, 6, pz, 'oak_log', { phase: 5, axis: 'y' });
      b.fill(px - 2, 7, pz, px + 2, 7, pz, b.style.foliage, { phase: 5 });
      b.fill(px, 7, pz - 2, px, 7, pz + 2, b.style.foliage, { phase: 5 });
      setRole(b, px, 8, pz, b.style.foliage, 5);
    }
    b.lanternPost(-4, 1, hs + 3, 3);
    b.lanternPost(4, 1, hs + 3, 3);

    // Phase 6: Diwan palace hall, throne carpet, library & spice storage
    furnishGrandFloor(b, -hs + 2, 2, -hs + 2, hs - 2, -hs + 5, 6, rng, 'throne');
    furnishGrandFloor(b, -hs + 2, 7, -hs + 2, hs - 2, -hs + 5, 10, rng, 'royal_suite');
    return b;
  }

  // ==========================================================================
  // 6. ALPINE GRAND SKI LODGE
  // ==========================================================================
  if (arch === 'alpine_grand_ski_lodge') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'cobbled_deepslate', foundationStair: 'deepslate_stairs', foundationSlab: 'deepslate_slab', wall: 'spruce_planks', wallAlt: 'stripped_spruce_log', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'spruce_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'snow_block', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab', floor: 'oak_planks', accent: 'basalt_pillar', glass: 'glass_block', fence: 'spruce_fence', path: 'gravel', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'snow_block' },
      { foundation: 'basalt_pillar', foundationStair: 'deepslate_stairs', foundationSlab: 'deepslate_slab', wall: 'dark_oak_planks', wallAlt: 'spruce_planks', trim: 'stripped_oak_log', trimSlab: 'oak_slab', pillar: 'dark_oak_log', roof: 'deepslate_bricks', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab', floor: 'spruce_planks', accent: 'andesite', glass: 'tinted_glass', fence: 'dark_oak_fence', path: 'cobblestone', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'grass_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'stripped_spruce_log', wallAlt: 'diorite', trim: 'spruce_planks', trimSlab: 'spruce_slab', pillar: 'spruce_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'snow_block', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab', floor: 'birch_planks', accent: 'deepslate_bricks', glass: 'tinted_glass', fence: 'spruce_fence', path: 'gravel', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_blue', ground: 'snow_block' },
      { foundation: 'tuff_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'spruce_planks', wallAlt: 'oak_planks', trim: 'copper_block', trimSlab: 'copper_slab', pillar: 'spruce_log', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab', floor: 'oak_planks', accent: 'cobblestone', glass: 'glass_pane', fence: 'spruce_fence', path: 'gravel', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_emerald', ground: 'grass_block' },
      { foundation: 'cobblestone', foundationStair: 'cobble_stairs', foundationSlab: 'cobble_slab', wall: 'dark_oak_planks', wallAlt: 'diorite', trim: 'spruce_planks', trimSlab: 'spruce_slab', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'snow_block', roofTrimStair: 'dark_oak_stairs', roofTrimSlab: 'dark_oak_slab', floor: 'oak_planks', accent: 'stone_bricks', glass: 'glass_block', fence: 'spruce_fence', path: 'cobblestone', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'snow_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'spruce_planks', wallAlt: 'birch_planks', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'spruce_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab', floor: 'spruce_planks', accent: 'basalt_pillar', glass: 'tinted_glass', fence: 'spruce_fence', path: 'gravel', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_cream', ground: 'snow_block' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const aSide = Number(meta.params.aframeSide || -1);
    const lodgeW = Number(meta.params.lodgeW || 20);
    const aframeH = Number(meta.params.aframeH || 16);
    const snowRoof = Boolean(meta.params.snowRoof);
    const hw = Math.floor(lodgeW / 2);

    // Phase 1: Stone mountain base podium & elevated ski terrace piers
    b.phase(1);
    b.groundPad(-hw - 7, -12, hw + 7, 14, 0);
    b.fill(-hw, 1, -9, hw, 4, 3, b.style.foundation, { role: 'foundation' });
    b.clear(-hw + 1, 2, -8, hw - 1, 4, 2);
    // Ski deck support piers
    for (let x = -hw; x <= hw; x += 4) {
      b.fill(x, 1, 8, x, 4, 8, b.style.pillar, { phase: 1, role: 'pillar', axis: 'y' });
    }

    // Phase 2: 3 stories of warm timber decking + cantilevered ski deck + outdoor hot spring
    b.phase(2);
    b.fill(-hw + 1, 4, -8, hw - 1, 4, 2, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, 9, -8, hw - 1, 9, 2, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, 14, -8, hw - 1, 14, 2, b.style.floor, { role: 'floor' });
    // Wide ski deck
    b.fill(-hw, 4, 3, hw, 4, 8, b.style.wall, { role: 'floor' });
    // Outdoor steaming hot spring embedded in deck on opposite side of A-frame
    const hsX1 = aSide < 0 ? 3 : -hw + 1;
    const hsX2 = aSide < 0 ? hw - 1 : -3;
    b.fill(hsX1, 3, 4, hsX2, 3, 7, 'cobbled_deepslate', { phase: 1 });
    b.fill(hsX1 + 1, 4, 5, hsX2 - 1, 4, 6, 'water', { phase: 2 });
    setRole(b, Math.round((hsX1 + hsX2) / 2), 3, 5, 'campfire', 5); // rising steam!
    setRole(b, hsX1 + 1, 3, 6, 'glowstone', 5, 'light');
    // Broad timber ski-entry staircase
    for (let s = 0; s < 4; s++) {
      b.fill(-2, 4 - s, 9 + s, 2, 4 - s, 9 + s, b.style.roofTrimStair || 'spruce_stairs', { phase: 2, facing: 'north' });
    }

    // Phase 3: Main timber chalet wing + monumental Cathedral A-Frame Glass Wing
    const afX1 = aSide < 0 ? -hw : 0;
    const afX2 = aSide < 0 ? 0 : hw;
    const wingX1 = aSide < 0 ? 0 : -hw;
    const wingX2 = aSide < 0 ? hw : 0;
    const afCx = Math.round((afX1 + afX2) / 2);
    const afHalf = Math.floor((afX2 - afX1) / 2);

    b.phase(3);
    // Lodge bedroom/lounge wing
    b.texturedWallBox(wingX1, 5, -9, wingX2, 14, 3, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.recessedWindow(Math.round((wingX1 + wingX2) / 2) - 2, 6, 3, 4, 2, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'spruce_stairs' });
    b.recessedWindow(Math.round((wingX1 + wingX2) / 2) - 2, 10, 3, 4, 2, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'spruce_stairs' });

    // Cathedral A-frame wing: full-height triangular glazed facade!
    for (let dy = 0; dy <= aframeH; dy++) {
      const span = Math.max(0, Math.round(afHalf * (1 - dy / aframeH)));
      const y = 5 + dy;
      for (let z = -9; z <= 4; z++) {
        // Steep A-frame timber & slate roof slopes
        setRole(b, afCx - span - 1, y, z, b.style.roofStair, 4, 'roof', { facing: 'east', half: 'bottom' });
        setRole(b, afCx + span + 1, y, z, b.style.roofStair, 4, 'roof', { facing: 'west', half: 'bottom' });
        if (snowRoof && dy % 2 === 0 && z >= -8 && z <= 3) {
          setRole(b, afCx - span - 1, y + 1, z, 'snow_block', 4, 'roofTrim');
          setRole(b, afCx + span + 1, y + 1, z, 'snow_block', 4, 'roofTrim');
        }
        // Exposed heavy timber roof rafters every 3 blocks
        if (z % 3 === 0) {
          setRole(b, afCx - span, y, z, b.style.pillar, 3, 'pillar');
          setRole(b, afCx + span, y, z, b.style.pillar, 3, 'pillar');
        }
      }
      // Front & rear cathedral glass curtain wall inside triangle
      for (let x = afCx - span + 1; x <= afCx + span - 1; x++) {
        const isMullion = x === afCx || dy === 5 || dy === 10;
        const mat = isMullion ? b.style.pillar : b.style.glass;
        setRole(b, x, y, 3, mat, 3, isMullion ? 'pillar' : 'glass', { exteriorWall: true });
        setRole(b, x, y, -9, mat, 3, isMullion ? 'pillar' : 'glass', { exteriorWall: true });
      }
    }
    b.doorway(afCx, 5, 3, 'south', true, false);
    // Clear interior loft of A-frame for cathedral height
    b.clear(afX1 + 2, 10, -7, afX2 - 2, 14, 1);

    // Phase 4: Cross-gabled snow-draped roof over lodge wing
    b.gabledRoof(wingX1, 15, -9, wingX2, 3, 'x', 2, true);

    // Phase 5: Massive river-rock mountain chimney, deck railings, lantern posts & tall alpine pines
    b.phase(5);
    b.fill(0, 1, -10, 2, 5 + aframeH + 4, -8, b.style.foundation, { phase: 5, role: 'foundation' });
    setRole(b, 1, 5 + aframeH + 5, -9, 'campfire', 5);
    for (let x = -hw; x <= hw; x++) {
      if (Math.abs(x) <= 2) continue;
      setRole(b, x, 5, 8, b.style.fence, 5, 'fence');
    }
    for (let z = 3; z <= 8; z++) {
      setRole(b, -hw, 5, z, b.style.fence, 5, 'fence');
      setRole(b, hw, 5, z, b.style.fence, 5, 'fence');
    }
    b.lanternPost(-3, 4, 8, 2);
    b.lanternPost(3, 4, 8, 2);
    b.tree(-hw - 5, 0, -6, 7, 'spruce_leaves', 'spruce');
    b.tree(hw + 5, 0, -6, 8, 'spruce_leaves', 'spruce');
    b.tree(-hw - 4, 0, 9, 6, 'spruce_leaves', 'spruce');
    b.tree(hw + 4, 0, 10, 6, 'spruce_leaves', 'spruce');

    // Phase 6: Great cathedral hearth lounge, banquet hall & alpine bedrooms
    furnishGrandFloor(b, afX1 + 2, 4, -7, afX2 - 2, 1, 13, rng, 'banquet');
    buildHearthFireplace(b, 1, 4, -8, 1, b.style.foundation, b.style.trimSlab || 'spruce_slab');
    furnishGrandFloor(b, wingX1 + 1, 4, -7, wingX2 - 1, 1, 8, rng, 'modern_lounge');
    furnishGrandFloor(b, wingX1 + 1, 9, -7, wingX2 - 1, 1, 13, rng, 'royal_suite');
    return b;
  }

  // ==========================================================================
  // 7. NEOCLASSICAL MARBLE VILLA
  // ==========================================================================
  if (arch === 'neoclassical_marble_villa') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'quartz_block', foundationStair: 'quartz_stairs', foundationSlab: 'quartz_slab', wall: 'diorite', wallAlt: 'quartz_block', trim: 'quartz_pillar', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'quartz_block', roofStair: 'quartz_stairs', roofSlab: 'quartz_slab', roofTrim: 'diorite', roofTrimSlab: 'quartz_slab', floor: 'quartz_block', accent: 'gold_block', glass: 'glass_pane', fence: 'stone_wall', path: 'quartz_block', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_cream', ground: 'grass_block' },
      { foundation: 'quartz_block', foundationStair: 'quartz_stairs', foundationSlab: 'quartz_slab', wall: 'white_concrete', wallAlt: 'quartz_block', trim: 'quartz_pillar', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'white_concrete', roofStair: 'quartz_stairs', roofSlab: 'quartz_slab', roofTrim: 'quartz_block', roofTrimSlab: 'quartz_slab', floor: 'birch_planks', accent: 'sea_lantern', glass: 'cyan_glass', fence: 'stone_wall', path: 'quartz_block', foliage: 'spruce_leaves', light: 'sea_lantern', carpet: 'carpet_blue', ground: 'grass_block' },
      { foundation: 'andesite', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'quartz_block', wallAlt: 'diorite', trim: 'quartz_pillar', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'quartz_block', roofTrimSlab: 'quartz_slab', floor: 'oak_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'stone_wall', path: 'diorite', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_emerald', ground: 'grass_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'diorite', wallAlt: 'white_terracotta', trim: 'quartz_pillar', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'quartz_block', roofTrimSlab: 'quartz_slab', floor: 'oak_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'stone_wall', path: 'stone_bricks', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'grass_block' },
      { foundation: 'quartz_block', foundationStair: 'quartz_stairs', foundationSlab: 'quartz_slab', wall: 'white_concrete', wallAlt: 'quartz_block', trim: 'cherry_planks', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'quartz_block', roofStair: 'quartz_stairs', roofSlab: 'quartz_slab', roofTrim: 'cherry_planks', roofTrimSlab: 'cherry_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'cherry_fence', path: 'diorite', foliage: 'cherry_leaves', light: 'lantern', carpet: 'carpet_cream', ground: 'grass_block' },
      { foundation: 'cut_sandstone', foundationStair: 'sandstone_stairs', foundationSlab: 'sandstone_slab', wall: 'sandstone', wallAlt: 'cut_sandstone', trim: 'gold_block', trimSlab: 'sandstone_slab', pillar: 'quartz_pillar', roof: 'sandstone', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab', roofTrim: 'gold_block', roofTrimSlab: 'sandstone_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'amber_glass', fence: 'stone_wall', path: 'sandstone', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'grass_block' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const columns = Number(meta.params.columns || 6);
    const rotundaR = Number(meta.params.rotundaR || 5);
    const wingSpan = Number(meta.params.wingSpan || 20);
    const poolLen = Number(meta.params.poolLen || 10);
    const podiumH = Number(meta.params.podiumH || 3);
    const domeMat = String(meta.params.domeMat || 'quartz');
    const hw = Math.floor(wingSpan / 2);

    // Phase 1: Elevated Palladian marble podium + sweeping entrance stairs + reflecting pool basin
    b.phase(1);
    b.groundPad(-hw - 6, -12, hw + 6, 8 + poolLen + 4, 0);
    b.fill(-hw, 1, -8, hw, podiumH, 4, b.style.foundation, { role: 'foundation' });
    b.fill(-6, 1, 5, 6, podiumH, 8, b.style.foundation, { role: 'foundation' });
    for (let s = 0; s < podiumH; s++) {
      b.fill(-5, podiumH - s, 9 + s, 5, podiumH - s, 9 + s, b.style.foundationStair || 'quartz_stairs', { phase: 2, facing: 'north' });
    }
    // Long classical reflecting pool
    const poolZ1 = 10 + podiumH;
    const poolZ2 = poolZ1 + poolLen - 2;
    b.fill(-4, 0, poolZ1, 4, 0, poolZ2, 'water', { phase: 1 });
    b.hollowBox(-5, 1, poolZ1 - 1, 5, 1, poolZ2 + 1, b.style.trimSlab || 'quartz_slab', { phase: 5, half: 'bottom' });
    for (let z = poolZ1; z <= poolZ2; z += 3) {
      setRole(b, 0, 0, z, 'sea_lantern', 5, 'light');
    }

    // Phase 2: Main marble floor & mezzanine gallery ring
    b.phase(2);
    b.fill(-hw + 1, podiumH, -7, hw - 1, podiumH, 3, b.style.floor, { role: 'floor' });
    b.fill(-hw + 1, podiumH + 6, -7, hw - 1, podiumH + 6, 3, b.style.floor, { role: 'floor' });
    // Clear circular rotunda atrium inside
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (dx * dx + dz * dz <= 10) b.del(dx, podiumH + 6, -2 + dz);
      }
    }

    // Phase 3: Neoclassical walls, fluted portico colonnade & triangular pediment
    const yWallTop = podiumH + 10;
    b.phase(3);
    b.texturedWallBox(-hw, podiumH + 1, -8, hw, yWallTop, 4, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.doorway(0, podiumH + 1, 4, 'south', false, false);
    b.doorway(-1, podiumH + 1, 4, 'south', false, false);
    b.doorway(1, podiumH + 1, 4, 'south', false, false);

    // Tall symmetrical colonnade windows on wings
    for (const wx of [-hw + 2, -hw + 5, hw - 3, hw - 6]) {
      if (Math.abs(wx) <= 5) continue;
      b.recessedWindow(wx, podiumH + 2, 4, 2, 3, 'x', 'south', { sillBlock: b.style.foundationStair || 'quartz_stairs', withShutters: false });
      b.recessedWindow(wx, podiumH + 7, 4, 2, 2, 'x', 'south', { sillBlock: b.style.foundationStair || 'quartz_stairs', withShutters: false, withPlanter: false });
      b.recessedWindow(wx, podiumH + 2, -8, 2, 3, 'x', 'north', { sillBlock: b.style.foundationStair || 'quartz_stairs', withShutters: false, withPlanter: false });
    }

    // Fluted portico columns (4 or 6) across front temple porch
    const colSpan = 10;
    for (let c = 0; c < columns; c++) {
      const cx = Math.round(-5 + (c * colSpan) / Math.max(1, columns - 1));
      setRole(b, cx, podiumH + 1, 8, b.style.foundation, 3, 'foundation');
      b.fill(cx, podiumH + 2, 8, cx, yWallTop - 1, 8, b.style.pillar, { phase: 3, role: 'pillar', axis: 'y' });
      setRole(b, cx, yWallTop, 8, b.style.trim, 3, 'trim');
    }
    // Portico entablature beam & triangular pediment!
    b.fill(-6, yWallTop + 1, 4, 6, yWallTop + 1, 8, b.style.wallAlt, { phase: 4, role: 'roofTrim' });
    for (let step = 0; step <= 6; step++) {
      const py = yWallTop + 2 + Math.floor(step * 0.7);
      const pxL = -6 + step;
      const pxR = 6 - step;
      if (pxL > pxR) break;
      setRole(b, pxL, py, 8, b.style.roofStair, 4, 'roof', { facing: 'east' });
      setRole(b, pxR, py, 8, b.style.roofStair, 4, 'roof', { facing: 'west' });
      for (let fx = pxL + 1; fx < pxR; fx++) {
        setRole(b, fx, py, 8, b.style.wall, 4, 'wall');
        // Behind pediment gabled roof back to main wall
        b.fill(fx, py, 4, fx, py, 7, b.style.roof, { phase: 4, role: 'roof' });
      }
      if (pxL === pxR) {
        setRole(b, 0, py + 1, 8, b.style.accent, 5, 'accent'); // Pediment acroterion ornament
      }
    }

    // Phase 4: Balustraded roof parapet + Central Coffered Rotunda Drum & Dome
    b.fill(-hw, yWallTop + 1, -8, hw, yWallTop + 1, 4, b.style.wallAlt, { phase: 4, role: 'roof' });
    for (let x = -hw; x <= hw; x++) {
      if (x % 2 === 0) {
        setRole(b, x, yWallTop + 2, -8, b.style.fence, 5, 'fence');
        if (Math.abs(x) > 6) setRole(b, x, yWallTop + 2, 4, b.style.fence, 5, 'fence');
      }
    }
    // Cylindrical drum + hemispherical dome with optional glass oculus
    b.cylinder(0, yWallTop + 2, -2, rotundaR, 4, b.style.wallAlt, true, { phase: 4, role: 'wallAlt' });
    for (const [dx, dz] of [
      [Math.round(rotundaR), 0],
      [-Math.round(rotundaR), 0],
      [0, Math.round(rotundaR)],
      [0, -Math.round(rotundaR)],
    ]) {
      setRole(b, dx, yWallTop + 3, -2 + dz, b.style.glass, 4, 'glass');
      setRole(b, dx, yWallTop + 4, -2 + dz, b.style.glass, 4, 'glass');
    }
    const domeBlock = domeMat === 'copper' ? 'copper_block' : domeMat === 'deepslate' ? 'deepslate_tiles' : b.style.roof;
    b.dome(0, yWallTop + 6, -2, rotundaR, domeBlock, true, { phase: 4, role: 'roof' });
    if (domeMat === 'glass_oculus') {
      b.circleFloor(0, yWallTop + 6 + Math.round(rotundaR), -2, 1.8, 'cyan_glass', { phase: 4, role: 'glass' });
    } else {
      setRole(b, 0, yWallTop + 6 + Math.round(rotundaR) + 1, -2, b.style.accent, 5, 'accent');
    }

    // Phase 5: Cypress trees flanking reflecting pool, classical urn lanterns & marble walk
    b.phase(5);
    for (let z = poolZ1; z <= poolZ2; z += 4) {
      b.lanternPost(-6, 0, z, 2);
      b.lanternPost(6, 0, z, 2);
      b.tree(-8, 0, z, 5, b.style.foliage, 'spruce');
      b.tree(8, 0, z, 5, b.style.foliage, 'spruce');
    }

    // Phase 6: Rotunda sculpture gallery, throne/banquet hall & upper library
    furnishGrandFloor(b, -hw + 2, podiumH, -6, hw - 2, 2, podiumH + 5, rng, 'throne');
    furnishGrandFloor(b, -hw + 2, podiumH + 6, -6, -4, 2, yWallTop, rng, 'library');
    furnishGrandFloor(b, 4, podiumH + 6, -6, hw - 2, 2, yWallTop, rng, 'royal_suite');
    return b;
  }

  // ==========================================================================
  // 8. BRUTALIST ATRIUM MANSION
  // ==========================================================================
  if (arch === 'brutalist_atrium_mansion') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'gray_concrete', wall: 'light_gray_concrete', wallAlt: 'gray_concrete', trim: 'stripped_spruce_log', trimSlab: 'spruce_slab', pillar: 'basalt_pillar', roof: 'gray_concrete', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'spruce_planks', roofTrimSlab: 'spruce_slab', floor: 'spruce_planks', accent: 'sea_lantern', glass: 'tinted_glass', fence: 'iron_bars', path: 'andesite', foliage: 'azalea_leaves', light: 'sea_lantern', carpet: 'carpet_cream', ground: 'grass_block' },
      { foundation: 'basalt_pillar', wall: 'deepslate_bricks', wallAlt: 'gray_concrete', trim: 'birch_planks', trimSlab: 'birch_slab', pillar: 'basalt_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'birch_planks', roofTrimSlab: 'birch_slab', floor: 'birch_planks', accent: 'sea_lantern', glass: 'tinted_glass', fence: 'iron_bars', path: 'andesite', foliage: 'oak_leaves', light: 'sea_lantern', carpet: 'carpet_cream', ground: 'grass_block' },
      { foundation: 'gray_concrete', wall: 'white_concrete', wallAlt: 'gray_concrete', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'gray_concrete', roof: 'white_concrete', roofStair: 'quartz_stairs', roofSlab: 'quartz_slab', roofTrim: 'gray_concrete', roofTrimSlab: 'deepslate_slab', floor: 'dark_oak_planks', accent: 'sea_lantern', glass: 'cyan_glass', fence: 'iron_bars', path: 'quartz_block', foliage: 'azalea_leaves', light: 'sea_lantern', carpet: 'carpet_blue', ground: 'grass_block' },
      { foundation: 'andesite', wall: 'light_gray_concrete', wallAlt: 'stone', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'dark_oak_log', roof: 'light_gray_concrete', roofStair: 'stone_brick_stairs', roofSlab: 'stone_brick_slab', roofTrim: 'dark_oak_planks', roofTrimSlab: 'dark_oak_slab', floor: 'oak_planks', accent: 'glowstone', glass: 'glass_block', fence: 'iron_bars', path: 'gravel', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_emerald', ground: 'grass_block' },
      { foundation: 'cobbled_deepslate', wall: 'sandstone', wallAlt: 'deepslate_bricks', trim: 'stripped_oak_log', trimSlab: 'sandstone_slab', pillar: 'basalt_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'sandstone', roofTrimSlab: 'sandstone_slab', floor: 'birch_planks', accent: 'glowstone', glass: 'amber_glass', fence: 'iron_bars', path: 'sandstone', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'sand' },
      { foundation: 'blackstone_bricks', wall: 'blackstone_bricks', wallAlt: 'gray_concrete', trim: 'oak_planks', trimSlab: 'oak_slab', pillar: 'basalt_pillar', roof: 'blackstone_bricks', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab', roofTrim: 'oak_planks', roofTrimSlab: 'oak_slab', floor: 'oak_planks', accent: 'sea_lantern', glass: 'tinted_glass', fence: 'iron_bars', path: 'deepslate_bricks', foliage: 'azalea_leaves', light: 'sea_lantern', carpet: 'carpet_red', ground: 'grass_block' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const outerW = Number(meta.params.outerW || 22);
    const outerD = Number(meta.params.outerD || 18);
    const bridgeAxis = String(meta.params.bridgeAxis || 'x');
    const doubleBridge = Boolean(meta.params.doubleBridge);
    const cantileverWing = Boolean(meta.params.cantileverWing);
    const atriumTree = Boolean(meta.params.atriumTree);
    const hw = Math.floor(outerW / 2);
    const hd = Math.floor(outerD / 2);
    const inW = Math.max(3, hw - 6);
    const inD = Math.max(3, hd - 6);

    // Phase 1: Monolithic concrete podium + sunken inner atrium water court
    b.phase(1);
    b.groundPad(-hw - 5, -hd - 5, hw + 5, hd + 6, 0);
    b.fill(-hw, 1, -hd, hw, 1, hd, b.style.foundation, { role: 'foundation' });
    // Central sunken atrium reflecting pond & botanical island
    b.fill(-inW, 1, -inD, inW, 1, inD, 'water', { phase: 1 });
    b.fill(-inW, 0, -inD, inW, 0, inD, b.style.foundation, { phase: 1 });
    b.fill(-2, 1, -2, 2, 1, 2, 'moss_block', { phase: 1 });

    // Phase 2: Two-story courtyard donut floors + floating indoor skybridge(s)!
    b.phase(2);
    // Floor 1 perimeter ring
    b.fill(-hw + 1, 1, -hd + 1, hw - 1, 1, hd - 1, b.style.floor, { role: 'floor' });
    b.fill(-inW, 1, -inD, inW, 1, inD, 'water', { phase: 1 });
    b.fill(-2, 1, -2, 2, 1, 2, 'moss_block', { phase: 1 });
    // Floor 2 perimeter ring (y=7)
    b.fill(-hw + 1, 7, -hd + 1, hw - 1, 7, hd - 1, b.style.floor, { role: 'floor' });
    b.clear(-inW, 7, -inD, inW, 7, inD);
    // Floating indoor glass-and-timber skybridge spanning across open atrium at y=7
    if (bridgeAxis === 'x' || doubleBridge) {
      b.fill(-inW, 7, -1, inW, 7, 1, b.style.trim, { phase: 2, role: 'floor' });
      for (let x = -inW; x <= inW; x++) {
        setRole(b, x, 8, -1, 'glass_pane', 3, 'glass');
        setRole(b, x, 8, 1, 'glass_pane', 3, 'glass');
        if (x % 3 === 0) setRole(b, x, 6, 0, b.style.light, 5, 'light', { half: 'top' });
      }
    }
    if (bridgeAxis === 'z' || doubleBridge) {
      b.fill(-1, 7, -inD, 1, 7, inD, b.style.trim, { phase: 2, role: 'floor' });
      for (let z = -inD; z <= inD; z++) {
        setRole(b, -1, 8, z, 'glass_pane', 3, 'glass');
        setRole(b, 1, 8, z, 'glass_pane', 3, 'glass');
      }
    }

    // Phase 3: Bold brutalist outer concrete shell with timber soffits & full-height inner atrium glass
    b.phase(3);
    b.hollowBox(-hw, 2, -hd, hw, 12, hd, b.style.wall, { phase: 3, role: 'wall', exteriorWall: true });
    // Contrasting 2-color horizontal upper brutalist band
    b.hollowBox(-hw, 7, -hd, hw, 7, hd, b.style.wallAlt, { phase: 3, role: 'wallAlt', exteriorWall: true });
    // Recessed horizontal ribbon windows along outer facade
    for (let x = -hw + 3; x <= hw - 3; x++) {
      if (Math.abs(x) % 5 === 0) continue;
      setRole(b, x, 3, hd, b.style.glass, 3, 'glass', { exteriorWall: true });
      setRole(b, x, 4, hd, b.style.glass, 3, 'glass', { exteriorWall: true });
      setRole(b, x, 9, hd, b.style.glass, 3, 'glass', { exteriorWall: true });
      setRole(b, x, 10, hd, b.style.glass, 3, 'glass', { exteriorWall: true });
      setRole(b, x, 9, -hd, b.style.glass, 3, 'glass', { exteriorWall: true });
      setRole(b, x, 10, -hd, b.style.glass, 3, 'glass', { exteriorWall: true });
    }
    // Warm vertical timber louver entry recess
    b.clear(-2, 2, hd, 2, 5, hd);
    b.doorway(0, 2, hd - 1, 'south', true, false);
    b.fill(-3, 2, hd, -3, 6, hd, b.style.trim, { phase: 3, role: 'trim' });
    b.fill(3, 2, hd, 3, 6, hd, b.style.trim, { phase: 3, role: 'trim' });

    // Full-height floor-to-ceiling inner glass curtain walls facing the atrium!
    b.hollowBox(-inW - 1, 2, -inD - 1, inW + 1, 12, inD + 1, b.style.glass, { phase: 3, role: 'glass' });
    b.pillars(-inW - 1, 2, -inD - 1, inW + 1, 12, inD + 1, b.style.pillar, { phase: 3, role: 'pillar' });
    // Clear skybridge portals into inner walls
    b.clear(-inW - 1, 8, -1, -inW - 1, 10, 1);
    b.clear(inW + 1, 8, -1, inW + 1, 10, 1);
    b.clear(-1, 8, -inD - 1, 1, 10, -inD - 1);
    b.clear(-1, 8, inD + 1, 1, 10, inD + 1);

    // Optional cantilevered 3rd-floor brutalist overhang box
    if (cantileverWing) {
      b.fill(1, 13, -hd, hw + 3, 13, -2, b.style.wallAlt, { phase: 2, role: 'floor' });
      b.hollowBox(1, 14, -hd, hw + 3, 17, -2, b.style.wallAlt, { phase: 3, role: 'wallAlt', exteriorWall: true });
      for (let x = 3; x <= hw + 1; x++) {
        setRole(b, x, 15, -2, b.style.glass, 3, 'glass', { exteriorWall: true });
        setRole(b, x, 16, -2, b.style.glass, 3, 'glass', { exteriorWall: true });
      }
      b.flatModernRoof(1, 18, -hd, hw + 3, -2, 1, false);
    }

    // Phase 4: Bold concrete roof rim + giant structural glazed roof atrium skylight!
    b.phase(4);
    b.fill(-hw - 1, 13, -hd - 1, hw + 1, 13, hd + 1, b.style.roof, { role: 'roof' });
    // Glazed atrium roof skylight grid
    for (let x = -inW; x <= inW; x++) {
      for (let z = -inD; z <= inD; z++) {
        const isBeam = x % 4 === 0 || z % 4 === 0;
        setRole(b, x, 13, z, isBeam ? b.style.trim : 'glass_block', 4, isBeam ? 'roofTrim' : 'glass');
      }
    }
    // Roof parapet trim
    b.hollowBox(-hw - 1, 14, -hd - 1, hw + 1, 14, hd + 1, b.style.roofTrimSlab || 'deepslate_slab', { phase: 4, half: 'bottom' });

    // Phase 5: Central atrium indoor tree, exterior stepping stones, minimal architectural fins & lanterns
    b.phase(5);
    if (atriumTree) {
      b.tree(0, 1, 0, 7, b.style.foliage, 'oak');
    } else {
      buildCourtyardFountain(b, 0, 1, 0, 2, b.style.wallAlt, b.style.trimSlab || 'spruce_slab', 'sea_lantern');
    }
    for (let z = hd + 1; z <= hd + 5; z += 2) {
      b.fill(-2, 0, z, 2, 0, z, b.style.path, { phase: 1, role: 'path' });
    }
    b.lanternPost(-4, 0, hd + 4, 2);
    b.lanternPost(4, 0, hd + 4, 2);
    b.tree(-hw - 4, 0, hd + 2, 6, b.style.foliage, 'spruce');
    b.tree(hw + 4, 0, -hd - 2, 6, b.style.foliage, 'spruce');

    // Phase 6: Minimalist gallery interiors in north, south, east & west wings (both floors!)
    furnishGrandFloor(b, -hw + 2, 1, -hd + 2, hw - 2, -inD - 2, 6, rng, 'modern_lounge');
    furnishGrandFloor(b, -hw + 2, 7, -hd + 2, hw - 2, -inD - 2, 12, rng, 'royal_suite');
    furnishGrandFloor(b, -hw + 2, 1, inD + 2, -2, hd - 2, 6, rng, 'banquet');
    furnishGrandFloor(b, 2, 7, inD + 2, hw - 2, hd - 2, 12, rng, 'library');
    // East & West side gallery rugs, art walls, chests & hanging lights
    b.phase(6);
    for (const side of [-1, 1]) {
      const gx = side < 0 ? -hw + 3 : hw - 3;
      for (let z = -inD; z <= inD; z += 2) {
        setRole(b, gx, 2, z, b.style.carpet, 6);
        setRole(b, gx, 8, z, b.style.carpet, 6);
      }
      setRole(b, side < 0 ? -hw + 1 : hw - 1, 2, 0, 'bookshelf', 6);
      setRole(b, side < 0 ? -hw + 1 : hw - 1, 3, 0, 'bookshelf', 6);
      setRole(b, side < 0 ? -hw + 1 : hw - 1, 8, 0, 'chest', 6, undefined, { facing: side < 0 ? 'east' : 'west' });
      setRole(b, gx, 6, 0, b.style.light, 6, 'light', { half: 'top' });
      setRole(b, gx, 12, 0, b.style.light, 6, 'light', { half: 'top' });
    }
    return b;
  }

  // ==========================================================================
  // 9. TUDOR LORD ESTATE
  // ==========================================================================
  if (arch === 'tudor_lord_estate') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'diorite', wallAlt: 'white_terracotta', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'dark_oak_planks', roofTrimStair: 'dark_oak_stairs', roofTrimSlab: 'dark_oak_slab', floor: 'oak_planks', accent: 'bricks', glass: 'glass_pane', fence: 'dark_oak_fence', path: 'cobblestone', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'grass_block' },
      { foundation: 'cobblestone', foundationStair: 'cobble_stairs', foundationSlab: 'cobble_slab', wall: 'white_terracotta', wallAlt: 'diorite', trim: 'oak_planks', trimSlab: 'oak_slab', pillar: 'dark_oak_log', roof: 'dark_oak_planks', roofStair: 'dark_oak_stairs', roofSlab: 'dark_oak_slab', roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab', floor: 'oak_planks', accent: 'bricks', glass: 'glass_pane', fence: 'oak_fence', path: 'gravel', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_emerald', ground: 'grass_block' },
      { foundation: 'bricks', foundationStair: 'brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'white_terracotta', wallAlt: 'bricks', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'bricks', roofTrimStair: 'brick_stairs', roofTrimSlab: 'dark_oak_slab', floor: 'spruce_planks', accent: 'bricks', glass: 'glass_pane', fence: 'dark_oak_fence', path: 'cobblestone', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'grass_block' },
      { foundation: 'cobbled_deepslate', foundationStair: 'deepslate_stairs', foundationSlab: 'deepslate_slab', wall: 'diorite', wallAlt: 'stripped_spruce_log', trim: 'spruce_planks', trimSlab: 'spruce_slab', pillar: 'spruce_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab', floor: 'spruce_planks', accent: 'stone_bricks', glass: 'glass_pane', fence: 'spruce_fence', path: 'gravel', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_blue', ground: 'grass_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'quartz_block', wallAlt: 'diorite', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'cherry_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'cherry_planks', roofTrimStair: 'cherry_stairs', roofTrimSlab: 'cherry_slab', floor: 'birch_planks', accent: 'bricks', glass: 'glass_pane', fence: 'dark_oak_fence', path: 'diorite', foliage: 'cherry_leaves', light: 'lantern', carpet: 'carpet_cream', ground: 'grass_block' },
      { foundation: 'blackstone_bricks', foundationStair: 'blackstone_stairs', foundationSlab: 'blackstone_slab', wall: 'white_terracotta', wallAlt: 'tuff_bricks', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'dark_oak_log', roof: 'blackstone_bricks', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab', roofTrim: 'dark_oak_planks', roofTrimStair: 'dark_oak_stairs', roofTrimSlab: 'dark_oak_slab', floor: 'dark_oak_planks', accent: 'nether_bricks', glass: 'tinted_glass', fence: 'iron_bars', path: 'cobbled_deepslate', foliage: 'spruce_leaves', light: 'soul_lantern', carpet: 'carpet_red', ground: 'moss_block' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const centerW = Number(meta.params.centerW || 12);
    const wingD = Number(meta.params.wingD || 14);
    const chimneyClusters = Number(meta.params.chimneyClusters || 2);
    const gatehousePorch = Boolean(meta.params.gatehousePorch);
    const hedgeMaze = Boolean(meta.params.hedgeMaze);
    const hcw = Math.floor(centerW / 2);
    const wingW = 7;

    // Phase 1: Stone manor plinth across 3-wing E-plan / H-plan footprint
    b.phase(1);
    b.groundPad(-hcw - wingW - 5, -10, hcw + wingW + 5, wingD + 6, 0);
    // Central great hall plinth
    b.fill(-hcw, 1, -7, hcw, 2, 1, b.style.foundation, { role: 'foundation' });
    // Left & right projecting wings
    b.fill(-hcw - wingW, 1, -7, -hcw, 2, wingD - 7, b.style.foundation, { role: 'foundation' });
    b.fill(hcw, 1, -7, hcw + wingW, 2, wingD - 7, b.style.foundation, { role: 'foundation' });

    // Phase 2: Ground stone floor (y=2) & jettied overhanging upper timber floor (y=7)
    b.phase(2);
    b.fill(-hcw + 1, 2, -6, hcw - 1, 2, 0, b.style.floor, { role: 'floor' });
    b.fill(-hcw - wingW + 1, 2, -6, -hcw - 1, 2, wingD - 8, b.style.floor, { role: 'floor' });
    b.fill(hcw + 1, 2, -6, hcw + wingW - 1, 2, wingD - 8, b.style.floor, { role: 'floor' });
    // Jettied upper floor (+1 block overhang all around!)
    b.fill(-hcw - wingW - 1, 7, -8, hcw + wingW + 1, 7, 2, b.style.floor, { role: 'floor' });
    b.fill(-hcw - wingW - 1, 7, -8, -hcw + 1, 7, wingD - 6, b.style.floor, { role: 'floor' });
    b.fill(hcw - 1, 7, -8, hcw + wingW + 1, 7, wingD - 6, b.style.floor, { role: 'floor' });

    // Phase 3: Stone ground walls + overhanging half-timbered upper floors with corbel brackets
    b.phase(3);
    // Ground story stonework
    b.texturedWallBox(-hcw, 3, -7, hcw, 6, 1, b.style.foundation, ['stone_bricks', 'cobblestone'], b.style.pillar, rng);
    b.texturedWallBox(-hcw - wingW, 3, -7, -hcw, 6, wingD - 7, b.style.foundation, ['stone_bricks'], b.style.pillar, rng);
    b.texturedWallBox(hcw, 3, -7, hcw + wingW, 6, wingD - 7, b.style.foundation, ['stone_bricks'], b.style.pillar, rng);
    // Open passages between center hall and side wings
    b.clear(-hcw, 3, -5, -hcw, 5, -1);
    b.clear(hcw, 3, -5, hcw, 5, -1);

    // Jettied upper half-timbered walls (protruding 1 block outward with stair corbels!)
    b.texturedWallBox(-hcw - 1, 8, -8, hcw + 1, 12, 2, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.texturedWallBox(-hcw - wingW - 1, 8, -8, -hcw + 1, 12, wingD - 6, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.texturedWallBox(hcw - 1, 8, -8, hcw + wingW + 1, 12, wingD - 6, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.clear(-hcw, 8, -6, -hcw, 11, 0);
    b.clear(hcw, 8, -6, hcw, 11, 0);

    // Half-timber vertical stud frames & jetty corbel brackets along front faces
    for (let x = -hcw - wingW; x <= hcw + wingW; x += 3) {
      b.fill(x, 8, -8, x, 12, -8, b.style.pillar, { phase: 3, role: 'pillar', axis: 'y' });
      setRole(b, x, 6, -8, b.style.roofTrimStair || 'dark_oak_stairs', 5, 'trim', { facing: 'south', half: 'top' });
    }
    for (const wx of [-hcw - Math.floor(wingW / 2), hcw + Math.floor(wingW / 2)]) {
      b.recessedWindow(wx - 1, 4, wingD - 7, 3, 2, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'dark_oak_stairs' });
      b.recessedWindow(wx - 1, 9, wingD - 6, 3, 2, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'dark_oak_stairs', flowerBlock: 'flower_red' });
    }

    // Central projecting Tudor gatehouse porch
    if (gatehousePorch) {
      b.hollowBox(-3, 2, 1, 3, 12, 4, b.style.wall, { phase: 3, role: 'wall', exteriorWall: true });
      b.pillars(-3, 2, 1, 3, 12, 4, b.style.pillar, { phase: 3, role: 'pillar' });
      b.clear(-2, 3, 1, 2, 6, 1);
      b.doorway(0, 3, 4, 'south', true, true);
      b.recessedWindow(-1, 9, 4, 3, 2, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'dark_oak_stairs', flowerBlock: 'flower_gold' });
      b.gabledRoof(-3, 13, 1, 3, 4, 'z', 1, false);
    } else {
      b.doorway(0, 3, 1, 'south', true, true);
      b.recessedWindow(-2, 9, 2, 5, 2, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'dark_oak_stairs' });
    }

    // Phase 4: Intersecting steep Tudor cross-gabled roofs
    b.gabledRoof(-hcw - 1, 13, -8, hcw + 1, 2, 'x', 1, true);
    b.gabledRoof(-hcw - wingW - 1, 13, -8, -hcw + 1, wingD - 6, 'z', 1, true);
    b.gabledRoof(hcw - 1, 13, -8, hcw + wingW + 1, wingD - 6, 'z', 1, true);

    // Phase 5: Clustered Elizabethan brick chimneys + boxwood hedge garden court
    b.phase(5);
    const chimSpots: [number, number][] = [
      [-hcw - wingW - 1, -3],
      [hcw + wingW + 1, -3],
      [-3, -8],
      [3, -8],
    ];
    for (let c = 0; c < Math.min(chimneyClusters, chimSpots.length); c++) {
      const [cx, cz] = chimSpots[c];
      b.fill(cx, 1, cz, cx, 21, cz, b.style.accent, { phase: 5, role: 'accent' });
      b.fill(cx, 1, cz + 1, cx, 20, cz + 1, b.style.accent, { phase: 5, role: 'accent' });
      setRole(b, cx, 22, cz, 'campfire', 5);
      setRole(b, cx, 21, cz + 1, 'stone_wall', 5);
    }
    if (hedgeMaze) {
      buildFormalGarden(b, -hcw + 1, 5, hcw - 1, wingD + 3, 0, {
        hedge: b.style.foliage,
        path: b.style.path,
        flowerA: 'flower_red',
        flowerB: 'flower_gold',
        light: b.style.light,
      });
    } else {
      buildCourtyardFountain(b, 0, 0, wingD - 2, 3, b.style.foundation, b.style.foundationSlab || 'stone_brick_slab', b.style.light);
    }
    b.tree(-hcw - wingW - 3, 0, wingD - 3, 6, b.style.foliage, 'oak');
    b.tree(hcw + wingW + 3, 0, wingD - 3, 6, b.style.foliage, 'oak');

    // Phase 6: Great Elizabethan banquet hall, library wing & lord chambers
    furnishGrandFloor(b, -hcw + 1, 2, -6, hcw - 1, 0, 6, rng, 'banquet');
    buildHearthFireplace(b, 0, 2, -6, 1, b.style.accent, b.style.trimSlab || 'dark_oak_slab');
    furnishGrandFloor(b, -hcw - wingW + 1, 2, -6, -hcw - 1, wingD - 8, 6, rng, 'library');
    furnishGrandFloor(b, hcw + 1, 2, -6, hcw + wingW - 1, wingD - 8, 6, rng, 'royal_suite');
    furnishGrandFloor(b, -hcw + 1, 7, -6, hcw - 1, 0, 12, rng, 'royal_suite');
    return b;
  }

  // ==========================================================================
  // 10. COASTAL AMALFI CLIFF ESTATE
  // ==========================================================================
  if (arch === 'coastal_amalfi_cliff_estate') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'cut_sandstone', foundationStair: 'sandstone_stairs', foundationSlab: 'sandstone_slab', wall: 'white_terracotta', wallAlt: 'sandstone', trim: 'terracotta', trimSlab: 'sandstone_slab', pillar: 'quartz_pillar', roof: 'bricks', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'terracotta', roofTrimSlab: 'sandstone_slab', floor: 'birch_planks', accent: 'copper_block', glass: 'cyan_glass', fence: 'oak_fence', path: 'sandstone', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'sandstone' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'white_terracotta', wallAlt: 'diorite', trim: 'bricks', trimSlab: 'sandstone_slab', pillar: 'stripped_oak_log', roof: 'bricks', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'red_terracotta', roofTrimSlab: 'sandstone_slab', floor: 'oak_planks', accent: 'terracotta', glass: 'glass_pane', fence: 'oak_fence', path: 'cobblestone', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'stone' },
      { foundation: 'white_concrete', foundationStair: 'quartz_stairs', foundationSlab: 'quartz_slab', wall: 'white_concrete', wallAlt: 'quartz_block', trim: 'cyan_terracotta', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'white_concrete', roofTrimSlab: 'quartz_slab', floor: 'birch_planks', accent: 'copper_block', glass: 'cyan_glass', fence: 'birch_fence', path: 'quartz_block', foliage: 'azalea_leaves', light: 'sea_lantern', carpet: 'carpet_blue', ground: 'diorite' },
      { foundation: 'andesite', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'diorite', wallAlt: 'sandstone', trim: 'cut_sandstone', trimSlab: 'sandstone_slab', pillar: 'quartz_pillar', roof: 'terracotta', roofStair: 'mud_brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'sandstone', roofTrimSlab: 'sandstone_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'cyan_glass', fence: 'oak_fence', path: 'sandstone', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'stone' },
      { foundation: 'cut_sandstone', foundationStair: 'sandstone_stairs', foundationSlab: 'sandstone_slab', wall: 'sandstone', wallAlt: 'white_terracotta', trim: 'birch_planks', trimSlab: 'birch_slab', pillar: 'stripped_oak_log', roof: 'acacia_planks', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'sandstone', roofTrimSlab: 'sandstone_slab', floor: 'birch_planks', accent: 'copper_warm', glass: 'glass_pane', fence: 'oak_fence', path: 'sandstone', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_emerald', ground: 'sandstone' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'terracotta', wallAlt: 'white_terracotta', trim: 'red_terracotta', trimSlab: 'sandstone_slab', pillar: 'quartz_pillar', roof: 'bricks', roofStair: 'brick_stairs', roofSlab: 'sandstone_slab', roofTrim: 'copper_block', roofTrimSlab: 'copper_slab', floor: 'oak_planks', accent: 'gold_block', glass: 'amber_glass', fence: 'oak_fence', path: 'cobblestone', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'stone' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const tSide = Number(meta.params.towerSide || 1);
    const towerH = Number(meta.params.towerH || 20);
    const hasDome = Boolean(meta.params.hasDome);
    const pergola = Boolean(meta.params.pergola);

    // Phase 1: Coastal sea cove water + stepped rocky Mediterranean cliff + vaulted sea grotto
    b.phase(1);
    b.fill(-17, 0, -14, 17, 0, 14, 'water');
    // Stepped limestone cliff mass rising from z=6 back to z=-14 (hollow-shelled rock face)
    for (let x = -16; x <= 16; x++) {
      for (let z = -14; z <= 6; z++) {
        const slopeH = clampCoord(Math.round((6 - z) * 0.72 + Math.sin(x * 0.3 + v) * 1.4), 1, 14);
        const onOuter = x === -16 || x === 16 || z === -14 || z >= 4;
        for (let y = 0; y <= slopeH; y++) {
          const nearSurf = y >= slopeH - 1 || y === 0;
          if (!onOuter && !nearSurf) continue;
          setRole(b, x, y, z, rng.chance(0.25) ? 'stone' : b.style.foundation, 1, 'foundation');
        }
      }
    }
    // Carve arched sea grotto cave at waterline (z in [1, 6], x in [-4, 4])
    b.clear(-3, 1, 1, 3, 4, 6);
    b.clear(-2, 5, 2, 2, 5, 6);
    b.fill(-3, 0, 1, 3, 0, 8, 'water', { phase: 1 });
    setRole(b, 0, 5, 3, 'sea_lantern', 5, 'light');
    // Wooden boat mooring dock projecting out into sea cove
    b.fill(-2, 1, 7, 2, 1, 13, 'oak_planks', { phase: 2, role: 'floor' });
    for (const [px, pz] of [
      [-2, 7],
      [2, 7],
      [-2, 13],
      [2, 13],
    ]) {
      b.fill(px, 0, pz, px, 2, pz, 'oak_log', { phase: 1, axis: 'y' });
    }
    b.lanternPost(2, 1, 13, 2);

    // Phase 2 & 3: Three cascading cliffside villa tiers + arched coastal loggias
    // Tier 1 (lower sea terrace, y=6, z in [-2, 6])
    b.fill(-12, 6, -2, 12, 6, 6, b.style.wallAlt, { phase: 2, role: 'floor' });
    b.texturedWallBox(-11, 7, -3, 11, 11, 3, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    // Arched loggia openings along Tier 1 front
    for (let x = -8; x <= 8; x += 4) {
      b.clear(x - 1, 7, 3, x + 1, 9, 3);
      setRole(b, x, 10, 3, b.style.trimSlab || 'sandstone_slab', 3, 'trim', { half: 'top' });
    }

    // Tier 2 (middle sun terrace, y=12, z in [-8, 1])
    b.fill(-13, 12, -8, 13, 12, 1, b.style.wall, { phase: 2, role: 'floor' });
    b.texturedWallBox(-12, 13, -9, 10, 17, -2, b.style.wallAlt, [b.style.wall], b.style.pillar, rng);
    b.recessedWindow(-8, 14, -2, 3, 2, 'x', 'south', { sillBlock: b.style.foundationStair || 'sandstone_stairs', flowerBlock: 'flower_red' });
    b.recessedWindow(3, 14, -2, 3, 2, 'x', 'south', { sillBlock: b.style.foundationStair || 'sandstone_stairs', flowerBlock: 'flower_gold' });
    b.doorway(-1, 13, -2, 'south', true, false);
    // Cliffside plunge pool on Tier 1 terrace
    b.fill(-10, 6, 4, -4, 6, 5, 'water', { phase: 2 });
    b.fill(-10, 5, 4, -4, 5, 5, 'sea_lantern', { phase: 2 });

    // Tier 3 (upper belvedere villa crown, y=18, z in [-14, -6])
    b.fill(-10, 18, -14, 10, 18, -6, b.style.floor, { phase: 2, role: 'floor' });
    b.texturedWallBox(-9, 19, -14, 9, 23, -7, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.recessedWindow(-5, 20, -7, 3, 2, 'x', 'south', { sillBlock: b.style.foundationStair || 'sandstone_stairs' });
    b.recessedWindow(2, 20, -7, 3, 2, 'x', 'south', { sillBlock: b.style.foundationStair || 'sandstone_stairs' });

    // Slender Italian Campanile Bell Tower on `tSide`
    const bx = tSide > 0 ? 11 : -11;
    const bz = -6;
    b.hollowBox(bx - 2, 6, bz - 2, bx + 2, 6 + towerH, bz + 2, b.style.wall, { phase: 3, role: 'wall', exteriorWall: true });
    b.pillars(bx - 2, 6, bz - 2, bx + 2, 6 + towerH, bz + 2, b.style.pillar, { phase: 3, role: 'pillar' });
    // Open belfry arches at top
    const bTop = 6 + towerH;
    b.clear(bx - 1, bTop - 3, bz + 2, bx + 1, bTop - 1, bz + 2);
    b.clear(bx - 1, bTop - 3, bz - 2, bx + 1, bTop - 1, bz - 2);
    b.clear(bx - 2, bTop - 3, bz - 1, bx - 2, bTop - 1, bz + 1);
    b.clear(bx + 2, bTop - 3, bz - 1, bx + 2, bTop - 1, bz + 1);
    setRole(b, bx, bTop - 2, bz, 'gold_block', 5, 'accent'); // hanging bell
    setRole(b, bx, bTop - 1, bz, 'chain', 5);
    b.hipRoof(bx - 2, bTop + 1, bz - 2, bx + 2, bz + 2, 1);

    // Phase 4: Terracotta hip roofs or Santorini cyan-copper domes
    if (hasDome) {
      b.fill(-9, 24, -14, 9, 24, -7, b.style.wall, { phase: 4, role: 'roof' });
      buildOnionDome(b, 0, 25, -10, 4.2, 7, b.style.roof, b.style.roofTrim, b.style.accent);
    } else {
      b.hipRoof(-9, 24, -14, 9, -7, 1);
    }

    // Phase 5: Leafy Mediterranean pergola, cliffside winding stone stairs, lemon/azalea planters
    b.phase(5);
    if (pergola) {
      for (const px of [3, 9]) {
        b.fill(px, 13, 1, px, 16, 1, b.style.fence, { phase: 5, role: 'fence' });
      }
      for (let x = 3; x <= 9; x++) {
        for (let z = -2; z <= 1; z++) {
          setRole(b, x, 16, z, (x + z) % 2 === 0 ? b.style.foliage : 'oak_slab', 5, 'foliage', { half: 'top' });
        }
      }
    }
    // Exterior cliffside stairs connecting pier -> tier 1 -> tier 2
    for (let s = 0; s < 5; s++) {
      setRole(b, -tSide * (6 + s), 2 + s, 6, b.style.foundationStair || 'sandstone_stairs', 2, 'foundation', { facing: tSide > 0 ? 'west' : 'east' });
      setRole(b, -tSide * (12), 7 + s, 2 - s, b.style.foundationStair || 'sandstone_stairs', 2, 'foundation', { facing: 'north' });
    }
    b.tree(-14, 10, -8, 5, b.style.foliage, 'oak');
    b.tree(14, 10, -10, 5, b.style.foliage, 'oak');

    // Phase 6: Sunlit Mediterranean interiors across all 3 villa tiers
    furnishGrandFloor(b, -9, 6, -2, 9, 2, 11, rng, 'modern_lounge');
    furnishGrandFloor(b, -10, 12, -8, 8, -3, 17, rng, 'banquet');
    furnishGrandFloor(b, -7, 18, -13, 7, -8, 23, rng, 'royal_suite');
    return b;
  }

  // ==========================================================================
  // 11. NORDIC FJORD FORTRESS HALL
  // ==========================================================================
  if (arch === 'nordic_fjord_fortress_hall') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'cobbled_deepslate', foundationStair: 'deepslate_stairs', foundationSlab: 'deepslate_slab', wall: 'spruce_planks', wallAlt: 'stripped_spruce_log', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'spruce_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'spruce_planks', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab', floor: 'spruce_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'spruce_fence', path: 'gravel', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'snow_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'spruce_planks', wallAlt: 'oak_planks', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'spruce_log', roof: 'deepslate_bricks', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'oak_planks', roofTrimStair: 'oak_stairs', roofTrimSlab: 'oak_slab', floor: 'oak_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'spruce_fence', path: 'cobblestone', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_blue', ground: 'grass_block' },
      { foundation: 'cobbled_deepslate', foundationStair: 'deepslate_stairs', foundationSlab: 'deepslate_slab', wall: 'dark_oak_planks', wallAlt: 'spruce_planks', trim: 'stripped_spruce_log', trimSlab: 'spruce_slab', pillar: 'dark_oak_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'snow_block', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab', floor: 'dark_oak_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'dark_oak_fence', path: 'cobbled_deepslate', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'snow_block' },
      { foundation: 'tuff_bricks', foundationStair: 'deepslate_stairs', foundationSlab: 'deepslate_slab', wall: 'spruce_planks', wallAlt: 'diorite', trim: 'deepslate_bricks', trimSlab: 'deepslate_slab', pillar: 'spruce_log', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'copper_block', roofTrimStair: 'copper_stairs', roofTrimSlab: 'copper_slab', floor: 'spruce_planks', accent: 'iron_block', glass: 'glass_pane', fence: 'spruce_fence', path: 'gravel', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_blue', ground: 'grass_block' },
      { foundation: 'cobblestone', foundationStair: 'cobble_stairs', foundationSlab: 'cobble_slab', wall: 'oak_planks', wallAlt: 'spruce_planks', trim: 'dark_oak_planks', trimSlab: 'dark_oak_slab', pillar: 'oak_log', roof: 'spruce_planks', roofStair: 'spruce_stairs', roofSlab: 'spruce_slab', roofTrim: 'dark_oak_planks', roofTrimStair: 'dark_oak_stairs', roofTrimSlab: 'dark_oak_slab', floor: 'oak_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'oak_fence', path: 'cobblestone', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'grass_block' },
      { foundation: 'blackstone_bricks', foundationStair: 'blackstone_stairs', foundationSlab: 'blackstone_slab', wall: 'spruce_planks', wallAlt: 'blackstone_bricks', trim: 'basalt_pillar', trimSlab: 'blackstone_slab', pillar: 'dark_oak_log', roof: 'blackstone_bricks', roofStair: 'blackstone_stairs', roofSlab: 'blackstone_slab', roofTrim: 'gold_block', roofTrimStair: 'spruce_stairs', roofTrimSlab: 'spruce_slab', floor: 'dark_oak_planks', accent: 'gold_block', glass: 'tinted_glass', fence: 'iron_bars', path: 'blackstone_bricks', foliage: 'spruce_leaves', light: 'soul_lantern', carpet: 'carpet_red', ground: 'snow_block' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const hallW = Number(meta.params.hallW || 18);
    const bastionH = Number(meta.params.bastionH || 5);
    const towerMode = String(meta.params.towerMode || 'right');
    const roofTiers = Number(meta.params.roofTiers || 2);
    const rampStyle = String(meta.params.rampStyle || 'straight');
    const hw = Math.floor(hallW / 2);

    // Phase 1: Elevated stone fjord bastion terrace with battered retaining rampart
    b.phase(1);
    b.groundPad(-hw - 7, -12, hw + 7, 15, 0);
    buildIshigakiBase(b, 0, -2, hw + 2, 8, 1, bastionH, b.style.foundation, 'stone_bricks', 'deepslate_bricks', rng);
    // Bastion battlements
    for (let x = -hw - 2; x <= hw + 2; x += 2) {
      if (Math.abs(x) <= 2) continue;
      setRole(b, x, bastionH + 1, 6, b.style.foundation, 5, 'foundation');
      setRole(b, x, bastionH + 1, -10, b.style.foundation, 5, 'foundation');
    }

    // Phase 2: Great Hall timber floor + sweeping timber approach ramp from ground up to bastion
    b.phase(2);
    b.fill(-hw + 1, bastionH, -7, hw - 1, bastionH, 3, b.style.floor, { role: 'floor' });
    const rampW = rampStyle === 'grand_wide' ? 3 : 2;
    for (let s = 0; s < bastionH; s++) {
      const rxOff = rampStyle === 'angled' ? Math.round(s * 0.7) : 0;
      const rz = 7 + s * 1.4;
      b.fill(-rampW + rxOff, 1, Math.round(rz), rampW + rxOff, bastionH - s - 1, Math.round(rz), b.style.pillar, { phase: 1, axis: 'y' });
      b.fill(-rampW + rxOff, bastionH - s, Math.round(rz), rampW + rxOff, bastionH - s, Math.round(rz), b.style.roofTrimStair || 'spruce_stairs', {
        phase: 2,
        facing: 'north',
      });
      setRole(b, -rampW - 1 + rxOff, bastionH - s + 1, Math.round(rz), b.style.fence, 5, 'fence');
      setRole(b, rampW + 1 + rxOff, bastionH - s + 1, Math.round(rz), b.style.fence, 5, 'fence');
      if (s === 0 || s === bastionH - 1) {
        setRole(b, -rampW - 1 + rxOff, bastionH - s + 2, Math.round(rz), b.style.light, 5, 'light');
        setRole(b, rampW + 1 + rxOff, bastionH - s + 2, Math.round(rz), b.style.light, 5, 'light');
      }
    }

    // Phase 3: Jarl Great Hall heavy log-buttressed timber walls + carved shield rail
    b.phase(3);
    b.texturedWallBox(-hw, bastionH + 1, -7, hw, bastionH + 6, 3, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    // External diagonal timber buttresses along side walls
    for (let x = -hw + 2; x <= hw - 2; x += 4) {
      b.fill(x, bastionH + 1, 4, x, bastionH + 4, 4, b.style.pillar, { phase: 3, role: 'pillar', axis: 'y' });
      b.fill(x, bastionH + 1, -8, x, bastionH + 4, -8, b.style.pillar, { phase: 3, role: 'pillar', axis: 'y' });
    }
    b.doorway(0, bastionH + 1, 3, 'south', true, false);
    b.recessedWindow(-hw + 3, bastionH + 2, 3, 3, 2, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'spruce_stairs', withPlanter: false });
    b.recessedWindow(hw - 5, bastionH + 2, 3, 3, 2, 'x', 'south', { sillBlock: b.style.roofTrimStair || 'spruce_stairs', withPlanter: false });

    // Phase 4: Tiered Stave-Church / Dragon-Ridge Nordic Roofs with sweeping gold dragon prows!
    b.gabledRoof(-hw, bastionH + 7, -7, hw, 3, 'x', 2, true);
    const tier2Y = bastionH + 11;
    if (roofTiers >= 2) {
      b.hollowBox(-hw + 4, tier2Y, -4, hw - 4, tier2Y + 3, 0, b.style.wallAlt, { phase: 3, role: 'wallAlt', exteriorWall: true });
      b.gabledRoof(-hw + 4, tier2Y + 4, -4, hw - 4, 0, 'x', 2, false);
    }
    const peakY = roofTiers >= 3 ? tier2Y + 9 : tier2Y + 6;
    if (roofTiers >= 3) {
      b.hollowBox(-3, tier2Y + 6, -3, 3, tier2Y + 8, -1, b.style.wall, { phase: 3 });
      b.gabledRoof(-3, tier2Y + 9, -3, 3, -1, 'x', 1, false);
    }
    // Iconic carved golden Dragon-Head Ridge Finials projecting from East & West gables!
    for (const side of [-1, 1]) {
      const dx = side * (hw + 2);
      setRole(b, dx, bastionH + 13, -2, b.style.accent, 4, 'accent');
      setRole(b, dx + side, bastionH + 14, -2, b.style.accent, 4, 'accent');
      setRole(b, dx + side * 2, bastionH + 15, -2, b.style.accent, 4, 'accent');
      setRole(b, dx + side, bastionH + 16, -2, b.style.roofTrimSlab || 'spruce_slab', 4, 'roofTrim');
    }

    // Flanking stone & spruce fjord beacon watchtower(s)
    const towers: [number, number][] =
      towerMode === 'twin'
        ? [
            [-hw - 1, -7],
            [hw + 1, -7],
          ]
        : towerMode === 'left'
        ? [[-hw - 1, -7]]
        : towerMode === 'rear_center'
        ? [[0, -10]]
        : [[hw + 1, -7]];
    for (const [tx, tz] of towers) {
      b.hollowBox(tx - 2, bastionH + 1, tz - 2, tx + 2, bastionH + 14, tz + 2, b.style.foundation, { phase: 3, role: 'foundation', exteriorWall: true });
      b.pillars(tx - 2, bastionH + 1, tz - 2, tx + 2, bastionH + 14, tz + 2, b.style.pillar, { phase: 3, role: 'pillar' });
      // Overhanging timber lookout platform + signal beacon campfire
      b.fill(tx - 3, bastionH + 15, tz - 3, tx + 3, bastionH + 15, tz + 3, b.style.wall, { phase: 4, role: 'floor' });
      b.hollowBox(tx - 3, bastionH + 16, tz - 3, tx + 3, bastionH + 16, tz + 3, b.style.fence, { phase: 5, role: 'fence' });
      b.pillars(tx - 3, bastionH + 16, tz - 3, tx + 3, bastionH + 18, tz + 3, b.style.pillar, { phase: 4, role: 'pillar' });
      b.hipRoof(tx - 3, bastionH + 19, tz - 3, tx + 3, tz + 3, 1);
      setRole(b, tx, bastionH + 16, tz, 'campfire', 5);
    }

    // Phase 5: Signal braziers, Nordic banners & surrounding snow pines
    b.phase(5);
    setRole(b, -4, bastionH + 1, 5, 'campfire', 5);
    setRole(b, 4, bastionH + 1, 5, 'campfire', 5);
    b.tree(-hw - 5, 0, 10, 7, 'spruce_leaves', 'spruce');
    b.tree(hw + 5, 0, 10, 7, 'spruce_leaves', 'spruce');
    b.tree(-hw - 5, 0, -9, 8, 'spruce_leaves', 'spruce');

    // Phase 6: Jarl Mead Hall long tables, roaring central firepit, throne dais & armory
    furnishGrandFloor(b, -hw + 2, bastionH, -5, hw - 2, 1, Math.min(peakY, bastionH + 9), rng, 'throne');
    b.fill(-2, bastionH + 1, -2, 2, bastionH + 1, -2, 'campfire', { phase: 6 });
    return b;
  }

  // ==========================================================================
  // 12. BAROQUE TWIN-WING PALACE (CATEGORY: CONTIGUOUS)
  // ==========================================================================
  if (arch === 'baroque_twin_wing_palace') {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'cut_sandstone', foundationStair: 'sandstone_stairs', foundationSlab: 'sandstone_slab', wall: 'sandstone', wallAlt: 'white_concrete', trim: 'gold_block', trimSlab: 'sandstone_slab', pillar: 'quartz_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'gold_block', roofTrimSlab: 'quartz_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'stone_wall', path: 'gravel', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'grass_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'quartz_block', wallAlt: 'diorite', trim: 'quartz_pillar', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'quartz_block', roofTrimSlab: 'quartz_slab', floor: 'oak_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'iron_bars', path: 'quartz_block', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'grass_block' },
      { foundation: 'andesite', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'diorite', wallAlt: 'white_terracotta', trim: 'copper_block', trimSlab: 'copper_slab', pillar: 'quartz_pillar', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'gold_block', roofTrimSlab: 'quartz_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'cyan_glass', fence: 'stone_wall', path: 'diorite', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_emerald', ground: 'grass_block' },
      { foundation: 'quartz_block', foundationStair: 'quartz_stairs', foundationSlab: 'quartz_slab', wall: 'white_concrete', wallAlt: 'quartz_block', trim: 'cherry_planks', trimSlab: 'cherry_slab', pillar: 'quartz_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'cherry_planks', roofTrimSlab: 'cherry_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'cherry_fence', path: 'diorite', foliage: 'cherry_leaves', light: 'lantern', carpet: 'carpet_cream', ground: 'grass_block' },
      { foundation: 'prismarine_bricks', foundationStair: 'copper_stairs', foundationSlab: 'copper_slab', wall: 'prismarine_bricks', wallAlt: 'white_concrete', trim: 'gold_block', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'gold_block', roofTrimSlab: 'quartz_slab', floor: 'quartz_block', accent: 'gold_block', glass: 'cyan_glass', fence: 'iron_bars', path: 'quartz_block', foliage: 'spruce_leaves', light: 'lantern', carpet: 'carpet_blue', ground: 'snow_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'bricks', wallAlt: 'white_terracotta', trim: 'quartz_block', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'quartz_block', roofTrimSlab: 'quartz_slab', floor: 'dark_oak_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'iron_bars', path: 'gravel', foliage: 'oak_leaves', light: 'lantern', carpet: 'carpet_red', ground: 'grass_block' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const courtW = Number(meta.params.courtW || 14);
    const wingDepth = Number(meta.params.wingDepth || 14);
    const centerDomeH = Number(meta.params.centerDomeH || 7);
    const wingRoofs = String(meta.params.wingRoofs || 'mansard');
    const fountainR = Number(meta.params.fountainR || 3);
    const hcw = Math.floor(courtW / 2); // 7..8
    const wingW = 7;
    const outerX = hcw + wingW + 3; // ~17..18

    // Phase 1: Grand U-shaped ceremonial palace courtyard & continuous foundation plinth
    b.phase(1);
    b.groundPad(-outerX - 4, -14, outerX + 4, wingDepth + 4, 0);
    // Central royal pavilion plinth (z in [-12, -3])
    b.fill(-hcw - 2, 1, -12, hcw + 2, 2, -3, b.style.foundation, { role: 'foundation' });
    // Contiguous curved colonnade gallery arcs connecting center pavilion to flanking wings
    for (const side of [-1, 1]) {
      // Curved diagonal link gallery
      b.fill(side * (hcw + 1), 1, -10, side * (hcw + 4), 2, -1, b.style.foundation, { role: 'foundation' });
      // Flanking wing mansion plinths extending forward to z = wingDepth
      const wx1 = side < 0 ? -outerX : outerX - wingW;
      const wx2 = side < 0 ? -outerX + wingW : outerX;
      b.fill(wx1, 1, -6, wx2, 2, wingDepth, b.style.foundation, { role: 'foundation' });
    }
    // Formal courtyard plaza paving
    b.fill(-hcw - 2, 0, -2, hcw + 2, 0, wingDepth + 2, b.style.path, { phase: 1, role: 'path' });

    // Phase 2: Piano nobile & upper floors across central hall + both contiguous wings
    b.phase(2);
    b.fill(-hcw - 1, 2, -11, hcw + 1, 2, -4, b.style.floor, { role: 'floor' });
    b.fill(-hcw - 1, 8, -11, hcw + 1, 8, -4, b.style.floor, { role: 'floor' });
    // Sweeping front entrance stairs to central pavilion
    buildDoubleGrandStair(b, 0, 1, 2, -3, 3, b.style.wallAlt, b.style.foundationStair || 'quartz_stairs', b.style.fence, b.style.light);

    // Phase 3: Central domed pavilion + contiguous curved colonnades + twin wing pavilions
    b.phase(3);
    b.texturedWallBox(-hcw - 2, 3, -12, hcw + 2, 13, -3, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.doorway(0, 3, -3, 'south', true, false);
    b.recessedWindow(-5, 4, -3, 2, 3, 'x', 'south', { sillBlock: b.style.foundationStair || 'quartz_stairs', flowerBlock: 'flower_gold' });
    b.recessedWindow(4, 4, -3, 2, 3, 'x', 'south', { sillBlock: b.style.foundationStair || 'quartz_stairs', flowerBlock: 'flower_gold' });
    b.recessedWindow(-2, 9, -3, 5, 3, 'x', 'south', { sillBlock: b.style.foundationStair || 'quartz_stairs', withPlanter: false });

    // Twin contiguous curved colonnade arcades + flanking Baroque wing mansions!
    for (const side of [-1, 1]) {
      // Curved colonnade bridge connecting center to wing
      const lx1 = side < 0 ? -hcw - 4 : hcw + 1;
      const lx2 = side < 0 ? -hcw - 1 : hcw + 4;
      b.fill(lx1, 2, -9, lx2, 2, -2, b.style.floor, { phase: 2, role: 'floor' });
      b.fill(lx1, 8, -9, lx2, 8, -2, b.style.wallAlt, { phase: 4, role: 'roof' });
      b.fill(lx1, 3, -9, lx2, 7, -9, b.style.wall, { phase: 3, role: 'wall', exteriorWall: true });
      for (let x = lx1; x <= lx2; x += 2) {
        b.fill(x, 3, -2, x, 7, -2, b.style.pillar, { phase: 3, role: 'pillar', axis: 'y' });
      }
      // Balustrade atop curved colonnade
      for (let x = lx1; x <= lx2; x++) {
        setRole(b, x, 9, -2, b.style.fence, 5, 'fence');
      }

      // Flanking Baroque wing mansion
      const wx1 = side < 0 ? -outerX : outerX - wingW;
      const wx2 = side < 0 ? -outerX + wingW : outerX;
      b.fill(wx1 + 1, 2, -5, wx2 - 1, 2, wingDepth - 1, b.style.floor, { phase: 2, role: 'floor' });
      b.fill(wx1 + 1, 7, -5, wx2 - 1, 7, wingDepth - 1, b.style.floor, { phase: 2, role: 'floor' });
      b.texturedWallBox(wx1, 3, -6, wx2, 11, wingDepth, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
      // Open internal passage from curved colonnade into wing
      b.clear(side < 0 ? wx2 : wx1, 3, -6, side < 0 ? wx2 : wx1, 6, -3);

      // Courtyard-facing tall windows & arched ground gallery on each wing
      const courtX = side < 0 ? wx2 : wx1;
      const face: BlockFacing = side < 0 ? 'east' : 'west';
      for (let z = 0; z <= wingDepth - 4; z += 4) {
        b.recessedWindow(courtX, 4, z, 2, 2, 'z', face, { sillBlock: b.style.foundationStair || 'quartz_stairs', withShutters: false });
        b.recessedWindow(courtX, 8, z, 2, 2, 'z', face, { sillBlock: b.style.foundationStair || 'quartz_stairs', withShutters: false });
      }
      // Front pavilion end windows
      const midW = Math.round((wx1 + wx2) / 2);
      b.recessedWindow(midW - 1, 4, wingDepth, 3, 2, 'x', 'south', { sillBlock: b.style.foundationStair || 'quartz_stairs', flowerBlock: 'flower_red' });
      b.recessedWindow(midW - 1, 8, wingDepth, 3, 2, 'x', 'south', { sillBlock: b.style.foundationStair || 'quartz_stairs' });

      // Phase 4: Wing roofs (varies by variant!)
      if (wingRoofs === 'mansard') {
        buildMansardRoof(b, wx1, 12, -6, wx2, wingDepth, 5, {
          roofBlock: b.style.roof,
          roofStair: b.style.roofStair,
          roofSlab: b.style.roofSlab,
          trimBlock: b.style.roofTrim,
          trimSlab: b.style.roofTrimSlab || b.style.roofSlab,
          crestBlock: b.style.fence,
          dormerWall: b.style.wallAlt,
          glass: b.style.glass,
          hasCupola: false,
        });
      } else if (wingRoofs === 'domed_ends') {
        b.fill(wx1, 12, -6, wx2, 12, wingDepth, b.style.roof, { phase: 4, role: 'roof' });
        buildOnionDome(b, midW, 13, wingDepth - 3, 3.2, 6, b.style.roof, b.style.roofTrim, b.style.accent);
      } else if (wingRoofs === 'balustrade') {
        b.fill(wx1, 12, -6, wx2, 12, wingDepth, b.style.wallAlt, { phase: 4, role: 'roof' });
        b.hollowBox(wx1, 13, -6, wx2, 13, wingDepth, b.style.fence, { phase: 5, role: 'fence' });
      } else {
        b.hipRoof(wx1, 12, -6, wx2, wingDepth, 1);
      }

      // Phase 6: Wing interiors
      furnishGrandFloor(b, wx1 + 1, 2, -4, wx2 - 1, wingDepth - 2, 6, rng, side < 0 ? 'library' : 'banquet');
      furnishGrandFloor(b, wx1 + 1, 7, -4, wx2 - 1, wingDepth - 2, 11, rng, 'royal_suite');
    }

    // Phase 4: Central Baroque Pavilion Mansard + Grand Imperial Ribbed Dome
    b.fill(-hcw - 2, 14, -12, hcw + 2, 14, -3, b.style.roof, { phase: 4, role: 'roof' });
    b.hollowBox(-hcw - 2, 15, -12, hcw + 2, 15, -3, b.style.fence, { phase: 5, role: 'fence' });
    b.cylinder(0, 15, -7, 5, 3, b.style.wallAlt, true, { phase: 4, role: 'wallAlt' });
    buildOnionDome(b, 0, 18, -7, 4.8, centerDomeH + 2, b.style.roof, b.style.roofTrim, b.style.accent);

    // Phase 5: Grand Courtyard Tiered Fountain, lantern promenade & entry obelisks
    buildCourtyardFountain(b, 0, 0, Math.round(wingDepth / 2), fountainR, b.style.wallAlt, b.style.trimSlab || 'quartz_slab', 'sea_lantern');
    b.lanternPost(-hcw + 1, 0, wingDepth + 1, 3);
    b.lanternPost(hcw - 1, 0, wingDepth + 1, 3);
    b.lanternPost(-hcw + 1, 0, 2, 3);
    b.lanternPost(hcw - 1, 0, 2, 3);
    b.tree(-outerX - 2, 0, wingDepth + 1, 6, b.style.foliage, v === 3 ? 'cherry' : 'oak');
    b.tree(outerX + 2, 0, wingDepth + 1, 6, b.style.foliage, v === 3 ? 'cherry' : 'oak');

    // Phase 6: Central throne & imperial ballroom
    furnishGrandFloor(b, -hcw, 2, -10, hcw, -5, 7, rng, 'throne');
    furnishGrandFloor(b, -hcw, 8, -10, hcw, -5, 13, rng, 'royal_suite');
    return b;
  }

  // ==========================================================================
  // 13. FLOATING CLOUD CITADEL MANSION
  // ==========================================================================
  {
    const palettes: Partial<StyleSpec>[] = [
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'quartz_block', wallAlt: 'diorite', trim: 'gold_block', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'deepslate_tiles', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'quartz_block', roofTrimSlab: 'quartz_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'cyan_glass', fence: 'iron_bars', path: 'quartz_block', foliage: 'azalea_leaves', light: 'sea_lantern', carpet: 'carpet_blue', ground: 'grass_block' },
      { foundation: 'quartz_block', foundationStair: 'quartz_stairs', foundationSlab: 'quartz_slab', wall: 'white_concrete', wallAlt: 'quartz_block', trim: 'prismarine_bricks', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'prismarine_bricks', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'gold_block', roofTrimSlab: 'quartz_slab', floor: 'quartz_block', accent: 'sea_lantern', glass: 'cyan_glass', fence: 'iron_bars', path: 'quartz_block', foliage: 'oak_leaves', light: 'sea_lantern', carpet: 'carpet_cream', ground: 'grass_block' },
      { foundation: 'stone_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'diorite', wallAlt: 'white_concrete', trim: 'cherry_planks', trimSlab: 'cherry_slab', pillar: 'cherry_log', roof: 'cherry_planks', roofStair: 'cherry_stairs', roofSlab: 'cherry_slab', roofTrim: 'quartz_block', roofTrimSlab: 'quartz_slab', floor: 'cherry_planks', accent: 'gold_block', glass: 'glass_pane', fence: 'cherry_fence', path: 'diorite', foliage: 'cherry_leaves', light: 'lantern', carpet: 'carpet_cream', ground: 'grass_block' },
      { foundation: 'tuff_bricks', foundationStair: 'stone_brick_stairs', foundationSlab: 'stone_brick_slab', wall: 'sandstone', wallAlt: 'white_terracotta', trim: 'copper_warm', trimSlab: 'copper_slab', pillar: 'stripped_oak_log', roof: 'copper_block', roofStair: 'copper_stairs', roofSlab: 'copper_slab', roofTrim: 'copper_warm', roofTrimSlab: 'copper_slab', floor: 'spruce_planks', accent: 'gold_block', glass: 'amber_glass', fence: 'iron_bars', path: 'cut_sandstone', foliage: 'azalea_leaves', light: 'lantern', carpet: 'carpet_gold', ground: 'moss_block' },
      { foundation: 'cobbled_deepslate', foundationStair: 'deepslate_stairs', foundationSlab: 'deepslate_slab', wall: 'deepslate_bricks', wallAlt: 'obsidian', trim: 'amethyst_block', trimSlab: 'deepslate_slab', pillar: 'basalt_pillar', roof: 'amethyst_block', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab', roofTrim: 'amethyst_block', roofTrimSlab: 'deepslate_slab', floor: 'dark_oak_planks', accent: 'amethyst_block', glass: 'tinted_glass', fence: 'iron_bars', path: 'deepslate_bricks', foliage: 'azalea_leaves', light: 'soul_lantern', carpet: 'carpet_blue', ground: 'moss_block' },
      { foundation: 'quartz_block', foundationStair: 'quartz_stairs', foundationSlab: 'quartz_slab', wall: 'white_concrete', wallAlt: 'quartz_block', trim: 'gold_block', trimSlab: 'quartz_slab', pillar: 'quartz_pillar', roof: 'white_concrete', roofStair: 'quartz_stairs', roofSlab: 'quartz_slab', roofTrim: 'gold_block', roofTrimSlab: 'quartz_slab', floor: 'birch_planks', accent: 'gold_block', glass: 'cyan_glass', fence: 'iron_bars', path: 'quartz_block', foliage: 'oak_leaves', light: 'sea_lantern', carpet: 'carpet_gold', ground: 'grass_block' },
    ];
    const b = new VoxelBuilder(palettes[v % palettes.length]);
    const mainR = Number(meta.params.mainR || 11);
    const satSide = Number(meta.params.satSide || 1);
    const bridgeLen = Number(meta.params.bridgeLen || 10);
    const domeR = Number(meta.params.domeR || 4.5);
    const waterfallCount = Number(meta.params.waterfallCount || 1);
    const yDeck = 13;
    const mainCx = satSide > 0 ? -5 : 5;
    const satCx = mainCx + satSide * (mainR + bridgeLen - 1);

    // Phase 1: Sculpted floating main sky-island + outer satellite observatory sky-island + drifting cloud puffs
    b.phase(1);
    buildSkyIslandMass(b, mainCx, 0, yDeck, mainR, 12, rng, b.style.ground, 'dirt', 'stone', 'andesite');
    buildSkyIslandMass(b, satCx, 0, yDeck, 6.2, 8, rng, b.style.ground, 'dirt', 'stone', 'cobblestone');
    // Wispy white voxel cloud shelf below the floating rocks
    b.circleFloor(mainCx - 3, -1, 4, 4.5, 'snow_block', { phase: 1 });
    b.circleFloor(satCx, 1, -4, 3.5, 'snow_block', { phase: 1 });

    // Phase 2: Mansion marble base + sweeping arched stone sky-bridge connecting the two floating islands!
    b.phase(2);
    const bX1 = Math.min(mainCx + satSide * (mainR - 2), satCx - satSide * 4);
    const bX2 = Math.max(mainCx + satSide * (mainR - 2), satCx - satSide * 4);
    b.archBridge(bX1, bX2, yDeck + 1, 0, 1, 4, {
      stoneMat: b.style.foundation,
      deckMat: b.style.path,
      covered: false,
      withLanterns: true,
    });

    // Mansion plinth & floors on main sky-island
    const mx1 = mainCx - 7;
    const mx2 = mainCx + 7;
    b.fill(mx1, yDeck + 1, -6, mx2, yDeck + 1, 5, b.style.foundation, { phase: 1, role: 'foundation' });
    b.fill(mx1 + 1, yDeck + 1, -5, mx2 - 1, yDeck + 1, 4, b.style.floor, { phase: 2, role: 'floor' });
    b.fill(mx1 + 1, yDeck + 6, -5, mx2 - 1, yDeck + 6, 4, b.style.floor, { phase: 2, role: 'floor' });

    // Phase 3: Sky-citadel luxury mansion walls + panoramic glazed gallery + satellite observatory tower
    b.phase(3);
    b.texturedWallBox(mx1, yDeck + 2, -6, mx2, yDeck + 11, 5, b.style.wall, [b.style.wallAlt], b.style.pillar, rng);
    b.doorway(mainCx, yDeck + 2, 5, 'south', true, true);
    // Bridge-facing grand arched portal
    const portalX = satSide > 0 ? mx2 : mx1;
    b.clear(portalX, yDeck + 2, -1, portalX, yDeck + 4, 1);
    b.recessedWindow(mainCx - 5, yDeck + 3, 5, 3, 2, 'x', 'south', { sillBlock: b.style.foundationStair || 'quartz_stairs', flowerBlock: 'flower_blue' });
    b.recessedWindow(mainCx + 3, yDeck + 3, 5, 3, 2, 'x', 'south', { sillBlock: b.style.foundationStair || 'quartz_stairs', flowerBlock: 'flower_gold' });
    b.recessedWindow(mainCx - 3, yDeck + 7, 5, 7, 3, 'x', 'south', { sillBlock: b.style.foundationStair || 'quartz_stairs', withShutters: false });

    // Satellite Island Glass Observatory Tower & Dome!
    b.cylinder(satCx, yDeck + 1, 0, domeR, 1, b.style.foundation, false, { phase: 1, role: 'foundation' });
    b.cylinder(satCx, yDeck + 2, 0, domeR, 6, b.style.wallAlt, true, { phase: 3, role: 'wallAlt', exteriorWall: true });
    b.clear(satCx - satSide * Math.round(domeR), yDeck + 2, -1, satCx - satSide * Math.round(domeR), yDeck + 4, 1);
    // Observatory glass dome + brass telescope barrel protruding into the sky
    b.dome(satCx, yDeck + 8, 0, domeR, b.style.glass, true, { phase: 4, role: 'glass' });
    // Ribbed dome arches
    for (let dy = 0; dy <= Math.ceil(domeR); dy++) {
      const rHere = Math.round(Math.sqrt(Math.max(0, domeR * domeR - dy * dy)));
      setRole(b, satCx + rHere, yDeck + 8 + dy, 0, b.style.roofTrim, 4, 'roofTrim');
      setRole(b, satCx - rHere, yDeck + 8 + dy, 0, b.style.roofTrim, 4, 'roofTrim');
      setRole(b, satCx, yDeck + 8 + dy, rHere, b.style.roofTrim, 4, 'roofTrim');
      setRole(b, satCx, yDeck + 8 + dy, -rHere, b.style.roofTrim, 4, 'roofTrim');
    }
    // Protruding brass/gold telescope tube
    for (let t = 0; t < 5; t++) {
      setRole(b, satCx + satSide * (2 + t), yDeck + 9 + t, 0, t === 4 ? 'cyan_glass' : 'gold_block', 5, 'accent');
    }

    // Phase 4: Main Citadel Roof + Celestial Spire
    b.gabledRoof(mx1, yDeck + 12, -6, mx2, 5, 'x', 1, true);
    buildPointedSpire(b, mainCx, yDeck + 16, 0, 3.2, 8, b.style.roof, b.style.roofTrim, b.style.accent);

    // Phase 5: Plunging sky-waterfall(s) pouring straight off the floating island cliff edge!
    b.phase(5);
    const wfX = mainCx - satSide * (mainR - 2);
    b.fill(wfX - 1, yDeck, 3, wfX + 1, yDeck, 5, 'water', { phase: 5 });
    b.fill(wfX - 1, -1, 6, wfX + 1, yDeck, 6, 'water', { phase: 5 });
    if (waterfallCount >= 2) {
      b.fill(mainCx - 1, yDeck, -mainR + 1, mainCx + 1, yDeck, -mainR + 2, 'water', { phase: 5 });
      b.fill(mainCx - 1, -1, -mainR, mainCx + 1, yDeck, -mainR, 'water', { phase: 5 });
    }
    // Hanging chains & glowing lanterns suspended beneath the sky-island
    for (const [cx, cz] of [
      [mainCx - 5, 5],
      [mainCx + 5, -5],
      [satCx, 3],
    ]) {
      b.fill(cx, yDeck - 4, cz, cx, yDeck - 1, cz, 'chain', { phase: 5 });
      setRole(b, cx, yDeck - 5, cz, b.style.light, 5, 'light', { half: 'top' });
    }
    b.tree(mainCx - satSide * 8, yDeck, -4, 5, b.style.foliage, v === 2 ? 'cherry' : 'oak');
    b.tree(mainCx + satSide * 5, yDeck, 7, 5, b.style.foliage, v === 2 ? 'cherry' : 'oak');

    // Phase 6: Celestial citadel living hall, starlight library & observatory interior
    furnishGrandFloor(b, mx1 + 2, yDeck + 1, -4, mx2 - 2, 3, yDeck + 5, rng, 'modern_lounge');
    furnishGrandFloor(b, mx1 + 2, yDeck + 6, -4, mx2 - 2, 3, yDeck + 11, rng, 'royal_suite');
    setRole(b, satCx, yDeck + 2, 0, 'enchanting_table', 6);
    setRole(b, satCx - 2, yDeck + 2, -2, 'bookshelf', 6);
    setRole(b, satCx + 2, yDeck + 2, -2, 'bookshelf', 6);
    setRole(b, satCx, yDeck + 2, -2, 'chest', 6, undefined, { facing: 'south' });
    return b;
  }
}
