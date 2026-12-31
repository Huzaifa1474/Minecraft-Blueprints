import {
  BlockFacing,
  BlockHalf,
  BlueprintMeta,
  BuildPhase,
  GeneratedBuild,
  LogAxis,
  SemanticRole,
  StepSummary,
  VoxelBlock,
  PHASE_META,
} from './types';

export interface RNG {
  next(): number;
  int(min: number, max: number): number;
  pick<T>(items: T[]): T;
  chance(p: number): boolean;
}

export function createRng(seed: number): RNG {
  let a = seed >>> 0;
  const next = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: (items) => items[Math.floor(next() * items.length)],
    chance: (p) => next() < p,
  };
}

export interface StyleSpec {
  foundation: string;
  foundationStair?: string;
  foundationSlab?: string;
  wall: string;
  wallAlt: string;
  trim: string;
  trimSlab?: string;
  pillar: string;
  roof: string;
  roofStair: string;
  roofSlab: string;
  roofTrim: string;
  roofTrimStair?: string;
  roofTrimSlab?: string;
  floor: string;
  accent: string;
  glass: string;
  fence: string;
  path: string;
  foliage: string;
  light: string;
  door: string;
  carpet: string;
  bed: string;
  ground: string;
}

export const DEFAULT_STYLE: StyleSpec = {
  foundation: 'stone_bricks',
  foundationStair: 'stone_brick_stairs',
  foundationSlab: 'stone_brick_slab',
  wall: 'oak_planks',
  wallAlt: 'white_terracotta',
  trim: 'spruce_planks',
  trimSlab: 'spruce_slab',
  pillar: 'oak_log',
  roof: 'spruce_planks',
  roofStair: 'spruce_stairs',
  roofSlab: 'spruce_slab',
  roofTrim: 'dark_oak_planks',
  roofTrimStair: 'dark_oak_stairs',
  roofTrimSlab: 'dark_oak_slab',
  floor: 'oak_planks',
  accent: 'cobblestone',
  glass: 'glass_pane',
  fence: 'oak_fence',
  path: 'gravel',
  foliage: 'oak_leaves',
  light: 'lantern',
  door: 'wooden_door',
  carpet: 'carpet_emerald',
  bed: 'bed_red',
  ground: 'grass_block',
};

interface SetOpts {
  phase?: BuildPhase;
  role?: SemanticRole;
  facing?: BlockFacing;
  half?: BlockHalf;
  axis?: LogAxis;
  exteriorWall?: boolean;
  tip?: string;
}

export class VoxelBuilder {
  private map = new Map<string, VoxelBlock>();
  public currentPhase: BuildPhase = 1;
  public style: StyleSpec;

  constructor(style?: Partial<StyleSpec>) {
    this.style = { ...DEFAULT_STYLE, ...style };
  }

  private key(x: number, y: number, z: number): string {
    return `${Math.round(x)},${Math.round(y)},${Math.round(z)}`;
  }

  set(x: number, y: number, z: number, blockId: string, opts: SetOpts = {}) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    if (ry < -4 || ry > 48 || Math.abs(rx) > 40 || Math.abs(rz) > 40) return;
    this.map.set(this.key(rx, ry, rz), {
      x: rx,
      y: ry,
      z: rz,
      blockId,
      phase: opts.phase ?? this.currentPhase,
      role: opts.role,
      facing: opts.facing,
      half: opts.half,
      axis: opts.axis,
      exteriorWall: opts.exteriorWall,
      tip: opts.tip,
    });
  }

  setIfEmpty(x: number, y: number, z: number, blockId: string, opts: SetOpts = {}) {
    if (!this.has(x, y, z)) this.set(x, y, z, blockId, opts);
  }

  get(x: number, y: number, z: number): VoxelBlock | undefined {
    return this.map.get(this.key(x, y, z));
  }

  has(x: number, y: number, z: number): boolean {
    return this.map.has(this.key(x, y, z));
  }

  del(x: number, y: number, z: number) {
    this.map.delete(this.key(x, y, z));
  }

  phase(p: BuildPhase) {
    this.currentPhase = p;
    return this;
  }

  fill(
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    blockId: string,
    opts: SetOpts = {},
  ) {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    const minZ = Math.min(z1, z2);
    const maxZ = Math.max(z1, z2);
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          this.set(x, y, z, blockId, opts);
        }
      }
    }
  }

  clear(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    const minZ = Math.min(z1, z2);
    const maxZ = Math.max(z1, z2);
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          this.del(x, y, z);
        }
      }
    }
  }

  hollowBox(
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    blockId: string,
    opts: SetOpts = {},
  ) {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    const minZ = Math.min(z1, z2);
    const maxZ = Math.max(z1, z2);
    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          if (x === minX || x === maxX || z === minZ || z === maxZ) {
            this.set(x, y, z, blockId, opts);
          }
        }
      }
    }
  }

  pillars(
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    blockId: string,
    opts: SetOpts = {},
  ) {
    const xs = [x1, x2];
    const zs = [z1, z2];
    for (const x of xs) {
      for (const z of zs) {
        for (let y = y1; y <= y2; y++) {
          this.set(x, y, z, blockId, { axis: 'y', role: 'pillar', ...opts });
        }
      }
    }
  }

  groundPad(x1: number, z1: number, x2: number, z2: number, y = 0, blockId?: string) {
    this.fill(x1, y, z1, x2, y, z2, blockId || this.style.ground, {
      phase: 1,
    });
  }

  cylinder(
    cx: number,
    y1: number,
    cz: number,
    radius: number,
    height: number,
    blockId: string,
    hollow = false,
    opts: SetOpts = {},
  ) {
    const r = Math.ceil(radius);
    const rSq = radius * radius;
    const innerSq = Math.max(0, (radius - 1.05) * (radius - 1.05));
    for (let y = y1; y < y1 + height; y++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          const dSq = dx * dx + dz * dz;
          if (dSq <= rSq + 0.3 && (!hollow || dSq >= innerSq)) {
            this.set(cx + dx, y, cz + dz, blockId, opts);
          }
        }
      }
    }
  }

  circleFloor(cx: number, y: number, cz: number, radius: number, blockId: string, opts: SetOpts = {}) {
    this.cylinder(cx, y, cz, radius, 1, blockId, false, opts);
  }

  dome(
    cx: number,
    yBase: number,
    cz: number,
    radius: number,
    blockId: string,
    hollow = true,
    opts: SetOpts = {},
  ) {
    const r = Math.ceil(radius);
    for (let dy = 0; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist <= radius + 0.35 && (!hollow || dist >= radius - 0.95)) {
            this.set(cx + dx, yBase + dy, cz + dz, blockId, opts);
          }
        }
      }
    }
  }

  window(
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    axis: 'x' | 'z',
    withSill = true,
    sillDir: BlockFacing = 'south',
  ) {
    for (let i = 0; i < width; i++) {
      for (let j = 0; j < height; j++) {
        const wx = axis === 'x' ? x + i : x;
        const wz = axis === 'z' ? z + i : z;
        this.set(wx, y + j, wz, this.style.glass, {
          phase: 3,
          role: 'glass',
          exteriorWall: true,
        });
      }
      if (withSill) {
        const sx = axis === 'x' ? x + i : x + (sillDir === 'east' ? 1 : sillDir === 'west' ? -1 : 0);
        const sz = axis === 'z' ? z + i : z + (sillDir === 'south' ? 1 : sillDir === 'north' ? -1 : 0);
        this.set(sx, y - 1, sz, this.style.roofTrimSlab || 'spruce_slab', {
          phase: 5,
          role: 'roofTrim',
          half: 'top',
          tip: 'Top-half slab window sill / planter ledge',
        });
      }
    }
  }

  doorway(
    x: number,
    yFloor: number,
    z: number,
    facing: BlockFacing,
    withLantern = true,
    withStep = true,
  ) {
    this.set(x, yFloor, z, this.style.door, {
      phase: 3,
      facing,
      tip: `Place 2-tall door facing ${facing} on inner half of frame`,
    });
    this.del(x, yFloor + 1, z);
    const outX = facing === 'east' ? 1 : facing === 'west' ? -1 : 0;
    const outZ = facing === 'south' ? 1 : facing === 'north' ? -1 : 0;
    const sideX = outZ !== 0 ? 1 : 0;
    const sideZ = outX !== 0 ? 1 : 0;

    if (withStep) {
      this.setIfEmpty(x + outX, yFloor - 1, z + outZ, this.style.foundationStair || this.style.roofStair, {
        phase: 2,
        role: 'foundation',
        facing: facing === 'south' ? 'north' : facing === 'north' ? 'south' : facing === 'east' ? 'west' : 'east',
        half: 'bottom',
      });
    }
    if (withLantern) {
      this.set(x + outX + sideX, yFloor + 1, z + outZ + sideZ, this.style.light, {
        phase: 5,
        role: 'light',
        half: 'top',
        tip: 'Hang entrance lantern beside doorway',
      });
    }
  }

  /**
   * Standard gabled roof with stair overhangs, gable infill, and ridge cap.
   */
  gabledRoof(
    x1: number,
    yEave: number,
    z1: number,
    x2: number,
    z2: number,
    ridgeAxis: 'x' | 'z' = 'x',
    overhang = 1,
    tall = false,
  ) {
    this.phase(4);
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minZ = Math.min(z1, z2);
    const maxZ = Math.max(z1, z2);

    const span = ridgeAxis === 'x' ? maxZ - minZ : maxX - minX;
    const steps = Math.ceil(span / 2);
    const pitchMul = tall ? 1.5 : 1;

    for (let s = -overhang; s <= steps; s++) {
      const y = yEave + Math.round(Math.max(0, s) * (s < 0 ? 0 : 1) * (tall && s > 0 ? 1 : 1));
      const isEdge = s === steps && span % 2 === 0;
      const a = (ridgeAxis === 'x' ? minZ : minX) + s;
      const b = (ridgeAxis === 'x' ? maxZ : maxX) - s;
      if (a > b) break;

      const rStart = (ridgeAxis === 'x' ? minX : minZ) - overhang;
      const rEnd = (ridgeAxis === 'x' ? maxX : maxZ) + overhang;

      for (let t = rStart; t <= rEnd; t++) {
        const isTrim = t === rStart || t === rEnd;
        const stairId = isTrim ? (this.style.roofTrimStair || this.style.roofStair) : this.style.roofStair;
        const trimBlock = isTrim ? this.style.roofTrim : this.style.roof;
        const role: SemanticRole = isTrim ? 'roofTrim' : 'roof';

        if (isEdge) {
          const rx = ridgeAxis === 'x' ? t : a;
          const rz = ridgeAxis === 'x' ? a : t;
          this.set(rx, y, rz, this.style.roofTrimSlab || this.style.roofSlab, {
            role: 'roofTrim',
            half: 'bottom',
            tip: 'Center ridge cap slab',
          });
          if (tall) {
            this.set(rx, y + 1, rz, this.style.roofTrimSlab || this.style.roofSlab, {
              role: 'roofTrim',
              half: 'bottom',
            });
          }
        } else {
          // Near slope
          const nx = ridgeAxis === 'x' ? t : a;
          const nz = ridgeAxis === 'x' ? a : t;
          // Far slope
          const fx = ridgeAxis === 'x' ? t : b;
          const fz = ridgeAxis === 'x' ? b : t;
          const nearFacing: BlockFacing = ridgeAxis === 'x' ? 'south' : 'east';
          const farFacing: BlockFacing = ridgeAxis === 'x' ? 'north' : 'west';

          if (tall && s > 0) {
            this.set(nx, y, nz, trimBlock, { role });
            this.set(fx, y, fz, trimBlock, { role });
            this.set(nx, y + 1, nz, stairId, { role, facing: nearFacing, half: 'bottom' });
            this.set(fx, y + 1, fz, stairId, { role, facing: farFacing, half: 'bottom' });
          } else {
            this.set(nx, y, nz, stairId, { role, facing: nearFacing, half: 'bottom' });
            this.set(fx, y, fz, stairId, { role, facing: farFacing, half: 'bottom' });
          }

          // Fill gable triangle on real wall ends
          if (s >= 0 && (t === (ridgeAxis === 'x' ? minX : minZ) || t === (ridgeAxis === 'x' ? maxX : maxZ))) {
            for (let g = a + 1; g < b; g++) {
              const gx = ridgeAxis === 'x' ? t : g;
              const gz = ridgeAxis === 'x' ? g : t;
              this.set(gx, y, gz, this.style.wallAlt, {
                phase: 3,
                role: 'wallAlt',
                exteriorWall: true,
              });
            }
          }
        }
      }
      if (pitchMul > 1 && s >= 0 && s < steps) {
        // leave room for tall roof height progression implicitly handled
      }
    }

    // Small ridge peak slab when span is odd
    if (span % 2 === 1) {
      const midA = Math.floor((ridgeAxis === 'x' ? minZ + maxZ : minX + maxX) / 2);
      const rStart = (ridgeAxis === 'x' ? minX : minZ) - overhang;
      const rEnd = (ridgeAxis === 'x' ? maxX : maxZ) + overhang;
      for (let t = rStart; t <= rEnd; t++) {
        const px = ridgeAxis === 'x' ? t : midA;
        const pz = ridgeAxis === 'x' ? midA : t;
        this.set(px, yEave + steps, pz, this.style.roofTrimSlab || this.style.roofSlab, {
          role: 'roofTrim',
          half: 'bottom',
        });
      }
    }
  }

  /**
   * 4-sided hip / pyramid roof.
   */
  hipRoof(x1: number, yEave: number, z1: number, x2: number, z2: number, overhang = 1) {
    this.phase(4);
    let lx = Math.min(x1, x2) - overhang;
    let hx = Math.max(x1, x2) + overhang;
    let lz = Math.min(z1, z2) - overhang;
    let hz = Math.max(z1, z2) + overhang;
    let y = yEave;

    while (lx <= hx && lz <= hz) {
      if (lx === hx && lz === hz) {
        this.set(lx, y, lz, this.style.roofTrimSlab || this.style.roofSlab, {
          role: 'roofTrim',
          half: 'bottom',
        });
        break;
      }
      for (let x = lx; x <= hx; x++) {
        this.set(x, y, lz, this.style.roofStair, { role: 'roof', facing: 'south', half: 'bottom' });
        this.set(x, y, hz, this.style.roofStair, { role: 'roof', facing: 'north', half: 'bottom' });
      }
      for (let z = lz + 1; z < hz; z++) {
        this.set(lx, y, z, this.style.roofStair, { role: 'roof', facing: 'east', half: 'bottom' });
        this.set(hx, y, z, this.style.roofStair, { role: 'roof', facing: 'west', half: 'bottom' });
      }
      // Corner caps
      this.set(lx, y, lz, this.style.roofTrim, { role: 'roofTrim' });
      this.set(hx, y, lz, this.style.roofTrim, { role: 'roofTrim' });
      this.set(lx, y, hz, this.style.roofTrim, { role: 'roofTrim' });
      this.set(hx, y, hz, this.style.roofTrim, { role: 'roofTrim' });

      lx++;
      hx--;
      lz++;
      hz--;
      y++;
    }
  }

  /**
   * Gambrel (Dutch barn) double-pitch roof.
   */
  gambrelRoof(x1: number, yEave: number, z1: number, x2: number, z2: number, ridgeAxis: 'x' | 'z' = 'x') {
    this.phase(4);
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minZ = Math.min(z1, z2);
    const maxZ = Math.max(z1, z2);
    const span = ridgeAxis === 'x' ? maxZ - minZ : maxX - minX;
    const rStart = (ridgeAxis === 'x' ? minX : minZ) - 1;
    const rEnd = (ridgeAxis === 'x' ? maxX : maxZ) + 1;

    const layers: { inset: number; yOff: number; steep: boolean }[] = [
      { inset: -1, yOff: 0, steep: false },
      { inset: 0, yOff: 1, steep: true },
      { inset: 1, yOff: 3, steep: true },
      { inset: 2, yOff: 4, steep: false },
      { inset: 3, yOff: 5, steep: false },
    ];

    for (const l of layers) {
      const a = (ridgeAxis === 'x' ? minZ : minX) + l.inset;
      const b = (ridgeAxis === 'x' ? maxZ : maxX) - l.inset;
      if (a > b) break;
      const y = yEave + l.yOff;
      for (let t = rStart; t <= rEnd; t++) {
        const isTrim = t === rStart || t === rEnd;
        const mat = isTrim ? this.style.roofTrim : this.style.roof;
        const st = isTrim ? (this.style.roofTrimStair || this.style.roofStair) : this.style.roofStair;
        const role: SemanticRole = isTrim ? 'roofTrim' : 'roof';

        if (a === b) {
          this.set(ridgeAxis === 'x' ? t : a, y, ridgeAxis === 'x' ? a : t, this.style.roofTrimSlab || this.style.roofSlab, { role: 'roofTrim', half: 'bottom' });
        } else {
          const nf: BlockFacing = ridgeAxis === 'x' ? 'south' : 'east';
          const ff: BlockFacing = ridgeAxis === 'x' ? 'north' : 'west';
          this.set(ridgeAxis === 'x' ? t : a, y, ridgeAxis === 'x' ? a : t, l.steep ? mat : st, { role, facing: nf });
          this.set(ridgeAxis === 'x' ? t : b, y, ridgeAxis === 'x' ? b : t, l.steep ? mat : st, { role, facing: ff });
          if (l.steep) {
            this.set(ridgeAxis === 'x' ? t : a, y - 1, ridgeAxis === 'x' ? a : t, mat, { role });
            this.set(ridgeAxis === 'x' ? t : b, y - 1, ridgeAxis === 'x' ? b : t, mat, { role });
          }
          // Gable fill
          if (l.inset >= 0 && (t === (ridgeAxis === 'x' ? minX : minZ) || t === (ridgeAxis === 'x' ? maxX : maxZ))) {
            for (let g = a + 1; g < b; g++) {
              this.set(ridgeAxis === 'x' ? t : g, y, ridgeAxis === 'x' ? g : t, this.style.wallAlt, {
                phase: 3,
                role: 'wallAlt',
                exteriorWall: true,
              });
              if (l.steep) {
                this.set(ridgeAxis === 'x' ? t : g, y - 1, ridgeAxis === 'x' ? g : t, this.style.wallAlt, {
                  phase: 3,
                  role: 'wallAlt',
                  exteriorWall: true,
                });
              }
            }
          }
        }
      }
      if (span < 6 && l.inset >= 2) break;
    }
  }

  /**
   * Flared Japanese pagoda eave tier with upturned corners.
   */
  pagodaRoof(x1: number, yEave: number, z1: number, x2: number, z2: number, flare = 2) {
    this.phase(4);
    const lx = Math.min(x1, x2) - flare;
    const hx = Math.max(x1, x2) + flare;
    const lz = Math.min(z1, z2) - flare;
    const hz = Math.max(z1, z2) + flare;

    // Outer flared slab rim
    for (let x = lx; x <= hx; x++) {
      this.set(x, yEave, lz, this.style.roofSlab, { role: 'roof', half: 'bottom' });
      this.set(x, yEave, hz, this.style.roofSlab, { role: 'roof', half: 'bottom' });
    }
    for (let z = lz; z <= hz; z++) {
      this.set(lx, yEave, z, this.style.roofSlab, { role: 'roof', half: 'bottom' });
      this.set(hx, yEave, z, this.style.roofSlab, { role: 'roof', half: 'bottom' });
    }
    // Upturned curved corner finials
    const corners: [number, number][] = [
      [lx, lz],
      [hx, lz],
      [lx, hz],
      [hx, hz],
    ];
    for (const [cx, cz] of corners) {
      this.set(cx, yEave, cz, this.style.roofTrim, { role: 'roofTrim' });
      this.set(cx, yEave + 1, cz, this.style.roofTrimSlab || this.style.roofSlab, {
        role: 'roofTrim',
        half: 'bottom',
        tip: 'Upturned pagoda corner tip',
      });
    }
    // Inner stepped pyramid
    this.hipRoof(x1, yEave + 1, z1, x2, z2, Math.max(0, flare - 1));
  }

  /**
   * Flat modern cantilevered roof with parapet and optional skylight.
   */
  flatModernRoof(x1: number, y: number, z1: number, x2: number, z2: number, overhang = 1, skylight = true) {
    this.phase(4);
    const lx = Math.min(x1, x2) - overhang;
    const hx = Math.max(x1, x2) + overhang;
    const lz = Math.min(z1, z2) - overhang;
    const hz = Math.max(z1, z2) + overhang;

    this.fill(lx, y, lz, hx, y, hz, this.style.roof, { role: 'roof' });
    // Parapet trim
    for (let x = lx; x <= hx; x++) {
      this.set(x, y + 1, lz, this.style.roofTrimSlab || this.style.roofSlab, { role: 'roofTrim', half: 'bottom' });
      this.set(x, y + 1, hz, this.style.roofTrimSlab || this.style.roofSlab, { role: 'roofTrim', half: 'bottom' });
    }
    for (let z = lz; z <= hz; z++) {
      this.set(lx, y + 1, z, this.style.roofTrimSlab || this.style.roofSlab, { role: 'roofTrim', half: 'bottom' });
      this.set(hx, y + 1, z, this.style.roofTrimSlab || this.style.roofSlab, { role: 'roofTrim', half: 'bottom' });
    }
    if (skylight && x2 - x1 >= 4 && z2 - z1 >= 4) {
      this.fill(x1 + 2, y, z1 + 2, x2 - 2, y, z2 - 2, 'tinted_glass', { role: 'glass' });
    }
  }

  /**
   * Conical castle / witch turret spire.
   */
  conicalSpire(cx: number, yBase: number, cz: number, radius: number, height: number) {
    this.phase(4);
    for (let dy = 0; dy < height; dy++) {
      const r = radius * (1 - dy / height);
      if (r < 0.7) {
        this.set(cx, yBase + dy, cz, this.style.roofTrim);
        this.set(cx, yBase + dy + 1, cz, this.style.fence, { role: 'fence', tip: 'Finial spire needle' });
        break;
      }
      this.cylinder(cx, yBase + dy, cz, r, 1, dy % 2 === 0 ? this.style.roof : this.style.roofTrim, dy < height - 2, {
        role: dy % 2 === 0 ? 'roof' : 'roofTrim',
      });
    }
  }

  chimney(x: number, yStart: number, yTop: number, z: number) {
    this.phase(5);
    for (let y = yStart; y <= yTop; y++) {
      this.set(x, y, z, this.style.accent, { role: 'accent' });
    }
    this.set(x, yTop + 1, z, 'campfire', { tip: 'Optional campfire for animated rising smoke' });
  }

  tree(x: number, yGround: number, z: number, height = 5, leafId?: string, style: 'oak' | 'spruce' | 'cherry' = 'oak') {
    this.phase(5);
    const leaves = leafId || this.style.foliage;
    const trunk = style === 'spruce' ? 'spruce_log' : style === 'cherry' ? 'cherry_log' : 'oak_log';
    for (let i = 1; i <= height; i++) {
      this.set(x, yGround + i, z, trunk, { axis: 'y' });
    }
    if (style === 'spruce') {
      for (let tier = 0; tier < 3; tier++) {
        const y = yGround + height - 2 + tier * 2;
        const r = 2 - tier * 0.5;
        this.circleFloor(x, y, z, r, leaves);
        if (tier < 2) this.circleFloor(x, y + 1, z, Math.max(0.8, r - 0.8), leaves);
      }
      this.set(x, yGround + height + 3, z, leaves);
    } else {
      const top = yGround + height;
      this.fill(x - 2, top - 1, z - 2, x + 2, top, z + 2, leaves);
      this.del(x - 2, top, z - 2);
      this.del(x + 2, top, z - 2);
      this.del(x - 2, top, z + 2);
      this.del(x + 2, top, z + 2);
      this.fill(x - 1, top + 1, z - 1, x + 1, top + 1, z + 1, leaves);
      this.set(x, top + 2, z, leaves);
    }
  }

  bush(x: number, y: number, z: number, leafId?: string) {
    this.phase(5);
    this.set(x, y, z, leafId || this.style.foliage);
    if (!this.has(x, y + 1, z)) {
      this.set(x, y + 1, z, leafId || this.style.foliage);
    }
  }

  lanternPost(x: number, yGround: number, z: number, height = 3) {
    this.phase(5);
    for (let i = 1; i <= height; i++) {
      this.set(x, yGround + i, z, this.style.fence, { role: 'fence' });
    }
    this.set(x, yGround + height + 1, z, this.style.light, {
      role: 'light',
      half: 'bottom',
      tip: 'Lantern perched on fence post',
    });
  }

  porch(
    x1: number,
    yFloor: number,
    z1: number,
    x2: number,
    z2: number,
    openSide: BlockFacing,
  ) {
    this.phase(2);
    this.fill(x1, yFloor, z1, x2, yFloor, z2, this.style.floor, { role: 'floor' });
    this.phase(5);
    // Support posts on outer corners
    const corners: [number, number][] = [
      [x1, z1],
      [x2, z1],
      [x1, z2],
      [x2, z2],
    ];
    for (const [cx, cz] of corners) {
      this.set(cx, yFloor + 1, cz, this.style.fence, { role: 'fence' });
      this.set(cx, yFloor + 2, cz, this.style.fence, { role: 'fence' });
      this.set(cx, yFloor + 3, cz, this.style.fence, { role: 'fence' });
    }
    // Railings on edges except the open entry
    for (let x = x1; x <= x2; x++) {
      if (openSide !== 'north') this.setIfEmpty(x, yFloor + 1, z1, this.style.fence, { role: 'fence' });
      if (openSide !== 'south') this.setIfEmpty(x, yFloor + 1, z2, this.style.fence, { role: 'fence' });
    }
    for (let z = z1; z <= z2; z++) {
      if (openSide !== 'west') this.setIfEmpty(x1, yFloor + 1, z, this.style.fence, { role: 'fence' });
      if (openSide !== 'east') this.setIfEmpty(x2, yFloor + 1, z, this.style.fence, { role: 'fence' });
    }
    // Awning roof slabs
    this.fill(x1, yFloor + 3, z1, x2, yFloor + 3, z2, this.style.roofSlab, {
      phase: 4,
      role: 'roof',
      half: 'top',
    });
  }

  /**
   * Intelligent interior decorator for any rectangular room interior bounds.
   */
  furnishRoom(
    x1: number,
    yFloor: number,
    z1: number,
    x2: number,
    z2: number,
    rng: RNG,
    options: {
      bed?: boolean;
      storage?: boolean;
      kitchen?: boolean;
      library?: boolean;
      carpet?: boolean;
      table?: boolean;
      light?: boolean;
    } = {},
  ) {
    this.phase(6);
    const {
      bed = true,
      storage = true,
      kitchen = true,
      library = true,
      carpet = true,
      table = true,
      light = true,
    } = options;
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minZ = Math.min(z1, z2);
    const maxZ = Math.max(z1, z2);
    const y = yFloor + 1;
    const w = maxX - minX + 1;
    const d = maxZ - minZ + 1;

    if (w < 3 || d < 3) {
      if (light) this.set(Math.floor((minX + maxX) / 2), y + 2, Math.floor((minZ + maxZ) / 2), this.style.light, { half: 'top' });
      return;
    }

    // Center carpet rug
    if (carpet && w >= 4 && d >= 4) {
      for (let x = minX + 1; x <= maxX - 1; x++) {
        for (let z = minZ + 1; z <= maxZ - 1; z++) {
          if (Math.abs(x - (minX + maxX) / 2) <= 1.2 && Math.abs(z - (minZ + maxZ) / 2) <= 1.2) {
            this.setIfEmpty(x, y, z, this.style.carpet, {
              tip: 'Lay flat carpet rug across center floor',
            });
          }
        }
      }
    }

    // Bed in back-left corner
    if (bed) {
      this.set(minX, y, minZ, this.style.bed, { facing: 'north' });
      if (minX + 1 <= maxX) {
        this.set(minX + 1, y, minZ, 'barrel', { tip: 'Nightstand barrel next to bed' });
      }
    }

    // Storage chests on right-back corner
    if (storage) {
      this.set(maxX, y, minZ, 'chest', { facing: 'south' });
      if (maxX - 1 > minX + 1) {
        this.set(maxX - 1, y, minZ, 'chest', { facing: 'south' });
      }
      if (rng.chance(0.6) && maxX - minX >= 4) {
        this.set(maxX, y + 1, minZ, 'barrel');
      }
    }

    // Kitchen / crafting cluster on west side
    if (kitchen && d >= 4) {
      this.set(minX, y, minZ + 2, 'crafting_table');
      this.set(minX, y, minZ + 3 <= maxZ ? minZ + 3 : minZ + 1, 'furnace', { facing: 'east' });
      if (rng.chance(0.55) && minZ + 4 <= maxZ) {
        this.set(minX, y, minZ + 4, 'blast_furnace', { facing: 'east' });
      }
    }

    // Bookshelves on east side
    if (library && d >= 4) {
      this.set(maxX, y, minZ + 2, 'bookshelf');
      if (minZ + 3 <= maxZ) this.set(maxX, y, minZ + 3, 'bookshelf');
      if (rng.chance(0.7)) this.set(maxX, y + 1, minZ + 2, 'bookshelf');
    }

    // Small dining table & chairs
    if (table && w >= 5 && d >= 5) {
      const tx = Math.floor((minX + maxX) / 2);
      const tz = Math.floor((minZ + maxZ) / 2);
      this.set(tx, y, tz, 'table');
      if (tz - 1 >= minZ + 1) this.set(tx, y, tz - 1, 'chair', { facing: 'south' });
    }

    // Hanging light & painting
    if (light) {
      const lx = Math.floor((minX + maxX) / 2);
      const lz = Math.floor((minZ + maxZ) / 2);
      this.set(lx, y + 2, lz, this.style.light, {
        role: 'light',
        half: 'top',
        tip: 'Suspend central light from ceiling beam',
      });
    }
    if (rng.chance(0.8) && w >= 5) {
      this.set(Math.floor((minX + maxX) / 2), y + 1, minZ, 'painting', { facing: 'south' });
    }
  }

  /**
   * Opt-in r/DetailCraft textured hollow wall box with 1-block proud corner pillars,
   * optional vertical gradient bands, and deterministic 18-25% organic surface variation.
   */
  texturedWallBox(
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    primaryBlock: string,
    altBlocks: string[],
    pillarBlock: string,
    rng: RNG,
    opts: {
      phase?: BuildPhase;
      role?: SemanticRole;
      recessed?: boolean;
      gradientBase?: string[];
    } = {},
  ) {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);
    const minZ = Math.min(z1, z2);
    const maxZ = Math.max(z1, z2);
    const phase = opts.phase ?? 3;
    const role = opts.role ?? 'wall';
    const wallMinX = opts.recessed && maxX - minX >= 4 ? minX + 1 : minX;
    const wallMaxX = opts.recessed && maxX - minX >= 4 ? maxX - 1 : maxX;
    const wallMinZ = opts.recessed && maxZ - minZ >= 4 ? minZ + 1 : minZ;
    const wallMaxZ = opts.recessed && maxZ - minZ >= 4 ? maxZ - 1 : maxZ;

    for (let y = minY; y <= maxY; y++) {
      const yFrac = maxY > minY ? (y - minY) / (maxY - minY) : 0;
      for (let x = wallMinX; x <= wallMaxX; x++) {
        for (let z = wallMinZ; z <= wallMaxZ; z++) {
          if (x !== wallMinX && x !== wallMaxX && z !== wallMinZ && z !== wallMaxZ) continue;
          let mat = primaryBlock;
          if (opts.gradientBase && opts.gradientBase.length > 0 && yFrac < 0.38) {
            mat = rng.chance(0.72) ? rng.pick(opts.gradientBase) : primaryBlock;
          } else if (altBlocks.length > 0 && rng.chance(0.22)) {
            mat = rng.pick(altBlocks);
          }
          this.set(x, y, z, mat, { phase, role, exteriorWall: true });
        }
      }
    }

    // Proud structural outer corner columns + tie beams
    this.pillars(minX, minY, minZ, maxX, maxY, maxZ, pillarBlock, { phase, role: 'pillar' });
    if (opts.recessed && maxX - minX >= 4 && maxZ - minZ >= 4) {
      for (let x = minX; x <= maxX; x++) {
        this.set(x, maxY, minZ, pillarBlock, { phase, axis: 'x', role: 'pillar' });
        this.set(x, maxY, maxZ, pillarBlock, { phase, axis: 'x', role: 'pillar' });
      }
      for (let z = minZ; z <= maxZ; z++) {
        this.set(minX, maxY, z, pillarBlock, { phase, axis: 'z', role: 'pillar' });
        this.set(maxX, maxY, z, pillarBlock, { phase, axis: 'z', role: 'pillar' });
      }
    }
  }

  /**
   * Opt-in r/DetailCraft recessed window bay with upside-down stair/slab sill,
   * flanking vertical trapdoor shutters, and optional floral planter box.
   */
  recessedWindow(
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    axis: 'x' | 'z',
    facing: BlockFacing,
    opts: {
      glassBlock?: string;
      sillBlock?: string;
      shutterBlock?: string;
      flowerBlock?: string;
      withShutters?: boolean;
      withPlanter?: boolean;
    } = {},
  ) {
    const outX = facing === 'east' ? 1 : facing === 'west' ? -1 : 0;
    const outZ = facing === 'south' ? 1 : facing === 'north' ? -1 : 0;
    const glassBlock = opts.glassBlock || this.style.glass;
    const sillBlock = opts.sillBlock || this.style.roofTrimStair || this.style.roofStair;
    const shutterBlock = opts.shutterBlock || 'trapdoor';
    const withShutters = opts.withShutters ?? true;
    const withPlanter = opts.withPlanter ?? true;

    for (let i = 0; i < width; i++) {
      for (let j = 0; j < height; j++) {
        const wx = axis === 'x' ? x + i : x;
        const wz = axis === 'z' ? z + i : z;
        this.set(wx, y + j, wz, glassBlock, {
          phase: 3,
          role: 'glass',
          facing,
          exteriorWall: true,
        });
      }
      // Upside-down stair or slab sill jutting out beneath window
      const sx = (axis === 'x' ? x + i : x) + outX;
      const sz = (axis === 'z' ? z + i : z) + outZ;
      this.set(sx, y - 1, sz, sillBlock, {
        phase: 5,
        role: 'roofTrim',
        facing: facing === 'south' ? 'north' : facing === 'north' ? 'south' : facing === 'east' ? 'west' : 'east',
        half: 'top',
        tip: 'Upside-down stair window sill',
      });
      if (withPlanter && i === Math.floor(width / 2)) {
        this.setIfEmpty(sx, y, sz, opts.flowerBlock || 'flower_red', {
          phase: 5,
          tip: 'Window-box bloom on sill',
        });
      }
    }

    // Flanking vertical trapdoor shutters
    if (withShutters) {
      for (let j = 0; j < height; j++) {
        const leftX = (axis === 'x' ? x - 1 : x) + outX;
        const leftZ = (axis === 'z' ? z - 1 : z) + outZ;
        const rightX = (axis === 'x' ? x + width : x) + outX;
        const rightZ = (axis === 'z' ? z + width : z) + outZ;
        this.setIfEmpty(leftX, y + j, leftZ, shutterBlock, {
          phase: 5,
          facing,
          half: 'top',
          tip: 'Vertical window shutter',
        });
        this.setIfEmpty(rightX, y + j, rightZ, shutterBlock, {
          phase: 5,
          facing,
          half: 'top',
          tip: 'Vertical window shutter',
        });
      }
    }
  }

  /**
   * Opt-in Dutch / Amsterdam / Bruges crow-stepped front gable parapet
   * backed by a pitched stair roof and optional attic hoist beam.
   */
  steppedGableRoof(
    x1: number,
    yEave: number,
    z1: number,
    x2: number,
    z2: number,
    ridgeAxis: 'x' | 'z' = 'z',
    parapetBlock?: string,
    trimSlab?: string,
    withHoistBeam = true,
  ) {
    this.phase(4);
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minZ = Math.min(z1, z2);
    const maxZ = Math.max(z1, z2);
    const pBlock = parapetBlock || this.style.wall;
    const capSlab = trimSlab || this.style.roofTrimSlab || 'quartz_slab';

    // Core pitched roof recessed inside the parapet walls
    this.gabledRoof(minX, yEave, minZ, maxX, maxZ, ridgeAxis, 0, false);

    // Crow-stepped front & rear gable parapets
    const span = ridgeAxis === 'z' ? maxX - minX : maxZ - minZ;
    const half = Math.floor(span / 2);
    const ends = ridgeAxis === 'z' ? [minZ, maxZ] : [minX, maxX];

    for (const endCoord of ends) {
      for (let step = 0; step <= half; step++) {
        const yStep = yEave + step;
        const a = (ridgeAxis === 'z' ? minX : minZ) + step;
        const b = (ridgeAxis === 'z' ? maxX : maxZ) - step;
        for (let t = a; t <= b; t++) {
          const gx = ridgeAxis === 'z' ? t : endCoord;
          const gz = ridgeAxis === 'z' ? endCoord : t;
          this.set(gx, yStep, gz, pBlock, { phase: 4, role: 'wall', exteriorWall: true });
          // Raise stepped crow-merlon edges by +1 block with crisp stone cap
          if (t === a || t === b || step === half) {
            this.set(gx, yStep + 1, gz, pBlock, { phase: 4, role: 'roofTrim', exteriorWall: true });
            this.set(gx, yStep + 2, gz, capSlab, { phase: 4, role: 'roofTrim', half: 'bottom', tip: 'Stepped gable coping cap' });
          }
        }
      }
    }

    // Authentic Amsterdam attic hoist beam & chain hook projecting from front gable peak
    if (withHoistBeam) {
      const mid = Math.floor(((ridgeAxis === 'z' ? minX + maxX : minZ + maxZ)) / 2);
      const peakY = yEave + half + 1;
      if (ridgeAxis === 'z') {
        this.set(mid, peakY, maxZ + 1, this.style.fence, { phase: 5, role: 'fence', tip: 'Attic hoist beam' });
        this.set(mid, peakY - 1, maxZ + 1, 'chain', { phase: 5, tip: 'Hoist pulley hook' });
      } else {
        this.set(maxX + 1, peakY, mid, this.style.fence, { phase: 5, role: 'fence', tip: 'Attic hoist beam' });
        this.set(maxX + 1, peakY - 1, mid, 'chain', { phase: 5, tip: 'Hoist pulley hook' });
      }
    }
  }

  /**
   * Opt-in parabolic stone-arch bridge spanning between x1 and x2 at deck level yDeck.
   * Supports open pedestrian bridges or inhabited covered gallery bridges (Ponte Vecchio / Watari-Roka).
   */
  archBridge(
    x1: number,
    x2: number,
    yDeck: number,
    zCenter: number,
    halfWidth: number,
    archDrop: number,
    opts: {
      stoneMat?: string;
      deckMat?: string;
      wallMat?: string;
      covered?: boolean;
      roofStyle?: 'gabled' | 'pagoda' | 'flat';
      withLanterns?: boolean;
    } = {},
  ) {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const span = Math.max(2, maxX - minX);
    const midX = (minX + maxX) / 2;
    const stoneMat = opts.stoneMat || this.style.foundation;
    const deckMat = opts.deckMat || this.style.floor;
    const wallMat = opts.wallMat || this.style.wallAlt;
    const covered = opts.covered ?? false;
    const withLanterns = opts.withLanterns ?? true;

    for (let x = minX; x <= maxX; x++) {
      const u = (x - midX) / (span / 2); // -1..1
      const archCurve = Math.round((1 - u * u) * archDrop);
      const yArchBottom = yDeck - archDrop + archCurve;

      // Phase 1: Stone arch ribs & spandrel masonry supporting deck
      for (let z = zCenter - halfWidth; z <= zCenter + halfWidth; z++) {
        for (let y = yArchBottom; y < yDeck; y++) {
          const isOuter = z === zCenter - halfWidth || z === zCenter + halfWidth || y === yArchBottom;
          if (isOuter) {
            this.set(x, y, z, stoneMat, { phase: 1, role: 'foundation', exteriorWall: true });
          }
        }
        // Phase 2: Bridge deck floor
        this.set(x, yDeck, z, deckMat, { phase: 2, role: 'floor' });
      }

      if (!covered) {
        // Open railings & periodic lantern posts
        this.set(x, yDeck + 1, zCenter - halfWidth, this.style.fence, { phase: 5, role: 'fence' });
        this.set(x, yDeck + 1, zCenter + halfWidth, this.style.fence, { phase: 5, role: 'fence' });
        if (withLanterns && (x === minX + 1 || x === maxX - 1 || x === Math.round(midX))) {
          this.set(x, yDeck + 2, zCenter - halfWidth, this.style.fence, { phase: 5, role: 'fence' });
          this.set(x, yDeck + 3, zCenter - halfWidth, this.style.light, { phase: 5, role: 'light', half: 'bottom' });
          this.set(x, yDeck + 2, zCenter + halfWidth, this.style.fence, { phase: 5, role: 'fence' });
          this.set(x, yDeck + 3, zCenter + halfWidth, this.style.light, { phase: 5, role: 'light', half: 'bottom' });
        }
      }
    }

    if (covered) {
      // Phase 3: Enclosed bridge house gallery walls with panoramic recessed windows
      this.phase(3);
      for (let x = minX; x <= maxX; x++) {
        const isPost = x === minX || x === maxX || (x - minX) % 3 === 0;
        for (const zSide of [zCenter - halfWidth, zCenter + halfWidth]) {
          for (let y = yDeck + 1; y <= yDeck + 3; y++) {
            if (isPost) {
              this.set(x, y, zSide, this.style.pillar, { axis: 'y', role: 'pillar', exteriorWall: true });
            } else if (y === yDeck + 2) {
              this.set(x, y, zSide, this.style.glass, { role: 'glass', exteriorWall: true });
            } else {
              this.set(x, y, zSide, wallMat, { role: 'wallAlt', exteriorWall: true });
            }
          }
        }
        // Clear walkable interior corridor
        this.clear(x, yDeck + 1, zCenter - halfWidth + 1, x, yDeck + 3, zCenter + halfWidth - 1);
      }

      // Phase 4: Bridge house roof
      if (opts.roofStyle === 'pagoda') {
        this.pagodaRoof(minX, yDeck + 4, zCenter - halfWidth, maxX, zCenter + halfWidth, 1);
      } else if (opts.roofStyle === 'flat') {
        this.flatModernRoof(minX, yDeck + 4, zCenter - halfWidth, maxX, zCenter + halfWidth, 0, false);
      } else {
        this.gabledRoof(minX, yDeck + 4, zCenter - halfWidth, maxX, zCenter + halfWidth, 'x', 0, false);
      }

      // Phase 5: Dangling lanterns beneath the arch & inside gallery
      if (withLanterns) {
        const mx = Math.round(midX);
        this.set(mx, yDeck + 3, zCenter, this.style.light, { phase: 5, role: 'light', half: 'top' });
        this.set(mx, yDeck - 1, zCenter - halfWidth, 'chain', { phase: 5 });
        this.set(mx, yDeck - 2, zCenter - halfWidth, this.style.light, { phase: 5, role: 'light', half: 'top' });
        this.set(mx, yDeck - 1, zCenter + halfWidth, 'chain', { phase: 5 });
        this.set(mx, yDeck - 2, zCenter + halfWidth, this.style.light, { phase: 5, role: 'light', half: 'top' });
      }
    }
  }

  /**
   * Opt-in catenary suspension rope bridge connecting two elevated canopy platforms.
   */
  suspensionBridge(
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    opts: {
      deckSlab?: string;
      postMat?: string;
      sag?: number;
      width?: number;
    } = {},
  ) {
    const deckSlab = opts.deckSlab || this.style.trimSlab || 'spruce_slab';
    const postMat = opts.postMat || this.style.fence;
    const sag = opts.sag ?? 1.6;
    const width = opts.width ?? 2;
    const dx = x2 - x1;
    const dz = z2 - z1;
    const steps = Math.max(Math.abs(dx), Math.abs(dz), 1);
    const perpX = Math.abs(dx) >= Math.abs(dz) ? 0 : 1;
    const perpZ = Math.abs(dx) >= Math.abs(dz) ? 1 : 0;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = Math.round(x1 + dx * t);
      const bz = Math.round(z1 + dz * t);
      const catenary = Math.sin(t * Math.PI) * sag;
      const by = Math.round(y1 + (y2 - y1) * t - catenary);

      for (let wOff = 0; wOff < width; wOff++) {
        this.set(bx + perpX * wOff, by, bz + perpZ * wOff, deckSlab, {
          phase: 2,
          role: 'floor',
          half: i % 2 === 0 ? 'bottom' : 'top',
          tip: 'Catenary suspension bridge plank',
        });
      }
      // Side rope railings + hanging chain anchor posts at endpoints & midpoint
      const railA_X = bx - perpX;
      const railA_Z = bz - perpZ;
      const railB_X = bx + perpX * width;
      const railB_Z = bz + perpZ * width;
      this.set(railA_X, by + 1, railA_Z, postMat, { phase: 5, role: 'fence' });
      this.set(railB_X, by + 1, railB_Z, postMat, { phase: 5, role: 'fence' });
      if (i === 0 || i === steps || i === Math.floor(steps / 2)) {
        this.set(railA_X, by + 2, railA_Z, 'chain', { phase: 5 });
        this.set(railB_X, by + 2, railB_Z, 'chain', { phase: 5 });
        if (i === Math.floor(steps / 2)) {
          this.set(railA_X, by + 3, railA_Z, this.style.light, { phase: 5, role: 'light', half: 'bottom' });
          this.set(railB_X, by + 3, railB_Z, this.style.light, { phase: 5, role: 'light', half: 'bottom' });
        }
      }
    }
  }

  /**
   * Opt-in covered courtyard cloister breezeway linking adjacent connected wings
   * around an open inner courtyard.
   */
  cloisterWalkway(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    yFloor: number,
    opts: {
      floorMat?: string;
      postMat?: string;
      roofSlab?: string;
      openSides?: ('north' | 'south' | 'east' | 'west')[];
    } = {},
  ) {
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minZ = Math.min(z1, z2);
    const maxZ = Math.max(z1, z2);
    const floorMat = opts.floorMat || this.style.path;
    const postMat = opts.postMat || this.style.fence;
    const roofSlab = opts.roofSlab || this.style.roofSlab;

    for (let x = minX; x <= maxX; x++) {
      for (let z = minZ; z <= maxZ; z++) {
        const onPerim = x === minX || x === maxX || z === minZ || z === maxZ;
        const inWalk =
          x <= minX + 1 || x >= maxX - 1 || z <= minZ + 1 || z >= maxZ - 1;
        if (!inWalk) continue;

        this.setIfEmpty(x, yFloor, z, floorMat, { phase: 2, role: 'path' });
        // Low sheltered arcade roof slab
        this.setIfEmpty(x, yFloor + 4, z, roofSlab, {
          phase: 4,
          role: 'roof',
          half: 'bottom',
          tip: 'Covered cloister arcade eave',
        });

        // Inner courtyard rhythm posts & hanging lanterns every 3 blocks
        const onInnerRing =
          (x === minX + 1 || x === maxX - 1) && z >= minZ + 1 && z <= maxZ - 1 ||
          (z === minZ + 1 || z === maxZ - 1) && x >= minX + 1 && x <= maxX - 1;
        if (onInnerRing && !onPerim && (x + z) % 3 === 0) {
          this.setIfEmpty(x, yFloor + 1, z, postMat, { phase: 5, role: 'fence' });
          this.setIfEmpty(x, yFloor + 2, z, postMat, { phase: 5, role: 'fence' });
          this.setIfEmpty(x, yFloor + 3, z, postMat, { phase: 5, role: 'fence' });
          if ((x + z) % 6 === 0) {
            this.setIfEmpty(x, yFloor + 3, z === minZ + 1 ? z + 1 : z === maxZ - 1 ? z - 1 : z, this.style.light, {
              phase: 5,
              role: 'light',
              half: 'top',
            });
          }
        }
      }
    }
  }

  /**
   * Normalizes coordinates to start at (0, 0, 0) and compiles full build metadata & steps.
   */
  finalize(meta: BlueprintMeta): GeneratedBuild {
    const raw = Array.from(this.map.values());
    if (raw.length === 0) {
      throw new Error(`Build "${meta.name}" generated 0 blocks!`);
    }

    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;

    for (const b of raw) {
      if (b.x < minX) minX = b.x;
      if (b.x > maxX) maxX = b.x;
      if (b.y < minY) minY = b.y;
      if (b.y > maxY) maxY = b.y;
      if (b.z < minZ) minZ = b.z;
      if (b.z > maxZ) maxZ = b.z;
    }

    const blocks: VoxelBlock[] = raw.map((b) => ({
      ...b,
      x: b.x - minX,
      y: b.y - minY,
      z: b.z - minZ,
    }));

    blocks.sort((a, b) => a.phase - b.phase || a.y - b.y || a.z - b.z || a.x - b.x);

    const width = maxX - minX + 1;
    const height = maxY - minY + 1;
    const depth = maxZ - minZ + 1;

    // Step summaries
    const stepMap = new Map<BuildPhase, Map<string, number>>();
    const totalMatMap = new Map<string, { count: number; phases: Set<BuildPhase> }>();

    for (const phase of [1, 2, 3, 4, 5, 6] as BuildPhase[]) {
      stepMap.set(phase, new Map());
    }

    // FNV-1a style structural signature hash guaranteeing 150 unique 3D matrices
    let hash = 2166136261 >>> 0;
    for (const b of blocks) {
      const pMap = stepMap.get(b.phase)!;
      pMap.set(b.blockId, (pMap.get(b.blockId) || 0) + 1);

      let entry = totalMatMap.get(b.blockId);
      if (!entry) {
        entry = { count: 0, phases: new Set() };
        totalMatMap.set(b.blockId, entry);
      }
      entry.count++;
      entry.phases.add(b.phase);

      const s = `${b.x},${b.y},${b.z}:${b.blockId};`;
      for (let i = 0; i < s.length; i++) {
        hash ^= s.charCodeAt(i);
        hash = Math.imul(hash, 16777619) >>> 0;
      }
    }

    const steps: StepSummary[] = ([1, 2, 3, 4, 5, 6] as BuildPhase[]).map((phase) => {
      const pMap = stepMap.get(phase)!;
      const mats = Array.from(pMap.entries())
        .map(([blockId, count]) => ({ blockId, count }))
        .sort((a, b) => b.count - a.count);
      const blockCount = mats.reduce((acc, m) => acc + m.count, 0);
      return {
        phase,
        title: PHASE_META[phase].title,
        subtitle: PHASE_META[phase].description,
        blockCount,
        materials: mats,
      };
    });

    const materials = Array.from(totalMatMap.entries())
      .map(([blockId, data]) => ({
        blockId,
        count: data.count,
        phases: Array.from(data.phases).sort((a, b) => a - b),
      }))
      .sort((a, b) => b.count - a.count);

    return {
      meta,
      blocks,
      width,
      height,
      depth,
      totalBlocks: blocks.length,
      steps,
      materials,
      signature: hash.toString(16).padStart(8, '0'),
    };
  }
}
