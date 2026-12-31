import { BlueprintMeta, BlockFacing } from '../types';
import { VoxelBuilder, createRng, RNG } from '../builder';

// ============================================================================
// 1. BRICTORA TITAN GREATSWORD SPAWN PORTAL (bric3_greatsword_portal)
// Colossal ceremonial blackstone & gold/sandstone-trimmed greatsword plunged
// vertically into a ruined crystal dais, with ornate winged crossguards and
// a glowing purple amethyst/obsidian Nether portal split down the blade core!
// ============================================================================
function buildGreatswordPortal(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'deepslate_bricks',
    foundationStair: 'deepslate_stairs',
    foundationSlab: 'deepslate_slab',
    wall: 'blackstone_bricks',
    wallAlt: 'deepslate_tiles',
    trim: 'gold_block',
    trimSlab: 'sandstone_slab',
    pillar: 'basalt_pillar',
    roof: 'blackstone_bricks',
    roofStair: 'blackstone_stairs',
    roofSlab: 'blackstone_slab',
    roofTrim: 'cut_sandstone',
    roofTrimStair: 'sandstone_stairs',
    roofTrimSlab: 'sandstone_slab',
    floor: 'deepslate_tiles',
    accent: 'amethyst_block',
    glass: 'tinted_glass',
    fence: 'dark_oak_fence',
    path: 'cobbled_deepslate',
    foliage: 'azalea_leaves',
    light: 'soul_lantern',
    carpet: 'carpet_gold',
    ground: 'moss_block',
  });

  // --- PHASE 1: Ruined Dark-Forest Crystal Dais & Shattered Impact Mound ---
  b.phase(1);
  for (let dx = -16; dx <= 16; dx++) {
    for (let dz = -16; dz <= 16; dz++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= 16.2) {
        const groundMat =
          dist > 13.5
            ? rng.chance(0.55)
              ? 'moss_block'
              : 'grass_block'
            : rng.chance(0.35)
            ? 'mossy_cobblestone'
            : 'cobbled_deepslate';
        b.set(dx, 0, dz, groundMat);
      }
      if (dist <= 13.2) {
        const tier1Mat = rng.chance(0.25)
          ? 'mossy_cobblestone'
          : rng.chance(0.3)
          ? 'cracked_stone_bricks'
          : 'deepslate_bricks';
        b.set(dx, 1, dz, tier1Mat, { role: 'foundation' });
      }
      if (dist <= 10.4) {
        const tier2Mat = rng.chance(0.22) ? 'cobbled_deepslate' : 'deepslate_bricks';
        b.set(dx, 2, dz, tier2Mat, { role: 'foundation' });
      }
      if (dist <= 8.2) {
        b.set(dx, 3, dz, rng.chance(0.2) ? 'blackstone_bricks' : 'deepslate_tiles', { role: 'foundation' });
      }
    }
  }

  // Four cardinal ceremonial stair approaches climbing y=1..3
  for (let w = -2; w <= 2; w++) {
    b.set(w, 1, 14, 'deepslate_stairs', { facing: 'north' });
    b.set(w, 2, 11, 'deepslate_stairs', { facing: 'north' });
    b.set(w, 3, 9, 'deepslate_stairs', { facing: 'north' });

    b.set(w, 1, -14, 'deepslate_stairs', { facing: 'south' });
    b.set(w, 2, -11, 'deepslate_stairs', { facing: 'south' });
    b.set(w, 3, -9, 'deepslate_stairs', { facing: 'south' });

    b.set(14, 1, w, 'deepslate_stairs', { facing: 'west' });
    b.set(11, 2, w, 'deepslate_stairs', { facing: 'west' });
    b.set(9, 3, w, 'deepslate_stairs', { facing: 'west' });

    b.set(-14, 1, w, 'deepslate_stairs', { facing: 'east' });
    b.set(-11, 2, w, 'deepslate_stairs', { facing: 'east' });
    b.set(-9, 3, w, 'deepslate_stairs', { facing: 'east' });
  }

  // Glowing runic fracture veins radiating through the dais from blade impact
  for (let r = 3; r <= 12; r++) {
    const veinMat = r % 2 === 0 ? 'amethyst_block' : 'obsidian';
    b.set(r, r <= 8 ? 3 : r <= 10 ? 2 : 1, Math.round(Math.sin(r) * 1.5), veinMat);
    b.set(-r, r <= 8 ? 3 : r <= 10 ? 2 : 1, Math.round(-Math.sin(r) * 1.5), veinMat);
    b.set(Math.round(Math.cos(r) * 1.5), r <= 8 ? 3 : 2, r, veinMat);
    b.set(Math.round(-Math.cos(r) * 1.5), r <= 8 ? 3 : 2, -r, veinMat);
  }

  // --- PHASE 2: Ritual Inner Sanctuary Floor, Plunge Crater Rim & Portal Steps ---
  b.phase(2);
  for (let dx = -6; dx <= 6; dx++) {
    for (let dz = -5; dz <= 5; dz++) {
      if (Math.abs(dx) + Math.abs(dz) <= 10) {
        const isGoldRing = (Math.abs(dx) === 5 && Math.abs(dz) <= 2) || (Math.abs(dz) === 4 && Math.abs(dx) <= 3);
        b.set(dx, 4, dz, isGoldRing ? 'gold_block' : 'blackstone_bricks', { role: 'floor' });
      }
    }
  }
  // Approach steps onto y=4 inner ritual platform (North & South facing the portal)
  for (let x = -2; x <= 2; x++) {
    b.set(x, 4, 6, 'blackstone_stairs', { facing: 'north' });
    b.set(x, 4, -6, 'blackstone_stairs', { facing: 'south' });
  }
  // Upturned crater rocks gripping the plunged blade base
  for (const [cx, cz, h] of [
    [-6, -2, 2],
    [6, 2, 2],
    [-5, 3, 2],
    [5, -3, 2],
    [-7, 0, 3],
    [7, 0, 3],
  ]) {
    for (let dy = 0; dy < h; dy++) {
      b.set(cx, 4 + dy, cz, dy === h - 1 ? 'amethyst_block' : 'basalt_pillar', { axis: 'y' });
    }
  }

  // --- PHASE 3: Colossal Plunged Greatsword Blade & Split Amethyst/Obsidian Portal Core ---
  b.phase(3);
  // Blade spans y = 4..26: wide heroic profile x = -5..5 tapering slightly near plunge & ricasso
  for (let y = 4; y <= 26; y++) {
    const inPortalWindow = y >= 6 && y <= 18;
    const isPortalFrameTopBot = y === 5 || y === 19;
    const halfSpan = y <= 5 ? 4 : y >= 24 ? 4 : 5;

    for (let x = -halfSpan; x <= halfSpan; x++) {
      const ax = Math.abs(x);

      if (ax === halfSpan) {
        // Razor metallic cutting bevel along outer blade edges (z = 0)
        const edgeMat = y % 4 === 0 ? 'quartz_block' : 'iron_block';
        b.set(x, y, 0, edgeMat, { tip: 'honed metallic greatsword cutting edge' });
      } else if (ax === halfSpan - 1) {
        // Secondary bevel & sandstone/gold ceremonial fuller ribs
        b.set(x, y, 0, 'light_gray_concrete');
        if (y % 3 === 0 || y >= 23) {
          b.set(x, y, -1, y % 6 === 0 ? 'gold_block' : 'cut_sandstone');
          b.set(x, y, 1, y % 6 === 0 ? 'gold_block' : 'cut_sandstone');
        } else {
          b.set(x, y, -1, 'blackstone_slab', { half: 'bottom' });
          b.set(x, y, 1, 'blackstone_slab', { half: 'bottom' });
        }
      } else {
        // Central fuller & split Nether portal core (ax <= 3)
        if (inPortalWindow && ax <= 2) {
          // Glowing purple Nether portal core down the center of the blade!
          const portalCoreMat =
            ax === 0 && (y === 9 || y === 12 || y === 15)
              ? 'sea_lantern'
              : (x + y) % 2 === 0
              ? 'amethyst_block'
              : 'obsidian';
          b.set(x, y, 0, portalCoreMat, { tip: 'Glowing split-blade Nether portal core' });
          // Translucent portal aura shimmer on front & back faces
          if (ax <= 1 && y >= 7 && y <= 17) {
            b.set(x, y, 1, 'tinted_glass');
            b.set(x, y, -1, 'tinted_glass');
          }
        } else if (inPortalWindow && ax === 3) {
          // Crying-obsidian portal jamb pillars reinforced by gold & blackstone
          b.set(x, y, 0, 'obsidian');
          b.set(x, y, 1, y % 4 === 0 ? 'gold_block' : 'blackstone_bricks');
          b.set(x, y, -1, y % 4 === 0 ? 'gold_block' : 'blackstone_bricks');
        } else if (isPortalFrameTopBot && ax <= 3) {
          // Obsidian portal sill (y=5) and arched lintel (y=19)
          b.set(x, y, 0, 'obsidian');
          b.set(x, y, 1, ax === 0 ? 'gold_block' : 'blackstone_stairs', {
            facing: y === 5 ? 'north' : 'south',
            half: y === 5 ? 'bottom' : 'top',
          });
          b.set(x, y, -1, ax === 0 ? 'gold_block' : 'blackstone_stairs', {
            facing: y === 5 ? 'south' : 'north',
            half: y === 5 ? 'bottom' : 'top',
          });
        } else {
          // Solid upper fuller & ricasso (y = 20..26) with engraved golden rune spine
          b.set(x, y, 0, ax === 0 ? 'gold_block' : 'blackstone_bricks');
          b.set(x, y, 1, ax === 0 ? (y % 2 === 0 ? 'gold_block' : 'amethyst_block') : 'deepslate_tiles');
          b.set(x, y, -1, ax === 0 ? (y % 2 === 0 ? 'gold_block' : 'amethyst_block') : 'deepslate_tiles');
          if (y >= 24 && ax <= 1) {
            // Thick ricasso collar just below crossguard
            b.set(x, y, 2, y === 26 ? 'gold_block' : 'cut_sandstone');
            b.set(x, y, -2, y === 26 ? 'gold_block' : 'cut_sandstone');
          }
        }
      }
    }
  }

  // --- PHASE 4: Ornate Winged Crossguards, Two-Handed Hilt & Crown Pommel ---
  b.phase(4);
  // Central Crossguard Ecusson / Jewel Housing (x = -3..3, y = 27..31, z = -2..2)
  for (let x = -3; x <= 3; x++) {
    for (let y = 27; y <= 31; y++) {
      for (let z = -2; z <= 2; z++) {
        const ax = Math.abs(x);
        const az = Math.abs(z);
        if (ax + az <= 4) {
          let mat = 'blackstone_bricks';
          if (ax <= 1 && y >= 28 && y <= 30 && az === 2) {
            mat = ax === 0 && y === 29 ? 'sea_lantern' : 'amethyst_block';
          } else if (y === 27 || y === 31 || ax === 3) {
            mat = 'gold_block';
          } else if (az === 2) {
            mat = 'cut_sandstone';
          }
          b.set(x, y, z, mat);
        }
      }
    }
  }

  // Sweeping Winged Quillons (x = ±4..±15, sweeping upward from y=27 to y=34!)
  for (const dir of [-1, 1] as const) {
    for (let step = 4; step <= 15; step++) {
      const x = dir * step;
      const lift = Math.floor((step - 3) * 0.55);
      const yBase = 27 + lift;
      const thickness = step <= 9 ? 1 : 0;

      for (let z = -thickness; z <= thickness; z++) {
        // Upper golden/sandstone wing crest
        b.set(x, yBase + 2, z, step % 3 === 0 ? 'gold_block' : 'cut_sandstone');
        // Core blackstone quillon bar
        b.set(x, yBase + 1, z, 'blackstone_bricks');
        b.set(x, yBase, z, step >= 12 ? 'gold_block' : 'deepslate_tiles');
      }
      // Feathered under-wing pinions hanging below main quillon curve
      if (step >= 5 && step <= 13 && step % 2 === 1) {
        b.set(x, yBase - 1, 0, 'sandstone_stairs', {
          facing: dir > 0 ? 'west' : 'east',
          half: 'top',
        });
        b.set(x, yBase - 2, 0, 'amethyst_block');
      }
      // Sharp upturned wingtip horn at step = 15
      if (step === 15) {
        b.set(x, yBase + 3, 0, 'gold_block');
        b.set(x, yBase + 4, 0, 'sandstone_slab', { half: 'bottom' });
      }
    }
  }

  // Two-Handed Spiral-Wrapped Grip (y = 32..39)
  for (let y = 32; y <= 39; y++) {
    const isRing = y === 32 || y === 35 || y === 39;
    for (let x = -1; x <= 1; x++) {
      for (let z = -1; z <= 1; z++) {
        b.set(x, y, z, isRing ? 'gold_block' : 'crimson_stem', { axis: 'y' });
      }
    }
    if (isRing) {
      b.set(-2, y, 0, 'sandstone_slab', { half: 'top' });
      b.set(2, y, 0, 'sandstone_slab', { half: 'top' });
    }
  }

  // Colossal Wheel & Star Pommel (y = 40..44, strictly <= 44!)
  for (let y = 40; y <= 43; y++) {
    const r = y === 40 || y === 43 ? 2 : 3;
    for (let x = -r; x <= r; x++) {
      for (let z = -1; z <= 1; z++) {
        const isRim = Math.abs(x) === r || y === 40 || y === 43;
        let mat = isRim ? 'gold_block' : 'blackstone_bricks';
        if (!isRim && Math.abs(x) <= 1 && (y === 41 || y === 42)) {
          mat = x === 0 ? 'sea_lantern' : 'amethyst_block';
        }
        b.set(x, y, z, mat);
      }
    }
  }
  // Pommel finial crown point at y = 44
  b.set(-1, 44, 0, 'sandstone_slab', { half: 'bottom' });
  b.set(0, 44, 0, 'gold_block');
  b.set(1, 44, 0, 'sandstone_slab', { half: 'bottom' });

  // --- PHASE 5: Jutting Amethyst Spires, Ruined Shrine Pillars, Chains & Foliage ---
  b.phase(5);
  // Hanging chain soul-lantern censers suspended from both crossguard wings
  for (const dir of [-1, 1] as const) {
    const wx = dir * 13;
    for (let cy = 28; cy <= 31; cy++) {
      b.set(wx, cy, 0, 'chain');
    }
    b.set(wx, 27, 0, 'soul_lantern', { half: 'top' });
  }

  // Four diagonal bursting amethyst crystal clusters around the outer dais
  const crystalClusters: [number, number, number, number][] = [
    [-9, 8, -1, 1],
    [9, 8, 1, 1],
    [-9, -8, -1, -1],
    [9, -8, 1, -1],
  ];
  for (const [bx, bz, sx, sz] of crystalClusters) {
    for (let i = 0; i < 5; i++) {
      const cx = bx + (i >= 3 ? sx : 0);
      const cz = bz + (i >= 2 ? sz : 0);
      b.set(cx, 3 + i, cz, i === 0 ? 'obsidian' : 'amethyst_block');
      if (i === 2) {
        b.set(bx + sx, 4, bz, 'amethyst_block');
        b.set(bx, 4, bz + sz, 'sea_lantern');
      }
    }
  }

  // Broken Gothic dark-stone obelisk pillars & dark-forest trees on perimeter
  for (const [px, pz, h] of [
    [-6, 10, 6],
    [6, 10, 5],
    [-6, -10, 5],
    [6, -10, 7],
  ]) {
    for (let dy = 0; dy < h; dy++) {
      b.set(px, 2 + dy, pz, dy === 0 ? 'deepslate_bricks' : dy % 3 === 0 ? 'gold_block' : 'basalt_pillar', {
        axis: 'y',
      });
    }
    b.set(px, 2 + h, pz, 'soul_lantern', { half: 'bottom' });
  }

  b.tree(-14, 0, 12, 5, 'spruce_leaves', 'spruce');
  b.tree(14, 0, -12, 5, 'spruce_leaves', 'spruce');
  for (const [fx, fz] of [
    [-12, 4],
    [12, -4],
    [-4, 13],
    [4, -13],
  ]) {
    b.bush(fx, 2, fz, 'azalea_leaves');
    b.setIfEmpty(fx + 1, 2, fz, 'flower_blue');
  }

  // --- PHASE 6: Spawn Altar Furnishings, Relic Caches & Heraldic Banners ---
  b.phase(6);
  // Gold carpet ceremonial runner leading straight to the split-blade portal on South & North
  for (let z = 3; z <= 8; z++) {
    b.setIfEmpty(0, z <= 5 ? 5 : 4, z, 'carpet_gold');
    b.setIfEmpty(0, z <= 5 ? 5 : 4, -z, 'carpet_gold');
  }
  // Enchanting pedestal & arcane tomes on the South shrine landing
  b.set(0, 4, 8, 'enchanting_table');
  b.set(-3, 4, 7, 'bookshelf');
  b.set(3, 4, 7, 'bookshelf');
  // Starter gear chest caches & anvil station on the North landing
  b.set(-2, 4, -7, 'chest', { facing: 'north' });
  b.set(2, 4, -7, 'chest', { facing: 'north' });
  b.set(-3, 4, -7, 'anvil');
  b.set(3, 4, -7, 'cauldron');
  // Banners on obelisk columns & ritual braziers
  b.set(-6, 5, 11, 'banner_gold', { facing: 'south' });
  b.set(6, 5, 11, 'banner_gold', { facing: 'south' });
  b.set(-6, 5, -11, 'banner_red', { facing: 'north' });
  b.set(6, 5, -11, 'banner_red', { facing: 'north' });
  b.set(-4, 5, 4, 'campfire');
  b.set(4, 5, 4, 'campfire');
  b.set(-4, 5, -4, 'soul_lantern');
  b.set(4, 5, -4, 'soul_lantern');

  return b;
}

// ============================================================================
// 2. BRICTORA GIANT SPOTTED PORTALSHROOM (bric3_portalshroom)
// Whimsical giant red-and-white toadstool on a mossy mound whose hollow pale
// birch stem frames a tall glowing purple portal core, flanked by mini
// mushrooms and a secret upper-cap room!
// ============================================================================
function buildPortalshroom(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'mossy_cobblestone',
    foundationStair: 'cobble_stairs',
    foundationSlab: 'cobble_slab',
    wall: 'mushroom_stem',
    wallAlt: 'birch_planks',
    trim: 'birch_stairs',
    pillar: 'birch_log',
    roof: 'mushroom_red',
    roofStair: 'crimson_stairs',
    roofSlab: 'quartz_slab',
    roofTrim: 'white_concrete',
    floor: 'birch_planks',
    accent: 'amethyst_block',
    glass: 'amber_glass',
    fence: 'birch_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_red',
    ground: 'moss_block',
  });

  // --- PHASE 1: Lush Mossy Woodland Mound & Winding Fairy Steps ---
  b.phase(1);
  for (let dx = -15; dx <= 15; dx++) {
    for (let dz = -15; dz <= 15; dz++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= 15.2) {
        b.set(dx, 0, dz, rng.chance(0.65) ? 'moss_block' : 'grass_block');
      }
      if (dist <= 12.2) {
        b.set(dx, 1, dz, dist > 10.2 ? (rng.chance(0.4) ? 'mossy_cobblestone' : 'moss_block') : 'dirt');
      }
      if (dist <= 9.6) {
        b.set(dx, 2, dz, dist > 7.6 ? 'moss_block' : 'dirt');
      }
      if (dist <= 7.4) {
        b.set(dx, 3, dz, rng.chance(0.3) ? 'mossy_cobblestone' : 'moss_block');
      }
    }
  }
  // Curved mossy stepping-stone path climbing South face (z = 14 -> 7)
  for (let x = -1; x <= 1; x++) {
    b.set(x, 1, 13, 'cobble_stairs', { facing: 'north' });
    b.set(x, 2, 10, 'cobble_stairs', { facing: 'north' });
    b.set(x, 3, 8, 'stone_brick_stairs', { facing: 'north' });
  }
  for (let x = -1; x <= 1; x++) {
    b.set(x, 1, -13, 'cobble_stairs', { facing: 'south' });
    b.set(x, 2, -10, 'cobble_stairs', { facing: 'south' });
    b.set(x, 3, -8, 'stone_brick_stairs', { facing: 'south' });
  }

  // --- PHASE 2: Hollow Stem Sanctuary Floor, Ladder Shaft & Secret Upper-Cap Deck ---
  b.phase(2);
  // Lower stem sanctuary floor (y = 3)
  b.circleFloor(0, 3, 0, 5.2, 'birch_planks', { role: 'floor' });
  for (let x = -2; x <= 2; x++) {
    b.set(x, 3, 0, 'obsidian');
  }

  // Secret Upper-Cap Alchemist Attic Floor inside the giant dome (y = 18, radius 7.5)
  for (let dx = -8; dx <= 8; dx++) {
    for (let dz = -8; dz <= 8; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d <= 7.4) {
        // Leave 1x1 hatch opening at (0, -3) for the interior ladder shaft!
        if (dx === 0 && dz === -3) continue;
        b.set(dx, 18, dz, (dx + dz) % 2 === 0 ? 'birch_planks' : 'oak_planks', { role: 'floor' });
      }
    }
  }
  // Central support spine & climbable ladder shaft inside North inner wall (x=0, z=-4/-3)
  for (let y = 4; y <= 18; y++) {
    b.set(0, y, -4, 'stripped_oak_log', { axis: 'y' });
    b.set(0, y, -3, 'ladder', { facing: 'south', tip: 'Secret ladder up into the hollow toadstool cap room' });
  }

  // --- PHASE 3: Sculpted Pale Birch/Mushroom Stem & Tall Glowing Purple Portal Core ---
  b.phase(3);
  // Organic swelling & gently leaning stem (y = 4..17)
  for (let y = 4; y <= 17; y++) {
    const t = (y - 4) / 13;
    // Bulges at base (5.2), narrows mid-stalk (3.8), flares into collar ring (5.0)
    const rOuter = 5.2 - Math.sin(t * Math.PI) * 1.45 + (y >= 15 ? 0.6 : 0);
    const rInner = Math.max(2.3, rOuter - 1.25);
    const shiftX = Math.round(Math.sin(t * Math.PI) * 0.8);

    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const d = Math.sqrt((dx - shiftX) * (dx - shiftX) + dz * dz);
        if (d <= rOuter && d >= rInner) {
          // Carve tall arched front (+Z) and back (-Z) portal viewing archways (y = 4..13, |x| <= 2)
          const inSouthArch = dz > 0 && y <= 13 && Math.abs(dx) <= (y <= 11 ? 2 : 1);
          const inNorthArch = dz < 0 && y <= 11 && Math.abs(dx) <= 1 && dx !== 0; // preserve ladder spine at x=0,z=-4
          if (inSouthArch || inNorthArch) continue;

          const stemMat =
            (dx + y) % 4 === 0
              ? 'birch_planks'
              : (dz + y) % 5 === 0
              ? 'diorite'
              : 'mushroom_stem';
          b.set(dx, y, dz, stemMat, { role: 'wall', exteriorWall: true });
        }
      }
    }
  }
  // Ruffled mushroom stem skirt ring (annulus) at y = 14
  for (let dx = -6; dx <= 6; dx++) {
    for (let dz = -6; dz <= 6; dz++) {
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d >= 4.4 && d <= 5.7) {
        b.set(dx, 14, dz, 'birch_slab', { half: 'top', tip: 'Delicate mushroom stem skirt ring' });
      }
    }
  }

  // Tall Glowing Purple Portal Core inside the hollow stem (x = -3..3, y = 4..14, z = 0)
  for (let y = 4; y <= 14; y++) {
    for (let x = -3; x <= 3; x++) {
      const ax = Math.abs(x);
      const isFrame = ax === 3 || y === 4 || y === 14 || (y === 13 && ax === 2);
      if (isFrame) {
        b.set(x, y, 0, 'obsidian');
      } else {
        const coreMat =
          ax === 0 && (y === 7 || y === 10)
            ? 'sea_lantern'
            : (x + y) % 2 === 0
            ? 'amethyst_block'
            : 'obsidian';
        b.set(x, y, 0, coreMat, { tip: 'Glowing amethyst/obsidian portal membrane' });
        b.setIfEmpty(x, y, 1, 'tinted_glass');
      }
    }
  }
  // Birch arch trim framing the front stem opening
  for (let y = 4; y <= 12; y++) {
    b.set(-3, y, 4, 'birch_log', { axis: 'y' });
    b.set(3, y, 4, 'birch_log', { axis: 'y' });
  }
  b.set(-2, 13, 4, 'birch_stairs', { facing: 'east', half: 'top' });
  b.set(2, 13, 4, 'birch_stairs', { facing: 'west', half: 'top' });
  b.set(0, 14, 4, 'sea_lantern');

  // --- PHASE 4: Giant Red-and-White Spotted Toadstool Dome & Cream Under-Gills ---
  b.phase(4);
  // Radial cream mushroom gills underneath the overhanging cap (y = 17..18, r = 4.5..11.5)
  for (let deg = 0; deg < 360; deg += 22.5) {
    const rad = (deg * Math.PI) / 180;
    for (let r = 5; r <= 11; r++) {
      const gx = Math.round(Math.cos(rad) * r);
      const gz = Math.round(Math.sin(rad) * r);
      b.setIfEmpty(gx, 17, gz, r >= 10 ? 'birch_slab' : 'mushroom_stem', { half: 'top' });
    }
  }

  // Pre-defined raised white wart centers on the cap so spots look bold, plump, and authentic
  const spotCenters: [number, number, number][] = [
    [0, 29, 0],
    [-6, 24, 6],
    [6, 24, 5],
    [-7, 23, -5],
    [7, 23, -6],
    [0, 26, 7],
    [0, 25, -8],
    [-9, 21, 1],
    [9, 21, 1],
    [-4, 20, 10],
    [5, 20, 9],
    [-5, 20, -10],
    [5, 20, -9],
  ];

  const isNearSpot = (x: number, y: number, z: number): boolean => {
    for (const [sx, sy, sz] of spotCenters) {
      const dSq = (x - sx) * (x - sx) + (y - sy) * (y - sy) + (z - sz) * (z - sz);
      if (dSq <= 4.6) return true;
    }
    return false;
  };

  // Sculpted Hollow Bell-Dome Toadstool Cap (y = 17..29)
  // Secret upper room lives cleanly inside y = 19..26!
  const capRadii: Record<number, number> = {
    17: 12.2, // Drooping outer brim skirt
    18: 12.6,
    19: 12.4,
    20: 11.9,
    21: 11.2,
    22: 10.4,
    23: 9.5,
    24: 8.5,
    25: 7.3,
    26: 6.0,
    27: 4.5,
    28: 2.8,
    29: 1.4,
  };

  for (let y = 17; y <= 29; y++) {
    const rOut = capRadii[y];
    const rIn = y === 17 ? 11.1 : y >= 28 ? 0 : Math.max(0, rOut - 1.35);

    for (let dx = -13; dx <= 13; dx++) {
      for (let dz = -13; dz <= 13; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= rOut && d >= rIn) {
          // Dormer round fairy windows for the secret upper-cap room at y = 20..21 (South, East, West)
          const isCapWindow =
            (y === 20 || y === 21) &&
            ((Math.abs(dx) <= 1 && dz > 8) || (Math.abs(dz) <= 1 && Math.abs(dx) > 8));
          if (isCapWindow) {
            b.set(dx, y, dz, 'amber_glass', { role: 'glass' });
            continue;
          }

          const spot = isNearSpot(dx, y, dz);
          const capMat = spot
            ? (dx + dz + y) % 3 === 0
              ? 'diorite'
              : 'quartz_block'
            : y <= 18 && (dx + dz) % 4 === 0
            ? 'red_terracotta'
            : 'mushroom_red';
          b.set(dx, y, dz, capMat);

          // Puffy 3D raised white wart cap protrusion on outer surface
          if (spot && d >= rOut - 0.55 && y >= 19) {
            const nx = dx === 0 ? 0 : dx > 0 ? 1 : -1;
            const nz = dz === 0 ? 0 : dz > 0 ? 1 : -1;
            if (y >= 26) {
              b.setIfEmpty(dx, y + 1, dz, 'quartz_slab', { half: 'bottom' });
            } else {
              b.setIfEmpty(dx + nx, y, dz + nz, 'white_concrete');
            }
          }
        }
      }
    }
  }

  // --- PHASE 5: Flanking Mini Mushrooms, Hanging Spore Lanterns & Woodland Flora ---
  b.phase(5);
  // Helper for 3 charming companion mini-mushrooms around the mossy mound
  const miniShrooms: { x: number; y: number; z: number; h: number; r: number; mat: string }[] = [
    { x: -9, y: 2, z: 6, h: 5, r: 2.4, mat: 'mushroom_red' },
    { x: 9, y: 2, z: 5, h: 4, r: 2.1, mat: 'mushroom_brown' },
    { x: 8, y: 2, z: -8, h: 6, r: 2.6, mat: 'mushroom_red' },
  ];
  for (const m of miniShrooms) {
    for (let i = 0; i < m.h; i++) {
      b.set(m.x, m.y + i, m.z, 'mushroom_stem');
    }
    const cy = m.y + m.h;
    b.circleFloor(m.x, cy, m.z, m.r, m.mat);
    b.circleFloor(m.x, cy + 1, m.z, Math.max(1.1, m.r - 0.9), m.mat);
    b.set(m.x, cy + 1, m.z, m.mat === 'mushroom_red' ? 'white_concrete' : m.mat);
    b.set(m.x, cy - 1, m.z + 1, 'lantern', { half: 'top' });
  }

  // Hanging spore-chain lanterns dangling beneath the giant toadstool brim
  for (const [lx, lz, drop] of [
    [-9, 7, 3],
    [9, 7, 2],
    [-10, -4, 3],
    [10, -4, 2],
    [0, 11, 2],
    [0, -11, 2],
  ]) {
    for (let i = 1; i <= drop; i++) {
      b.set(lx, 17 - i, lz, 'chain');
    }
    b.set(lx, 17 - drop - 1, lz, (lx + lz) % 2 === 0 ? 'lantern' : 'glowstone', { half: 'top' });
  }

  // Fairy ring flowers & azalea bushes
  for (let deg = 0; deg < 360; deg += 30) {
    const rad = (deg * Math.PI) / 180;
    const fx = Math.round(Math.cos(rad) * 13);
    const fz = Math.round(Math.sin(rad) * 13);
    if (Math.abs(fx) <= 2) continue;
    const yG = 1;
    if (deg % 60 === 0) {
      b.bush(fx, yG, fz, 'azalea_leaves');
    } else {
      b.setIfEmpty(fx, yG, fz, deg % 90 === 0 ? 'flower_red' : 'flower_gold');
    }
  }

  // --- PHASE 6: Secret Upper-Cap Alchemist Room & Lower Portal Alcove Decor ---
  b.phase(6);
  // Secret upper-cap room at y = 19 (above y = 18 floor)
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -1; dz <= 3; dz++) {
      b.setIfEmpty(dx, 19, dz, (dx + dz) % 2 === 0 ? 'carpet_red' : 'carpet_cream');
    }
  }
  b.set(-4, 19, -2, 'bed_red', { facing: 'north' });
  b.set(-3, 19, -2, 'barrel');
  b.set(4, 19, -2, 'enchanting_table');
  b.set(5, 19, -3, 'bookshelf');
  b.set(5, 19, -1, 'bookshelf');
  b.set(5, 20, -2, 'bookshelf');
  b.set(-4, 19, 3, 'cauldron');
  b.set(-5, 19, 2, 'crafting_table');
  b.set(4, 19, 3, 'chest', { facing: 'west' });
  b.set(3, 19, 4, 'chest', { facing: 'north' });
  b.set(0, 19, 1, 'table');
  b.set(0, 19, 2, 'chair', { facing: 'north' });
  // Glowing shroomlight & chain chandelier hanging from upper dome peak (y = 26 -> 23)
  b.set(0, 26, 0, 'chain');
  b.set(0, 25, 0, 'chain');
  b.set(0, 24, 0, 'glowstone');
  b.set(0, 23, 0, 'lantern', { half: 'top' });

  // Lower stem portal vestibule barrels & lanterns
  b.set(-3, 4, 2, 'barrel');
  b.set(3, 4, 2, 'chest', { facing: 'west' });
  b.set(-2, 4, -2, 'soul_lantern');
  b.set(2, 4, -2, 'soul_lantern');

  return b;
}

// ============================================================================
// 3. BRICTORA SKELETAL DRAGON SKULL PORTAL (bric3_dragon_skull_statue)
// Sculpted ivory diorite/quartz & sandstone dragon cranium with swept-back
// horns, hollow eye sockets, open fanged jaws, mossy vines, and a hidden
// portal altar inside the stepped plinth!
// ============================================================================
function buildDragonSkullStatue(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'stone_bricks',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'bone_block',
    wallAlt: 'diorite',
    trim: 'cut_sandstone',
    pillar: 'quartz_pillar',
    roof: 'quartz_block',
    roofStair: 'quartz_stairs',
    roofSlab: 'quartz_slab',
    roofTrim: 'sandstone',
    floor: 'deepslate_tiles',
    accent: 'amethyst_block',
    glass: 'tinted_glass',
    fence: 'stone_wall',
    path: 'cobbled_deepslate',
    foliage: 'moss_block',
    light: 'soul_lantern',
    carpet: 'carpet_red',
    ground: 'stone',
  });

  // --- PHASE 1: Mountain Crag & Stepped Ruined Stone Plinth (Hollow Crypt Inside) ---
  b.phase(1);
  // Craggy mountain base pad (y = 0..1)
  for (let x = -16; x <= 16; x++) {
    for (let z = -17; z <= 17; z++) {
      if (Math.abs(x) + Math.abs(z) <= 28) {
        b.set(x, 0, z, rng.chance(0.4) ? 'andesite' : rng.chance(0.3) ? 'cobbled_deepslate' : 'stone');
        if (Math.abs(x) <= 14 && Math.abs(z) <= 15) {
          b.set(x, 1, z, rng.chance(0.3) ? 'mossy_cobblestone' : 'cobbled_deepslate');
        }
      }
    }
  }

  // Stepped Monumental Plinth outer shell (y = 2..8, x = -11..11, z = -12..10)
  for (let y = 2; y <= 8; y++) {
    const inset = y >= 7 ? 2 : y >= 5 ? 1 : 0;
    const xLim = 11 - inset;
    const zMin = -12 + inset;
    const zMax = 10 - inset;
    for (let x = -xLim; x <= xLim; x++) {
      for (let z = zMin; z <= zMax; z++) {
        const isShell =
          Math.abs(x) >= xLim - 1 || z <= zMin + 1 || z >= zMax - 1 || y === 8;
        if (!isShell) continue;
        // Leave side crypt doorways open on East & West flanks (z = -3..-1, y = 2..5)
        if (Math.abs(x) >= xLim - 1 && z >= -3 && z <= -1 && y >= 2 && y <= 5) continue;

        const mat = rng.chance(0.25)
          ? 'mossy_cobblestone'
          : rng.chance(0.25)
          ? 'cracked_stone_bricks'
          : y <= 4
          ? 'deepslate_bricks'
          : 'stone_bricks';
        b.set(x, y, z, mat, { role: 'foundation' });
      }
    }
  }

  // Grand Frontal Staircase ascending South face of plinth up to the Dragon's Jaws (z = 16 -> 9, y = 2..8)
  for (let step = 0; step < 7; step++) {
    const y = 2 + step;
    const z = 15 - step;
    for (let x = -4; x <= 4; x++) {
      if (Math.abs(x) === 4) {
        b.set(x, y, z, 'stone_bricks');
        b.set(x, y + 1, z, 'stone_brick_slab', { half: 'bottom' });
      } else {
        b.set(x, y, z, 'stone_brick_stairs', { facing: 'north' });
        for (let fy = 2; fy < y; fy++) {
          b.set(x, fy, z, 'deepslate_bricks');
        }
      }
    }
  }

  // --- PHASE 2: Hidden Plinth Crypt Floor & Upper Dragon-Maw Altar Platform ---
  b.phase(2);
  // Crypt sanctuary floor inside the hollow plinth (x = -8..8, z = -9..7, y = 1)
  for (let x = -8; x <= 8; x++) {
    for (let z = -9; z <= 7; z++) {
      b.set(x, 1, z, (x + z) % 2 === 0 ? 'deepslate_tiles' : 'blackstone_bricks', { role: 'floor' });
    }
  }
  // Crypt side entry steps (East & West at z = -3..-1)
  for (let z = -3; z <= -1; z++) {
    b.set(-12, 2, z, 'deepslate_stairs', { facing: 'east' });
    b.set(12, 2, z, 'deepslate_stairs', { facing: 'west' });
  }
  // Upper plinth summit platform beneath the dragon skull (y = 8)
  for (let x = -8; x <= 8; x++) {
    for (let z = -9; z <= 8; z++) {
      b.set(x, 8, z, (x + z) % 3 === 0 ? 'cobbled_deepslate' : 'deepslate_tiles', { role: 'floor' });
    }
  }

  // --- PHASE 3: Hidden Plinth Portal Altar, Throat Portal & Fanged Lower Mandible ---
  b.phase(3);
  // 1) Hidden Subterranean Plinth Portal Altar inside the crypt (x = -3..3, y = 2..7, z = -8)
  for (let y = 2; y <= 7; y++) {
    for (let x = -3; x <= 3; x++) {
      const isFrame = Math.abs(x) === 3 || y === 2 || y === 7;
      b.set(
        x,
        y,
        -8,
        isFrame ? 'obsidian' : (x + y) % 2 === 0 ? 'amethyst_block' : 'obsidian',
        { tip: 'Hidden dragon-crypt Nether portal altar' },
      );
    }
  }
  // Vault ribs inside the crypt supporting the skull above
  for (const rx of [-7, -4, 4, 7]) {
    for (let y = 2; y <= 7; y++) {
      b.set(rx, y, -5, 'basalt_pillar', { axis: 'y' });
      b.set(rx, y, 3, 'basalt_pillar', { axis: 'y' });
    }
  }

  // 2) Upper Dragon-Throat Portal Shimmer inside the back of the roaring cranium (x = -3..3, y = 9..16, z = -4)
  for (let y = 9; y <= 16; y++) {
    for (let x = -3; x <= 3; x++) {
      const ax = Math.abs(x);
      if (ax === 3 || y === 9 || y === 16) {
        b.set(x, y, -4, 'obsidian');
      } else {
        b.set(x, y, -4, ax === 0 && y === 12 ? 'sea_lantern' : (x + y) % 2 === 0 ? 'amethyst_block' : 'obsidian');
      }
    }
  }

  // 3) Sculpted Dragon Lower Jawbone (Mandible) resting on plinth deck (y = 9..11, z = -3..12)
  for (let z = -3; z <= 12; z++) {
    const t = (z + 3) / 15; // 0 at jaw hinge -> 1 at pointed chin tip
    const jawHalfW = Math.max(1, Math.round(6 * (1 - t * 0.78)));
    for (let x = -jawHalfW; x <= jawHalfW; x++) {
      const ax = Math.abs(x);
      const isJawBone = ax >= jawHalfW - 1 || z >= 10;
      if (isJawBone) {
        const boneMat = z % 3 === 0 ? 'diorite' : 'bone_block';
        b.set(x, 9, z, boneMat);
        b.set(x, 10, z, z >= 11 ? 'quartz_stairs' : boneMat, { facing: 'north' });
        if (z <= 3 && ax === jawHalfW) {
          // Rising coronoid jaw hinge connecting up toward skull
          b.set(x, 11, z, 'sandstone');
          b.set(x, 12, z, 'bone_block');
        }
      }
    }
    // Upward-jutting lower ivory fangs along mandible rim
    if (z >= 1 && z <= 11 && z % 2 === 1) {
      const fangX = Math.max(1, Math.round(6 * (1 - t * 0.78)));
      const fangH = z === 9 || z === 5 ? 3 : 2;
      for (const side of [-1, 1] as const) {
        for (let fy = 1; fy <= fangH; fy++) {
          b.set(
            side * fangX,
            10 + fy,
            z,
            fy === fangH ? 'quartz_stairs' : 'quartz_pillar',
            fy === fangH ? { facing: 'south' } : { axis: 'y' },
          );
        }
      }
    }
  }

  // --- PHASE 4: Sculpted Ivory Dragon Cranium, Open Upper Snout, Hollow Eyes & Swept-Back Horns ---
  b.phase(4);
  // A) Roaring Angled Upper Snout & Maxilla (z = 2..13, pitching upward y = 15 -> 20)
  for (let z = 2; z <= 13; z++) {
    const t = (z - 2) / 11; // 0 at brow -> 1 at snout tip
    const snoutW = Math.max(2, Math.round(5.5 * (1 - t * 0.58)));
    const yJawLine = 15 + Math.round(t * 2.2);
    const yBridge = 21 - Math.round(t * 1.5);

    for (let x = -snoutW; x <= snoutW; x++) {
      const ax = Math.abs(x);
      for (let y = yJawLine; y <= yBridge; y++) {
        // Hollow nasal/palate cavity inside snout
        const isOuter = ax >= snoutW - 1 || y >= yBridge - 1 || (z >= 12 && y === yJawLine);
        if (!isOuter) continue;
        // Flared dark nostril cavities near snout tip (z = 10..11, ax = 1..2, y = yBridge - 1)
        if ((z === 10 || z === 11) && ax >= 1 && ax <= 2 && y === yBridge - 1) continue;

        const mat =
          ax === 0 && y === yBridge
            ? 'cut_sandstone' // serrated nasal spine crest
            : (x + y + z) % 4 === 0
            ? 'diorite'
            : (y + z) % 5 === 0
            ? 'sandstone'
            : 'bone_block';
        b.set(x, y, z, mat);
      }
    }
    // Nasal spine spikes along top bridge of snout
    if (z % 2 === 0 && z <= 12) {
      b.set(0, yBridge + 1, z, 'sandstone_stairs', { facing: 'south' });
    }
    // Fearsome downward-hanging upper fangs!
    if (z >= 3 && z <= 12 && z % 2 === 0) {
      const fangH = z === 10 || z === 6 ? 3 : 2;
      for (const side of [-1, 1] as const) {
        for (let fy = 1; fy <= fangH; fy++) {
          b.set(
            side * snoutW,
            yJawLine - fy,
            z,
            fy === fangH ? 'quartz_stairs' : 'quartz_pillar',
            fy === fangH ? { facing: 'north', half: 'top' } : { axis: 'y' },
          );
        }
      }
    }
  }

  // B) Massive Sculpted Cranium Vault, Cheek Arches & Hollow Eye Sockets (z = -8..3, y = 13..25)
  for (let z = -8; z <= 3; z++) {
    for (let y = 13; y <= 25; y++) {
      for (let x = -8; x <= 8; x++) {
        const ax = Math.abs(x);
        // Ellipsoidal skull cranium envelope
        const nx = x / 8.2;
        const ny = (y - 18.5) / 6.6;
        const nz = (z + 2.5) / 6.5;
        const d = nx * nx + ny * ny + nz * nz;
        if (d > 1.05 || d < 0.52) continue;

        // Carve open throat walk-through below y=17 in center
        if (ax <= 3 && y <= 17 && z >= -4) continue;

        // Carve deep dramatic Hollow Eye Sockets on both sides (ax = 5..8, y = 17..20, z = -2..2)
        const inEyeSocket = ax >= 5 && y >= 17 && y <= 20 && z >= -2 && z <= 2;
        if (inEyeSocket) {
          if (ax === 5 && y === 18 && z === 0) {
            // Eerie recessed soul-fire gleam deep inside each hollow eye socket!
            b.set(x, y, z, 'soul_lantern');
          } else if (ax === 5) {
            b.set(x, y, z, 'obsidian');
          }
          continue;
        }

        const skullMat =
          y >= 23 && ax <= 1
            ? 'cut_sandstone' // sagittal skull crest
            : y <= 15
            ? 'sandstone'
            : (ax + y + z) % 3 === 0
            ? 'quartz_block'
            : (y + z) % 2 === 0
            ? 'bone_block'
            : 'diorite';
        b.set(x, y, z, skullMat);
      }
    }
  }
  // Pronounced armored brow ridges & cheekbone spikes framing the eye sockets
  for (const side of [-1, 1] as const) {
    for (let z = -2; z <= 2; z++) {
      b.set(side * 7, 21, z, 'cut_sandstone');
      b.set(side * 8, 16, z, 'bone_block');
    }
    // Cheekbone jugal horn spurs jutting sideways at z = -4..-6
    b.set(side * 9, 16, -4, 'cut_sandstone');
    b.set(side * 10, 16, -5, 'sandstone_stairs', { facing: side > 0 ? 'west' : 'east' });
  }
  // Occipital neck vertebrae trailing behind skull onto plinth (z = -8..-11, y = 9..14)
  for (let i = 0; i < 4; i++) {
    const vz = -8 - i;
    const vy = 13 - i;
    b.fill(-2, vy - 1, vz, 2, vy, vz, i % 2 === 0 ? 'bone_block' : 'diorite');
    b.set(0, vy + 1, vz, 'quartz_stairs', { facing: 'south' });
  }

  // C) Twin Colossal Swept-Back Ridged Dragon Horns (y = 22..35, sweeping back to z = -16, x = ±13!)
  for (const side of [-1, 1] as const) {
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const hx = Math.round(side * (4.5 + Math.pow(t, 0.85) * 8.5));
      const hy = Math.round(22 + t * 12 + Math.sin(t * Math.PI) * 1.6);
      const hz = Math.round(-3 - t * 13);
      const r = Math.max(0.5, 2.3 * (1 - t * 0.78));
      const radCeil = Math.ceil(r);

      for (let dx = -radCeil; dx <= radCeil; dx++) {
        for (let dy = -radCeil; dy <= radCeil; dy++) {
          for (let dz = -radCeil; dz <= radCeil; dz++) {
            if (dx * dx + dy * dy + dz * dz <= r * r + 0.25) {
              const hornMat =
                s === steps
                  ? 'bone_block'
                  : s % 3 === 0
                  ? 'deepslate_bricks' // dark keratin horn growth rings!
                  : s % 2 === 0
                  ? 'cut_sandstone'
                  : 'mud_bricks';
              b.set(hx + dx, hy + dy, hz + dz, hornMat);
            }
          }
        }
      }
    }
  }

  // --- PHASE 5: Hanging Mossy Vines, Ruined Forecourt Columns & Alpine Pines ---
  b.phase(5);
  // Mossy vines draping asymmetrically over the left cranium brow, horn base & plinth cliffs
  const vineDrops: [number, number, number, number][] = [
    [-6, 22, 1, 5],
    [-8, 17, -2, 6],
    [7, 21, -3, 4],
    [-10, 8, 6, 5],
    [10, 8, 4, 4],
    [-9, 8, -9, 5],
  ];
  for (const [vx, vy, vz, len] of vineDrops) {
    b.set(vx, vy, vz, 'moss_block');
    for (let i = 1; i <= len; i++) {
      b.setIfEmpty(vx, vy - i, vz, i % 2 === 0 ? 'azalea_leaves' : 'oak_leaves');
    }
  }

  // Ruined sentinel pillars & chain soul-braziers flanking the grand stair foot
  for (const side of [-1, 1] as const) {
    const px = side * 7;
    for (let y = 2; y <= 7; y++) {
      b.set(px, y, 14, y % 3 === 0 ? 'mossy_cobblestone' : 'stone_bricks');
    }
    b.set(px, 8, 14, 'campfire');
    b.set(side * 5, 9, 8, 'stone_wall');
    b.set(side * 5, 10, 8, 'soul_lantern');
  }

  b.tree(-14, 1, -13, 6, 'spruce_leaves', 'spruce');
  b.tree(14, 1, -12, 5, 'spruce_leaves', 'spruce');

  // --- PHASE 6: Hidden Crypt Portal Sanctum & Dragon Hoard Relics ---
  b.phase(6);
  // Crimson ritual carpet runner inside the hidden plinth crypt leading to the portal at z = -8
  for (let z = -6; z <= 5; z++) {
    b.set(0, 2, z, 'carpet_red');
  }
  b.set(0, 2, -4, 'enchanting_table');
  b.set(-3, 2, -5, 'bookshelf');
  b.set(3, 2, -5, 'bookshelf');
  // Dragon gold & treasure chest hoard along crypt walls
  b.set(-6, 2, -6, 'gold_block');
  b.set(-5, 2, -6, 'chest', { facing: 'south' });
  b.set(6, 2, -6, 'gold_block');
  b.set(5, 2, -6, 'chest', { facing: 'south' });
  b.set(-6, 2, 1, 'anvil');
  b.set(-6, 2, 2, 'blast_furnace', { facing: 'east' });
  b.set(6, 2, 1, 'barrel');
  b.set(6, 2, 2, 'crafting_table');
  b.set(-2, 6, -7, 'banner_red', { facing: 'south' });
  b.set(2, 6, -7, 'banner_gold', { facing: 'south' });
  // Suspended crypt chandelier
  b.set(0, 7, 0, 'chain');
  b.set(0, 6, 0, 'soul_lantern', { half: 'top' });

  return b;
}

// ============================================================================
// 4. BRICTORA ASTRAL STAR-LANTERN MAGE SPIRE (bric3_astral_wizard_tower)
// Asymmetric stone-and-mossy-timber alchemist base workshop rising into a
// slender crooked spire with curved copper/amethyst witch roofs and a glowing
// open star-lantern belfry!
// ============================================================================
function buildAstralWizardTower(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'stone_bricks',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'white_terracotta',
    wallAlt: 'diorite',
    trim: 'spruce_planks',
    pillar: 'dark_oak_log',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'amethyst_block',
    roofTrimStair: 'warped_stairs',
    roofTrimSlab: 'copper_slab',
    floor: 'spruce_planks',
    accent: 'mossy_cobblestone',
    glass: 'amber_glass',
    fence: 'dark_oak_fence',
    path: 'cobblestone',
    foliage: 'azalea_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_blue',
    bed: 'bed_emerald',
    ground: 'grass_block',
  });

  // --- PHASE 1: Mossy Woodland Stone Plinth & Stepped Porch Approach ---
  b.phase(1);
  for (let x = -14; x <= 13; x++) {
    for (let z = -12; z <= 13; z++) {
      if (x * x + z * z <= 190) {
        b.set(x, 0, z, rng.chance(0.45) ? 'moss_block' : 'grass_block');
      }
    }
  }
  // Asymmetric L-plus-octagon mossy stone workshop foundation (y = 1..3)
  for (let y = 1; y <= 3; y++) {
    for (let x = -9; x <= 6; x++) {
      for (let z = -6; z <= 6; z++) {
        const mat = rng.chance(0.35)
          ? 'mossy_cobblestone'
          : rng.chance(0.25)
          ? 'cobbled_deepslate'
          : 'stone_bricks';
        b.set(x, y, z, mat, { role: 'foundation' });
      }
    }
    // Round apothecary side bay foundation on West (cx = -9, cz = 0, r = 3.5)
    b.cylinder(-9, y, 0, 3.5, 1, y === 1 ? 'mossy_cobblestone' : 'stone_bricks');
  }
  // Curved front porch stairs (x = -3..0, z = 7..9)
  for (let x = -3; x <= 0; x++) {
    b.set(x, 1, 9, 'cobble_stairs', { facing: 'north' });
    b.set(x, 2, 8, 'stone_brick_stairs', { facing: 'north' });
    b.set(x, 3, 7, 'stone_brick_stairs', { facing: 'north' });
  }

  // --- PHASE 2: Workshop Floor, Crooked Tower Landings & Observatory Balcony ---
  b.phase(2);
  b.fill(-8, 3, -5, 5, 3, 5, 'spruce_planks', { role: 'floor' });
  b.circleFloor(-9, 3, 0, 2.6, 'dark_oak_planks', { role: 'floor' });
  // Second-story Alchemist Loft (y = 8)
  b.fill(-7, 8, -5, 5, 8, 5, 'spruce_planks', { role: 'floor' });
  // Tower shaft landings stepping slightly East-North as the crooked spire leans!
  b.circleFloor(2, 13, -1, 3.2, 'spruce_planks', { role: 'floor' });
  b.circleFloor(3, 19, -1, 3.6, 'dark_oak_planks', { role: 'floor' });
  // Cantilevered East Observatory Balcony off y=19 study (x = 6..9, z = -3..1)
  b.fill(6, 19, -3, 9, 19, 1, 'dark_oak_slab', { half: 'top', role: 'floor' });
  // High Open Star-Lantern Belfry Platform at y = 25 (cx = 3, cz = -2)
  b.circleFloor(3, 25, -2, 3.6, 'quartz_block', { role: 'floor' });

  // Climbable internal ladder spine connecting all tower floors smoothly
  for (let y = 4; y <= 25; y++) {
    const lx = y < 13 ? 1 : 2;
    const lz = -3;
    b.del(lx, y, lz);
    b.set(lx, y, lz - 1, 'dark_oak_log', { axis: 'y' });
    b.set(lx, y, lz, 'ladder', { facing: 'south' });
  }

  // --- PHASE 3: Mossy Timber Alchemist Workshop, Crooked Spire Shaft & Open Star Belfry ---
  b.phase(3);
  // 1) Ground & Upper Alchemist Cottage Base (x = -8..5, z = -5..5, y = 4..8)
  b.texturedWallBox(
    -8,
    4,
    -5,
    5,
    8,
    5,
    'white_terracotta',
    ['diorite', 'quartz_block'],
    'dark_oak_log',
    rng,
    { gradientBase: ['mossy_cobblestone', 'stone_bricks'] },
  );
  // Clear interior of base workshop
  b.clear(-7, 4, -4, 4, 7, 4);
  // West Apothecary Bay Turret (cx = -9, cz = 0, y = 4..9)
  b.cylinder(-9, 4, 0, 3.5, 6, 'white_terracotta', true);
  b.clear(-11, 4, -2, -7, 8, 2);
  for (const [px, pz] of [
    [-12, -2],
    [-12, 2],
    [-9, -3],
    [-9, 3],
  ]) {
    for (let y = 4; y <= 9; y++) b.set(px, y, pz, 'dark_oak_log', { axis: 'y' });
  }
  b.set(-12, 6, 0, 'cyan_glass');
  b.set(-12, 7, 0, 'amber_glass');
  // Arched cottage doorway & mullioned windows
  b.doorway(-2, 4, 5, 'south', true, false);
  b.recessedWindow(-6, 5, 5, 2, 2, 'x', 'south', { glassBlock: 'amber_glass' });
  b.recessedWindow(-5, 5, -5, 3, 2, 'x', 'north', { glassBlock: 'cyan_glass' });

  // 2) Crooked Slender Mage Tower Shaft rising from East side of base (y = 9..24)
  // Segment A: y = 9..13 centered at (1, 0), r = 3.6
  b.cylinder(1, 9, 0, 3.6, 5, 'stone_bricks', true);
  // Segment B: y = 14..18 shifted to (2, -1), r = 3.4 with mossy timber ribbing
  b.cylinder(2, 14, -1, 3.4, 5, 'white_terracotta', true);
  for (const [dx, dz] of [
    [3, 0],
    [-3, 0],
    [0, 3],
    [0, -3],
  ]) {
    for (let y = 14; y <= 18; y++) {
      b.set(2 + dx, y, -1 + dz, 'dark_oak_log', { axis: 'y' });
    }
  }
  b.set(2, 16, 2, 'amber_glass');
  b.set(-1, 16, -1, 'cyan_glass');

  // Segment C: Jetty-corbelled Upper Astrolabe Chamber y = 19..24 shifted to (3, -2), r = 3.8!
  for (const [dx, dz] of [
    [-3, -3],
    [3, -3],
    [-3, 3],
    [3, 3],
  ]) {
    b.set(3 + dx, 18, -2 + dz, 'dark_oak_stairs', { half: 'top', facing: dx > 0 ? 'west' : 'east' });
  }
  b.cylinder(3, 20, -2, 3.7, 5, 'diorite', true);
  for (const [dx, dz] of [
    [3, 2],
    [-3, 2],
    [3, -2],
    [-3, -2],
  ]) {
    for (let y = 20; y <= 24; y++) b.set(3 + dx, y, -2 + dz, 'dark_oak_log', { axis: 'y' });
  }
  // Tall astral stained-glass lancets on upper chamber
  for (let y = 21; y <= 23; y++) {
    b.set(3, y, 1, y === 22 ? 'amethyst_block' : 'cyan_glass');
    b.set(6, y, -2, 'amber_glass');
    b.set(0, y, -2, 'cyan_glass');
  }

  // 3) Glowing Open Star-Lantern Belfry (y = 26..31, centered at cx = 3, cz = -2)
  const bPillars: [number, number][] = [
    [0, -4],
    [6, -4],
    [0, 0],
    [6, 0],
    [3, -5],
    [3, 1],
  ];
  for (const [px, pz] of bPillars) {
    for (let y = 26; y <= 30; y++) {
      b.set(px, y, pz, y === 26 || y === 30 ? 'dark_oak_log' : 'quartz_pillar', { axis: 'y' });
    }
  }
  // Suspended Radiant Star-Lantern Core inside the open belfry!
  b.set(3, 30, -2, 'chain');
  b.set(3, 28, -2, 'sea_lantern');
  b.set(3, 29, -2, 'amethyst_block');
  b.set(3, 27, -2, 'amethyst_block');
  b.set(2, 28, -2, 'glowstone');
  b.set(4, 28, -2, 'glowstone');
  b.set(3, 28, -3, 'glowstone');
  b.set(3, 28, -1, 'glowstone');

  // --- PHASE 4: Curved Copper & Amethyst Witch Roofs (Workshop + Crooked Belfry Spire) ---
  b.phase(4);
  // 1) Steep Workshop Gable Roof (x = -8..2, z = -5..5, y = 9..14)
  b.gabledRoof(-8, 9, -5, 1, 5, 'x', 1, true);

  // 2) Curved Copper/Amethyst Mini Witch Cone over West Apothecary Bay (cx = -9, cz = 0, y = 10..17)
  for (let dy = 0; dy <= 7; dy++) {
    const r = Math.max(0.5, 4.4 * Math.pow(1 - dy / 7.5, 1.35));
    const cx = -9 - (dy >= 5 ? 1 : 0);
    const mat = dy % 2 === 0 ? 'copper_block' : 'amethyst_block';
    b.cylinder(cx, 10 + dy, 0, r, 1, mat, dy < 5);
  }
  b.set(-10, 18, 0, 'dark_oak_fence');

  // 3) Tall Crooked Curved Copper & Amethyst Main Witch Spire (y = 31..43, curling toward +X/-Z!)
  for (let dy = 0; dy <= 12; dy++) {
    const t = dy / 12;
    // Concave witch-hat brim flare at base (r = 5.4) tapering sharply then curling!
    const r = Math.max(0.5, 5.4 * Math.pow(1 - t, 1.45));
    const bendX = 3 + Math.round(Math.pow(t, 2.0) * 3.2);
    const bendZ = -2 - Math.round(Math.pow(t, 1.8) * 2.0);
    const y = 31 + dy;

    if (dy >= 11) {
      b.set(bendX, y, bendZ, dy === 12 ? 'sea_lantern' : 'amethyst_block');
      if (dy === 12) {
        // Curling witch-hat tip tail drooping 1 block at (bendX + 1, 42, bendZ)
        b.set(bendX + 1, y - 1, bendZ, 'copper_slab', { half: 'top' });
        b.set(bendX + 1, y - 2, bendZ, 'soul_lantern', { half: 'top' });
      }
    } else {
      const mat = dy === 0 ? 'copper_slab' : dy % 3 === 1 ? 'amethyst_block' : 'copper_block';
      b.cylinder(bendX, y, bendZ, r, 1, mat, dy < 9);
    }
  }

  // --- PHASE 5: Brass Telescope, Orbiting Star Motes, Crooked Chimney & Herb Garden ---
  b.phase(5);
  // Observatory balcony railing & brass/gold telescope pointing skyward (x = 6..10, y = 20..22, z = -1)
  for (let x = 6; x <= 9; x++) {
    b.set(x, 20, -3, 'dark_oak_fence');
    b.set(x, 20, 1, 'dark_oak_fence');
  }
  for (let z = -3; z <= 1; z++) b.set(9, 20, z, 'dark_oak_fence');
  b.set(8, 20, -1, 'dark_oak_fence'); // tripod stand
  b.set(8, 21, -1, 'copper_warm');
  b.set(9, 21, -1, 'gold_block');
  b.set(10, 22, -1, 'copper_warm');
  b.set(11, 22, -1, 'cyan_glass', { tip: 'Astral brass telescope objective lens' });

  // Floating astral star-motes orbiting the upper spire
  for (const [mx, my, mz] of [
    [-2, 29, -4],
    [9, 32, 1],
    [1, 36, 3],
    [8, 26, -6],
  ]) {
    b.set(mx, my, mz, 'sea_lantern');
    b.set(mx, my + 1, mz, 'amethyst_block');
  }

  // Crooked stone chimney rising on North-West cottage wall
  for (let y = 4; y <= 15; y++) {
    b.set(-6 - (y >= 12 ? 1 : 0), y, -5, y % 3 === 0 ? 'mossy_cobblestone' : 'stone_bricks');
  }
  b.set(-7, 16, -5, 'campfire');

  // Enchanted garden trees, glowing lanterns & blossoms
  b.tree(-11, 0, 8, 5, 'azalea_leaves', 'oak');
  b.tree(9, 0, 8, 5, 'oak_leaves', 'oak');
  b.lanternPost(-4, 0, 10, 3);
  for (const [fx, fz] of [
    [-7, 8],
    [3, 8],
    [7, 4],
    [-12, -5],
  ]) {
    b.bush(fx, 1, fz, 'azalea_leaves');
    b.setIfEmpty(fx + 1, 1, fz, 'flower_blue');
  }

  // --- PHASE 6: Alchemist Lab, Enchanting Sanctuary & Wizard Quarters ---
  b.phase(6);
  // Ground floor alchemist workshop (y = 4)
  b.set(-10, 4, 0, 'cauldron');
  b.set(-10, 4, -1, 'crafting_table');
  b.set(-10, 4, 1, 'barrel');
  b.set(-5, 4, -3, 'furnace', { facing: 'south' });
  b.set(-4, 4, -3, 'blast_furnace', { facing: 'south' });
  b.set(-6, 4, -3, 'chest', { facing: 'south' });
  b.set(-3, 4, 1, 'table');
  b.set(-3, 4, 2, 'chair', { facing: 'north' });
  for (let x = -4; x <= -1; x++) {
    for (let z = -1; z <= 2; z++) b.setIfEmpty(x, 4, z, 'carpet_blue');
  }
  b.set(-3, 7, 0, 'lantern', { half: 'top' });

  // Second floor wizard bedroom (y = 9)
  b.set(-6, 9, -3, 'bed_emerald', { facing: 'north' });
  b.set(-5, 9, -3, 'barrel');
  b.set(-6, 9, 2, 'bookshelf');
  b.set(-6, 10, 2, 'bookshelf');
  b.set(-4, 9, 3, 'chest', { facing: 'north' });

  // Upper Astrolabe & Enchanting Sanctum (y = 20)
  b.set(3, 20, -2, 'enchanting_table');
  b.set(1, 20, -3, 'bookshelf');
  b.set(5, 20, -3, 'bookshelf');
  b.set(4, 20, 0, 'chest', { facing: 'north' });
  b.set(3, 24, -2, 'soul_lantern', { half: 'top' });

  return b;
}

// ============================================================================
// 5. BRICTORA CASTLE OF THE MOON SKY KEEP (bric3_castle_of_the_moon)
// Floating celestial fortress perched atop a jagged pale sandstone/diorite sky
// crag with asymmetrical tiered towers and twilight prismarine/amethyst spires!
// ============================================================================
function buildCastleOfTheMoon(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'diorite',
    foundationStair: 'sandstone_stairs',
    foundationSlab: 'sandstone_slab',
    wall: 'quartz_block',
    wallAlt: 'cut_sandstone',
    trim: 'quartz_pillar',
    pillar: 'quartz_pillar',
    roof: 'prismarine_bricks',
    roofStair: 'warped_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'amethyst_block',
    floor: 'quartz_block',
    accent: 'gold_block',
    glass: 'cyan_glass',
    fence: 'birch_fence',
    path: 'sandstone',
    foliage: 'azalea_leaves',
    light: 'soul_lantern',
    carpet: 'carpet_blue',
    ground: 'diorite',
  });

  // --- PHASE 1: Jagged Floating Pale Sandstone & Calcite Sky-Island Crag (y = -2..10) ---
  b.phase(1);
  // Three inverted stalactite root-cones fusing into one craggy sky plateau at y = 10
  const cones: { cx: number; cz: number; yTip: number; maxR: number }[] = [
    { cx: 0, cz: 0, yTip: -2, maxR: 13.5 },
    { cx: -8, cz: 2, yTip: 1, maxR: 7.5 },
    { cx: 7, cz: -3, yTip: 0, maxR: 8.5 },
    { cx: 1, cz: 7, yTip: 3, maxR: 7.0 },
  ];
  for (let y = -2; y <= 10; y++) {
    for (let x = -16; x <= 16; x++) {
      for (let z = -15; z <= 15; z++) {
        let inside = false;
        for (const c of cones) {
          if (y < c.yTip) continue;
          const t = (y - c.yTip) / (10 - c.yTip);
          const jitter = Math.sin(x * 0.7 + z * 0.9 + y * 0.5) * 0.85;
          const r = c.maxR * Math.pow(t, 0.72) + jitter;
          const d = Math.sqrt((x - c.cx) * (x - c.cx) + (z - c.cz) * (z - c.cz));
          if (d <= r) {
            inside = true;
            break;
          }
        }
        if (inside) {
          const cragMat =
            y <= 2 && rng.chance(0.22)
              ? 'amethyst_block' // glowing celestial geode veins under the island!
              : y <= 1 && (x + z) % 7 === 0
              ? 'sea_lantern'
              : y >= 8 && rng.chance(0.4)
              ? 'cut_sandstone'
              : rng.chance(0.45)
              ? 'sandstone'
              : 'diorite';
          b.set(x, y, z, cragMat, { role: 'foundation' });
        }
      }
    }
  }

  // --- PHASE 2: Moonlit Courtyard Mosaic, Sky-Bridge Deck & Tiered Keep Floors ---
  b.phase(2);
  // Summit terrace & crescent mosaic forecourt at y = 10
  for (let x = -12; x <= 12; x++) {
    for (let z = -10; z <= 11; z++) {
      if (x * x + z * z <= 155) {
        // Inlay a turquoise prismarine crescent moon emblem on the front plaza (z = 5..10)
        const dA = Math.sqrt(x * x + (z - 7.5) * (z - 7.5));
        const dB = Math.sqrt((x - 1.3) * (x - 1.3) + (z - 8.2) * (z - 8.2));
        const isCrescent = dA <= 3.1 && dB >= 2.2;
        b.set(
          x,
          10,
          z,
          isCrescent ? 'prismarine_bricks' : (x + z) % 3 === 0 ? 'diorite' : 'quartz_block',
          { role: 'floor' },
        );
      }
    }
  }
  // Upper floors inside Main Moon Hall & Towers
  b.fill(-5, 16, -4, 4, 16, 4, 'birch_planks', { role: 'floor' }); // Hall gallery
  b.circleFloor(7, 17, -4, 3.3, 'quartz_block', { role: 'floor' }); // Grand Lunar Donjon floor 2
  b.circleFloor(7, 23, -4, 3.3, 'quartz_block', { role: 'floor' }); // Grand Lunar Donjon floor 3
  b.circleFloor(7, 29, -4, 3.5, 'quartz_block', { role: 'floor' }); // Donjon Belfry floor
  b.circleFloor(-9, 17, 1, 2.5, 'birch_planks', { role: 'floor' }); // West Star Turret floor
  // Elevated sky-bridge connecting Main Hall to West Turret at y = 16
  b.fill(-7, 16, 0, -5, 16, 2, 'quartz_slab', { half: 'top', role: 'floor' });

  // Internal ladder up Grand Lunar Donjon (x = 7, z = -6)
  for (let y = 11; y <= 29; y++) {
    b.del(7, y, -6);
    b.set(7, y, -7, 'quartz_pillar', { axis: 'y' });
    b.set(7, y, -6, 'ladder', { facing: 'south' });
  }

  // --- PHASE 3: Asymmetrical Tiered Moon Keep, Arched Sky-Gallery & Three Celestial Towers ---
  b.phase(3);
  // 1) Central Vaulted Moon Hall (x = -5..4, z = -5..4, y = 11..20)
  b.texturedWallBox(
    -5,
    11,
    -5,
    4,
    20,
    4,
    'quartz_block',
    ['diorite', 'cut_sandstone'],
    'quartz_pillar',
    rng,
  );
  b.clear(-4, 11, -4, 3, 19, 3);
  // Grand Moon-Arch Entrance on South facade (x = -2..1, z = 4, y = 11..15)
  b.clear(-1, 11, 4, 0, 14, 4);
  b.set(-2, 14, 4, 'quartz_stairs', { facing: 'east', half: 'top' });
  b.set(1, 14, 4, 'quartz_stairs', { facing: 'west', half: 'top' });
  b.set(-1, 15, 4, 'gold_block');
  b.set(0, 15, 4, 'gold_block');
  // Tall cyan stained-glass lancets on North, South & West faces
  for (let y = 13; y <= 18; y++) {
    b.set(-3, y, 4, 'cyan_glass');
    b.set(2, y, 4, 'cyan_glass');
    b.set(-1, y, -5, 'cyan_glass');
    b.set(0, y, -5, 'cyan_glass');
  }

  // 2) Tall North-East Lunar Donjon Tower (cx = 7, cz = -4, r = 3.8, y = 11..29)
  b.cylinder(7, 11, -4, 3.8, 19, 'quartz_block', true);
  for (const [dx, dz] of [
    [4, 0],
    [-4, 0],
    [0, 4],
    [0, -4],
  ]) {
    for (let y = 11; y <= 29; y++) {
      b.set(7 + dx, y, -4 + dz, y % 5 === 0 ? 'gold_block' : 'quartz_pillar', { axis: 'y' });
    }
  }
  // Open arched moon-belfry windows near top of Donjon (y = 25..28)
  for (let y = 25; y <= 27; y++) {
    b.set(7, y, 0, 'cyan_glass');
    b.set(11, y, -4, 'cyan_glass');
  }
  b.clear(4, 11, -2, 5, 14, -1); // Interior archway linking Hall & Donjon

  // 3) Slender West Star Turret (cx = -9, cz = 1, r = 2.8, y = 11..22) + Arched Sky-Bridge
  b.cylinder(-9, 11, 1, 2.8, 12, 'diorite', true);
  for (let y = 13; y <= 20; y += 3) {
    b.set(-9, y, 4, 'cyan_glass');
    b.set(-12, y, 1, 'cyan_glass');
  }
  // Supporting parabolic arch & covered gallery bridge between x = -5 and x = -7
  b.set(-6, 15, 0, 'quartz_stairs', { facing: 'west', half: 'top' });
  b.set(-6, 15, 2, 'quartz_stairs', { facing: 'east', half: 'top' });
  b.set(-6, 17, 0, 'birch_fence');
  b.set(-6, 17, 2, 'birch_fence');
  b.clear(-5, 17, 1, -7, 18, 1);

  // 4) Cantilevered South-East Bartizan Oriel Turret (cx = 6, cz = 4, r = 2.3, y = 14..21)
  b.set(6, 12, 4, 'quartz_pillar', { axis: 'y' });
  b.cylinder(6, 13, 4, 1.5, 1, 'cut_sandstone');
  b.cylinder(6, 14, 4, 2.3, 8, 'quartz_block', true);
  b.set(6, 17, 6, 'cyan_glass');
  b.set(8, 17, 4, 'cyan_glass');

  // --- PHASE 4: Twilight Prismarine & Amethyst Conical Spires + Golden Crescent Moon Finial ---
  b.phase(4);
  // Steep Twilight Roof over Central Moon Hall (y = 21..26)
  for (let step = -1; step <= 4; step++) {
    const y = 21 + Math.max(0, step);
    const zA = -5 + step;
    const zB = 4 - step;
    if (zA > zB) break;
    for (let x = -6; x <= 4; x++) {
      const stairMat = (x + step) % 3 === 0 ? 'copper_stairs' : 'warped_stairs';
      b.set(x, y, zA, stairMat, { facing: 'south' });
      b.set(x, y, zB, stairMat, { facing: 'north' });
      if (step >= 0 && (x === -5 || x === 4)) {
        for (let gz = zA + 1; gz < zB; gz++) b.set(x, y, gz, 'quartz_block');
      }
    }
  }

  // Helper for banded Prismarine & Amethyst conical twilight spires
  const buildTwilightCone = (cx: number, yBase: number, cz: number, rBase: number, h: number) => {
    for (let dy = 0; dy < h; dy++) {
      const r = rBase * (1 - dy / h);
      if (r < 0.65) {
        b.set(cx, yBase + dy, cz, 'amethyst_block');
        b.set(cx, yBase + dy + 1, cz, 'birch_fence');
        break;
      }
      const mat = dy % 3 === 1 ? 'amethyst_block' : 'prismarine_bricks';
      b.cylinder(cx, yBase + dy, cz, r, 1, mat, dy < h - 3);
    }
  };

  // Spire 1: West Turret Spire (y = 23..31)
  buildTwilightCone(-9, 23, 1, 3.6, 8);
  // Spire 2: South-East Bartizan Spire (y = 22..28)
  buildTwilightCone(6, 22, 4, 3.0, 6);
  // Spire 3: Soaring Grand Lunar Donjon Spire (y = 30..40)
  for (let dy = 0; dy < 11; dy++) {
    const r = Math.max(0.6, 4.6 * (1 - dy / 11.2));
    const mat = dy % 3 === 2 ? 'amethyst_block' : 'prismarine_bricks';
    b.cylinder(7, 30 + dy, -4, r, 1, mat, dy < 8);
  }
  // Sculpted Glowing Golden Crescent Moon Finial crowning the Donjon at y = 41..44!
  b.set(7, 41, -4, 'gold_block');
  b.set(6, 42, -4, 'gold_block');
  b.set(7, 42, -4, 'sea_lantern');
  b.set(5, 43, -4, 'gold_block');
  b.set(6, 44, -4, 'gold_block');
  b.set(7, 44, -4, 'sandstone_slab', { half: 'bottom' });

  // --- PHASE 5: Floating Cloud Moonlets, Sky Waterfall & Terrace Balustrades ---
  b.phase(5);
  // Delicate cliff-edge balustrade & soul-lantern beacons around front courtyard
  for (let x = -7; x <= 5; x += 2) {
    if (b.has(x, 10, 10) && !b.has(x, 11, 10)) {
      b.set(x, 11, 10, 'birch_fence');
      if (Math.abs(x) === 5) b.set(x, 12, 10, 'soul_lantern');
    }
  }
  // Shimmering Sky-Spring Waterfall spilling down the South-West crag face
  b.set(-6, 10, 7, 'sea_lantern');
  for (let y = 2; y <= 10; y++) {
    b.set(-7, y, 8, 'water');
  }

  // Two drifting celestial cloud/crystal mini-satellites flanking the castle
  for (const [mx, my, mz] of [
    [-14, 21, -6],
    [14, 24, 5],
  ]) {
    b.fill(mx - 1, my, mz - 1, mx + 1, my, mz + 1, 'snow_block');
    b.set(mx, my - 1, mz, 'diorite');
    b.set(mx, my + 1, mz, 'amethyst_block');
    b.set(mx, my + 2, mz, 'soul_lantern');
  }

  // Silver-bark blossom tree in courtyard corner
  b.tree(-9, 10, -6, 4, 'cherry_leaves', 'cherry');

  // --- PHASE 6: Celestial Moon-Throne Hall, Observatory & Royal Suite ---
  b.phase(6);
  // Starlight blue-and-cream carpet aisle inside Moon Hall (y = 11)
  for (let z = -2; z <= 3; z++) {
    b.set(-1, 11, z, 'carpet_blue');
    b.set(0, 11, z, 'carpet_cream');
  }
  // Raised Golden Moon Throne at North end of Hall
  b.set(-1, 11, -3, 'quartz_stairs', { facing: 'south' });
  b.set(0, 11, -3, 'quartz_stairs', { facing: 'south' });
  b.set(-1, 12, -4, 'gold_block');
  b.set(0, 12, -4, 'gold_block');
  b.set(-1, 13, -4, 'banner_gold', { facing: 'south' });
  b.set(0, 13, -4, 'banner_gold', { facing: 'south' });
  // Suspended sea-lantern chandelier
  b.set(0, 15, 0, 'chain');
  b.set(0, 14, 0, 'sea_lantern');
  // Upper Hall & Donjon arcane library + royal quarters
  b.set(-3, 17, -2, 'bed_emerald', { facing: 'north' });
  b.set(2, 17, -2, 'chest', { facing: 'south' });
  b.set(7, 18, -4, 'enchanting_table');
  b.set(5, 18, -5, 'bookshelf');
  b.set(9, 18, -5, 'bookshelf');
  b.set(7, 24, -4, 'cauldron');
  b.set(8, 24, -4, 'crafting_table');

  return b;
}

// ============================================================================
// 6. BRICTORA SAPPHIRE ONION-DOME PALACE (bric3_sapphire_desert_palace)
// Golden sandstone palace with horseshoe-arched loggias, cantilevered timber
// balconies, a grand central sapphire/prismarine onion dome, and an offset
// slender minaret spire!
// ============================================================================
function buildSapphireDesertPalace(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'cut_sandstone',
    foundationStair: 'sandstone_stairs',
    foundationSlab: 'sandstone_slab',
    wall: 'sandstone',
    wallAlt: 'cut_sandstone',
    trim: 'gold_block',
    pillar: 'quartz_pillar',
    roof: 'prismarine_bricks',
    roofStair: 'warped_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'gold_block',
    floor: 'quartz_block',
    accent: 'red_terracotta',
    glass: 'cyan_glass',
    fence: 'birch_fence',
    path: 'sand',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_blue',
    ground: 'sand',
  });

  // --- PHASE 1: Golden Sandstone Palace Podium & Turquoise Reflecting Pool ---
  b.phase(1);
  b.fill(-18, 0, -14, 20, 0, 17, 'sand');
  // Raised two-step cut-sandstone palace platform (x = -15..18, z = -12..15, y = 1..2)
  b.fill(-15, 1, -12, 18, 1, 15, 'sandstone', { role: 'foundation' });
  b.fill(-14, 2, -11, 17, 2, 7, 'cut_sandstone', { role: 'foundation' });
  // Forecourt esplanade & sunken turquoise reflecting pool (z = 8..15)
  b.fill(-14, 2, 8, 11, 2, 14, 'sandstone', { role: 'foundation' });
  b.fill(-3, 1, 8, 1, 1, 14, 'prismarine_bricks');
  b.set(-1, 1, 11, 'sea_lantern');
  b.fill(-2, 2, 9, 0, 2, 13, 'water');
  // Forecourt front steps at z = 15
  for (let x = -4; x <= 2; x++) {
    b.set(x, 2, 15, 'sandstone_stairs', { facing: 'north' });
  }

  // --- PHASE 2: Checkered Marble Hall Floor, Royal Mezzanine & Cantilevered Timber Balconies ---
  b.phase(2);
  for (let x = -12; x <= 10; x++) {
    for (let z = -9; z <= 5; z++) {
      b.set(x, 2, z, (x + z) % 2 === 0 ? 'quartz_block' : 'cut_sandstone', { role: 'floor' });
    }
  }
  // Second-story Royal Gallery around central open dome atrium (y = 8)
  for (let x = -12; x <= 10; x++) {
    for (let z = -9; z <= 5; z++) {
      const inAtrium = x >= -5 && x <= 3 && z >= -5 && z <= 1;
      if (!inAtrium) {
        b.set(x, 8, z, 'birch_planks', { role: 'floor' });
      }
    }
  }
  // Interior grand twin staircases climbing y = 3..8 on West & East wings
  for (let s = 0; s < 6; s++) {
    b.set(-10, 3 + s, -3 + s, 'sandstone_stairs', { facing: 'south' });
    b.set(8, 3 + s, -3 + s, 'sandstone_stairs', { facing: 'south' });
  }

  // Cantilevered Mashrabiya Timber Balconies jutting out on South facade (z = 6..8, y = 8)
  for (const bxStart of [-11, 5]) {
    for (let dx = 0; dx < 5; dx++) {
      const x = bxStart + dx;
      b.set(x, 7, 6, 'spruce_stairs', { facing: 'north', half: 'top', tip: 'Timber balcony corbel bracket' });
      b.fill(x, 8, 6, x, 8, 8, 'spruce_planks', { role: 'floor' });
    }
  }
  // Skybridge deck connecting East gallery to Offset Minaret at y = 8
  b.fill(11, 8, -7, 13, 8, -5, 'cut_sandstone', { role: 'floor' });

  // --- PHASE 3: Horseshoe-Arched Loggias, Grand Iwan Portal & Offset Slender Minaret ---
  b.phase(3);
  // Main 2-story Golden Sandstone Palace Shell (x = -13..11, z = -10..6, y = 3..13)
  b.texturedWallBox(
    -13,
    3,
    -10,
    11,
    13,
    6,
    'sandstone',
    ['cut_sandstone', 'birch_planks'],
    'cut_sandstone',
    rng,
  );
  b.clear(-12, 3, -9, 10, 7, 5);
  b.clear(-12, 9, -9, 10, 12, 5);
  // Decorative red-terracotta & gold frieze band around cornice (y = 13)
  for (let x = -13; x <= 11; x++) {
    b.set(x, 13, 6, x % 3 === 0 ? 'gold_block' : 'red_terracotta');
    b.set(x, 13, -10, x % 3 === 0 ? 'gold_block' : 'red_terracotta');
  }
  for (let z = -10; z <= 6; z++) {
    b.set(-13, 13, z, z % 3 === 0 ? 'gold_block' : 'red_terracotta');
    b.set(11, 13, z, z % 3 === 0 ? 'gold_block' : 'red_terracotta');
  }

  // Soaring Recessed Central Iwan Horseshoe Portal (x = -4..2, z = 5..6, y = 3..12)
  b.fill(-4, 3, 6, 2, 12, 7, 'cut_sandstone');
  b.hollowBox(-4, 3, 7, 2, 12, 7, 'gold_block');
  b.clear(-2, 3, 5, 0, 9, 7);
  // Horseshoe arch pinch & crown inside the Iwan portal
  b.set(-2, 6, 7, 'sandstone_stairs', { facing: 'east' });
  b.set(0, 6, 7, 'sandstone_stairs', { facing: 'west' });
  b.set(-2, 9, 7, 'sandstone_stairs', { facing: 'east', half: 'top' });
  b.set(0, 9, 7, 'sandstone_stairs', { facing: 'west', half: 'top' });
  b.fill(-3, 11, 7, 1, 11, 7, 'prismarine_bricks');

  // Flanking Ground-Floor Horseshoe-Arched Open Loggias (West x=-11..-6, East x=4..9 at z=6)
  for (const archCenter of [-10, -7, 5, 8]) {
    b.clear(archCenter - 1, 3, 6, archCenter + 1, 6, 6);
    for (let y = 3; y <= 6; y++) {
      b.set(archCenter - 1, y, 6, 'quartz_pillar', { axis: 'y' });
      b.set(archCenter + 1, y, 6, 'quartz_pillar', { axis: 'y' });
    }
    b.set(archCenter - 1, 6, 6, 'sandstone_stairs', { facing: 'east', half: 'top' });
    b.set(archCenter + 1, 6, 6, 'sandstone_stairs', { facing: 'west', half: 'top' });
  }
  // Upper Balcony Doorways & Cyan Arched Windows
  for (const bx of [-9, 7]) {
    b.clear(bx, 9, 6, bx, 11, 6);
    b.set(bx - 2, 10, 6, 'cyan_glass');
    b.set(bx + 2, 10, 6, 'cyan_glass');
  }
  // Timber Mashrabiya Balcony Railings & Pergola Posts
  for (const bxStart of [-11, 5]) {
    for (let dx = 0; dx < 5; dx++) {
      const x = bxStart + dx;
      b.set(x, 9, 8, 'birch_fence');
      if (dx === 0 || dx === 4) {
        b.set(x, 9, 6, 'birch_fence');
        b.set(x, 9, 7, 'birch_fence');
        for (let y = 10; y <= 11; y++) b.set(x, y, 8, 'spruce_fence');
      }
    }
    b.fill(bxStart, 12, 6, bxStart + 4, 12, 8, 'spruce_slab', { half: 'bottom' });
  }

  // Offset Slender Minaret Spire on East Flank (cx = 15, cz = -6, y = 3..27)
  b.cylinder(15, 3, -6, 2.5, 25, 'sandstone', true);
  for (let y = 4; y <= 26; y++) {
    b.set(15, y, -6, 'ladder', { facing: 'south' });
    if (y % 6 === 0) {
      b.cylinder(15, y, -6, 2.6, 1, y % 12 === 0 ? 'prismarine_bricks' : 'red_terracotta', true);
    }
  }
  // Two corbelled Minaret Muezzin Balconies at y = 17 & y = 24
  for (const by of [17, 24]) {
    b.circleFloor(15, by, -6, 3.4, 'cut_sandstone');
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d >= 2.6 && d <= 3.5) {
          b.set(15 + dx, by + 1, -6 + dz, 'birch_fence');
        }
      }
    }
  }
  // Covered bridge walls linking Palace to Minaret at y = 9..11
  for (let x = 11; x <= 13; x++) {
    b.set(x, 9, -7, 'birch_fence');
    b.set(x, 9, -5, 'birch_fence');
    b.set(x, 11, -7, 'sandstone_slab', { half: 'bottom' });
    b.set(x, 11, -6, 'sandstone_slab', { half: 'bottom' });
    b.set(x, 11, -5, 'sandstone_slab', { half: 'bottom' });
  }

  // --- PHASE 4: Grand Central Sapphire/Prismarine Onion Dome, Flanking Cupolas & Minaret Bulb ---
  b.phase(4);
  // Flat palace roof deck at y = 13 (leaving central drum opening cx = -1, cz = -2)
  for (let x = -12; x <= 10; x++) {
    for (let z = -9; z <= 5; z++) {
      const d = Math.sqrt((x + 1) * (x + 1) + (z + 2) * (z + 2));
      if (d > 4.6) {
        b.set(x, 13, z, 'cut_sandstone', { role: 'roof' });
      }
    }
  }

  // Central Drum (cx = -1, cz = -2, y = 14..16, r = 5.0) pierced by 8 glowing cyan clerestory windows
  b.cylinder(-1, 14, -2, 5.0, 3, 'cut_sandstone', true);
  for (const [wx, wz] of [
    [-1, 3],
    [-1, -7],
    [4, -2],
    [-6, -2],
  ]) {
    b.set(wx, 15, wz, 'cyan_glass');
  }

  // Grand Sculpted Bulbous Sapphire Onion Dome (cx = -1, cz = -2, y = 17..29)
  // Authentic onion S-curve: flares wider than drum (5.0 -> 6.4), then tapers smoothly to lotus tip!
  const onionProfile: [number, number][] = [
    [17, 5.5],
    [18, 6.2],
    [19, 6.5],
    [20, 6.4],
    [21, 6.0],
    [22, 5.3],
    [23, 4.4],
    [24, 3.5],
    [25, 2.6],
    [26, 1.8],
    [27, 1.2],
    [28, 0.8],
  ];
  for (const [y, rOut] of onionProfile) {
    const rIn = y >= 26 ? 0 : Math.max(0, rOut - 1.25);
    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz);
        if (d <= rOut && d >= rIn) {
          const isGoldRib = (dx === 0 || dz === 0) && d >= rOut - 1.05;
          const domeMat = isGoldRib
            ? 'gold_block'
            : y % 3 === 0
            ? 'copper_block'
            : (dx + dz + y) % 4 === 0
            ? 'cyan_glass'
            : 'prismarine_bricks';
          b.set(-1 + dx, y, -2 + dz, domeMat);
        }
      }
    }
  }
  // Golden Spire Finial atop the Grand Onion Dome (y = 29..33)
  b.set(-1, 29, -2, 'gold_block');
  b.set(-1, 30, -2, 'gold_block');
  b.set(-1, 31, -2, 'sea_lantern');
  b.set(-1, 32, -2, 'gold_block');
  b.set(-1, 33, -2, 'birch_fence');

  // Twin Smaller Sapphire Side Cupolas on West (-9, -2) & East (7, -2) Roof Corners
  for (const scx of [-9, 7]) {
    b.cylinder(scx, 14, -2, 2.2, 2, 'sandstone', true);
    b.cylinder(scx, 16, -2, 2.7, 2, 'prismarine_bricks', true);
    b.cylinder(scx, 18, -2, 2.0, 1, 'copper_block');
    b.cylinder(scx, 19, -2, 1.1, 1, 'prismarine_bricks');
    b.set(scx, 20, -2, 'gold_block');
    b.set(scx, 21, -2, 'birch_fence');
  }

  // Slender Minaret Sapphire Onion Bulb Crown (cx = 15, cz = -6, y = 28..35)
  b.cylinder(15, 28, -6, 2.0, 1, 'prismarine_bricks');
  b.cylinder(15, 29, -6, 2.8, 2, 'prismarine_bricks', true);
  b.cylinder(15, 31, -6, 1.9, 1, 'copper_block');
  b.set(15, 32, -6, 'prismarine_bricks');
  b.set(15, 33, -6, 'gold_block');
  b.set(15, 34, -6, 'sea_lantern');
  b.set(15, 35, -6, 'birch_fence');

  // --- PHASE 5: Stepped Merlon Parapets, Oasis Palms & Hanging Archway Lanterns ---
  b.phase(5);
  // Crenellated sandstone merlons along palace roofline (y = 14)
  for (let x = -13; x <= 11; x += 2) {
    b.set(x, 14, 6, 'sandstone_slab', { half: 'bottom' });
    b.set(x, 14, -10, 'sandstone_slab', { half: 'bottom' });
  }
  for (let z = -10; z <= 6; z += 2) {
    b.set(-13, 14, z, 'sandstone_slab', { half: 'bottom' });
    b.set(11, 14, z, 'sandstone_slab', { half: 'bottom' });
  }

  // Sculpted leaning desert palm trees flanking the forecourt reflecting pool
  for (const [px, pz, lean] of [
    [-9, 12, -1],
    [7, 12, 1],
    [-12, 10, -1],
  ] as const) {
    let cx = px;
    for (let i = 1; i <= 6; i++) {
      if (i === 4) cx += lean;
      b.set(cx, 2 + i, pz, 'birch_log', { axis: 'y' });
    }
    const ty = 8;
    b.set(cx, ty + 1, pz, 'azalea_leaves');
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      b.set(cx + dx, ty + 1, pz + dz, 'oak_leaves');
      b.set(cx + dx * 2, ty, pz + dz * 2, 'azalea_leaves');
    }
  }

  // Brass lanterns suspended inside the horseshoe loggia arches & Iwan
  for (const lx of [-10, -7, -1, 5, 8]) {
    b.set(lx, 6, 5, 'lantern', { half: 'top' });
  }

  // --- PHASE 6: Sultan Divan Court, Indoor Marble Fountain & Silk Rugs ---
  b.phase(6);
  // Central indoor fountain directly beneath the sapphire onion dome (-1, -2)
  b.hollowBox(-3, 3, -4, 1, 3, 0, 'quartz_stairs');
  b.fill(-2, 3, -3, 0, 3, -1, 'water');
  b.set(-1, 3, -2, 'quartz_pillar', { axis: 'y' });
  b.set(-1, 4, -2, 'sea_lantern');

  // Plush sapphire & gold silk carpets flanking the fountain
  for (let x = -8; x <= -5; x++) {
    for (let z = -5; z <= 1; z++) {
      b.set(x, 3, z, (x + z) % 2 === 0 ? 'carpet_blue' : 'carpet_gold');
    }
  }
  for (let x = 3; x <= 6; x++) {
    for (let z = -5; z <= 1; z++) {
      b.set(x, 3, z, (x + z) % 2 === 0 ? 'carpet_blue' : 'carpet_gold');
    }
  }
  // Royal divan cushions, tables, treasury chests & vizier library
  b.set(-1, 3, -7, 'bed_red', { facing: 'north' });
  b.set(-3, 3, -7, 'table');
  b.set(1, 3, -7, 'table');
  b.set(-2, 5, -9, 'banner_gold', { facing: 'south' });
  b.set(0, 5, -9, 'banner_gold', { facing: 'south' });
  b.set(-11, 3, -8, 'bookshelf');
  b.set(-10, 3, -8, 'bookshelf');
  b.set(-11, 3, -6, 'enchanting_table');
  b.set(9, 3, -8, 'chest', { facing: 'south' });
  b.set(8, 3, -8, 'chest', { facing: 'south' });
  b.set(9, 3, -6, 'crafting_table');
  b.set(9, 3, -5, 'anvil');

  // Grand multi-lantern chandelier suspended from inside the onion dome!
  for (let y = 13; y <= 18; y++) b.set(-1, y, -2, 'chain');
  b.set(-1, 12, -2, 'gold_block');
  for (const [dx, dz] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    b.set(-1 + dx, 12, -2 + dz, 'lantern', { half: 'bottom' });
  }

  return b;
}

// ============================================================================
// 7. BRICTORA MOATED DESERT TEMPLE OASIS (bric3_desert_temple_oasis)
// Fortified stepped sandstone & terracotta-relief desert temple encircled by
// a full square water moat, defensive battlement walls, drawbridge, and
// flowering azalea oasis trees!
// ============================================================================
function buildDesertTempleOasis(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'cut_sandstone',
    foundationStair: 'sandstone_stairs',
    foundationSlab: 'sandstone_slab',
    wall: 'sandstone',
    wallAlt: 'red_terracotta',
    trim: 'terracotta',
    pillar: 'cut_sandstone',
    roof: 'cut_sandstone',
    roofStair: 'sandstone_stairs',
    roofSlab: 'sandstone_slab',
    roofTrim: 'red_terracotta',
    floor: 'cut_sandstone',
    accent: 'gold_block',
    glass: 'amber_glass',
    fence: 'birch_fence',
    path: 'sand',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    ground: 'sand',
  });

  // --- PHASE 1: Oasis Embankment, Unbroken 4-Sided Square Water Moat & Temple Island ---
  b.phase(1);
  for (let x = -20; x <= 20; x++) {
    for (let z = -20; z <= 21; z++) {
      const cheb = Math.max(Math.abs(x), Math.abs(z));
      if (cheb >= 18) {
        // Outer sandy oasis shore & cut-sandstone moat quay curb
        b.set(x, 0, z, 'sandstone');
        b.set(x, 1, z, cheb === 18 ? 'cut_sandstone' : rng.chance(0.25) ? 'moss_block' : 'sand');
      } else if (cheb >= 14) {
        // Full 4-block-wide square turquoise water moat!
        const bedMat = (x + z) % 7 === 0 ? 'sea_lantern' : (x + z) % 2 === 0 ? 'prismarine_bricks' : 'sandstone';
        b.set(x, 0, z, bedMat);
        b.set(x, 1, z, 'water');
      } else {
        // Central fortified temple island (x,z in -13..13)
        b.set(x, 0, z, 'sandstone');
        b.set(x, 1, z, 'cut_sandstone', { role: 'foundation' });
        b.set(x, 2, z, cheb === 13 ? 'cut_sandstone' : 'sandstone', { role: 'foundation' });
      }
    }
  }

  // --- PHASE 2: Lowered Timber Drawbridge, Courtyard Mosaic & Stepped Temple Decks ---
  b.phase(2);
  // Lowered Heavy Timber Drawbridge spanning South Water Moat (x = -2..2, z = 14..18, y = 2)
  for (let z = 14; z <= 18; z++) {
    for (let x = -2; x <= 2; x++) {
      const isEdgeBeam = Math.abs(x) === 2;
      b.set(x, 2, z, isEdgeBeam ? 'dark_oak_log' : 'spruce_planks', isEdgeBeam ? { axis: 'z' } : { role: 'floor' });
    }
  }
  b.fill(-2, 1, 19, 2, 1, 20, 'cut_sandstone');
  for (let x = -2; x <= 2; x++) b.set(x, 2, 19, 'sandstone_stairs', { facing: 'north' });

  // Inner Courtyard Terracotta Geometric Pavement (y = 2) & Elevated Temple Floor (y = 3)
  for (let x = -11; x <= 11; x++) {
    for (let z = -11; z <= 11; z++) {
      const ring = Math.max(Math.abs(x), Math.abs(z));
      if (ring === 10) b.set(x, 2, z, 'terracotta', { role: 'floor' });
    }
  }
  b.fill(-7, 3, -8, 7, 3, 6, 'cut_sandstone', { role: 'floor' });
  for (let x = -2; x <= 2; x++) b.set(x, 3, 7, 'sandstone_stairs', { facing: 'north' });
  // Upper Sanctuary Mezzanine Deck (y = 9)
  b.fill(-5, 9, -6, 5, 9, 4, 'birch_planks', { role: 'floor' });
  for (let y = 4; y <= 9; y++) {
    b.del(0, y, -6);
    b.set(0, y, -6, 'ladder', { facing: 'south' });
  }

  // --- PHASE 3: Defensive Battlement Curtain Walls, Gatehouse & Terracotta-Relief Stepped Temple ---
  b.phase(3);
  // 1) Outer Defensive Curtain Walls along Island Perimeter (x,z = ±13, y = 3..6)
  for (let i = -12; i <= 12; i++) {
    for (let y = 3; y <= 6; y++) {
      const mat = y === 5 ? 'red_terracotta' : 'cut_sandstone';
      b.set(i, y, -13, mat);
      b.set(-13, y, i, mat);
      b.set(13, y, i, mat);
      if (Math.abs(i) > 4) b.set(i, y, 13, mat);
    }
  }
  // Four Fortified Square Corner Bastion Watchtowers ((±12, ±12), y = 3..9)
  for (const sx of [-1, 1] as const) {
    for (const sz of [-1, 1] as const) {
      const x1 = sx < 0 ? -13 : 10;
      const x2 = sx < 0 ? -10 : 13;
      const z1 = sz < 0 ? -13 : 10;
      const z2 = sz < 0 ? -10 : 13;
      b.hollowBox(x1, 3, z1, x2, 9, z2, 'cut_sandstone');
      b.hollowBox(x1, 7, z1, x2, 7, z2, 'red_terracotta');
      b.fill(x1 + 1, 9, z1 + 1, x2 - 1, 9, z2 - 1, 'sandstone');
    }
  }

  // South Drawbridge Gatehouse & Portcullis (x = -4..4, z = 11..13, y = 3..10)
  b.hollowBox(-4, 3, 11, 4, 10, 13, 'cut_sandstone');
  b.hollowBox(-4, 8, 11, 4, 8, 13, 'red_terracotta');
  b.clear(-2, 3, 11, 2, 7, 13);
  for (let x = -2; x <= 2; x++) {
    b.set(x, 7, 13, 'iron_bars', { tip: 'Raised iron portcullis teeth' });
    b.set(x, 6, 13, x % 2 === 0 ? 'iron_bars' : 'iron_bars');
  }
  b.clear(-1, 6, 13, 1, 6, 13);

  // 2) Central Stepped Desert Temple with Terracotta Ankh/Sun Reliefs!
  // Tier 1 Sanctuary Body (x = -7..7, z = -8..6, y = 4..8)
  b.hollowBox(-7, 4, -8, 7, 8, 6, 'sandstone');
  // Twin Battered Pylon Portal Towers flanking Temple Entrance (x = -7..-3 & 3..7, z = 5..7, y = 4..10)
  for (const px1 of [-7, 3]) {
    b.hollowBox(px1, 4, 5, px1 + 4, 10, 7, 'cut_sandstone');
    // Iconic recessed Red-Terracotta & Gold Ankh Glyph on front of each Pylon!
    const cx = px1 + 2;
    b.set(cx, 5, 7, 'red_terracotta');
    b.set(cx, 6, 7, 'red_terracotta');
    b.set(cx - 1, 7, 7, 'red_terracotta');
    b.set(cx, 7, 7, 'gold_block');
    b.set(cx + 1, 7, 7, 'red_terracotta');
    b.set(cx, 8, 7, 'red_terracotta');
  }
  // Temple Portal Archway (x = -2..2, z = 6, y = 4..7)
  b.clear(-1, 4, 6, 1, 7, 6);
  b.fill(-2, 8, 6, 2, 8, 6, 'gold_block');
  // Side Terracotta Relief Panels & Amber Windows on East/West/North Temple Walls
  for (const sideX of [-7, 7]) {
    for (const wz of [-5, -1, 3]) {
      b.set(sideX, 5, wz, 'red_terracotta');
      b.set(sideX, 6, wz, 'amber_glass');
      b.set(sideX, 7, wz, 'terracotta');
    }
  }

  // Tier 2 Stepped Clerestory Sanctuary (x = -5..5, z = -6..4, y = 10..13)
  b.hollowBox(-5, 10, -6, 5, 13, 4, 'cut_sandstone');
  b.hollowBox(-5, 12, -6, 5, 12, 4, 'red_terracotta');
  for (let i = -3; i <= 3; i += 2) {
    b.set(i, 11, 4, 'amber_glass');
    b.set(i, 11, -6, 'amber_glass');
  }

  // --- PHASE 4: Stepped Sun-Pyramidion Crown, Battlement Merlons & Tower Canopies ---
  b.phase(4);
  // Tier 1 Roof Ledge (y = 9)
  for (let x = -7; x <= 7; x++) {
    for (let z = -8; z <= 6; z++) {
      if (Math.abs(x) > 5 || z < -6 || z > 4) b.setIfEmpty(x, 9, z, 'sandstone_slab', { half: 'bottom' });
    }
  }
  // Tier 3 Stepped Sun-Pyramidion Crown (y = 14..19)
  b.fill(-5, 14, -6, 5, 14, 4, 'cut_sandstone');
  b.fill(-4, 15, -5, 4, 15, 3, 'red_terracotta');
  b.fill(-3, 16, -4, 3, 16, 2, 'cut_sandstone');
  b.fill(-2, 17, -3, 2, 17, 1, 'terracotta');
  b.fill(-1, 18, -2, 1, 18, 0, 'gold_block');
  b.set(0, 19, -1, 'sea_lantern');
  b.set(0, 20, -1, 'sandstone_slab', { half: 'bottom' });

  // Defensive Battlement Merlons along Outer Curtain Walls & Gatehouse
  for (let i = -13; i <= 13; i += 2) {
    b.setIfEmpty(i, 7, -13, 'sandstone_slab', { half: 'bottom' });
    b.setIfEmpty(-13, 7, i, 'sandstone_slab', { half: 'bottom' });
    b.setIfEmpty(13, 7, i, 'sandstone_slab', { half: 'bottom' });
    if (Math.abs(i) > 4) b.setIfEmpty(i, 7, 13, 'sandstone_slab', { half: 'bottom' });
  }
  for (let x = -4; x <= 4; x += 2) b.set(x, 11, 13, 'sandstone_slab', { half: 'bottom' });

  // Shaded Timber-and-Terracotta Canopies atop the 4 Corner Watchtowers (y = 10..13)
  for (const sx of [-1, 1] as const) {
    for (const sz of [-1, 1] as const) {
      const x1 = sx < 0 ? -13 : 10;
      const x2 = sx < 0 ? -10 : 13;
      const z1 = sz < 0 ? -13 : 10;
      const z2 = sz < 0 ? -10 : 13;
      for (const cx of [x1, x2]) {
        for (const cz of [z1, z2]) {
          b.set(cx, 10, cz, 'birch_fence');
          b.set(cx, 11, cz, 'birch_fence');
        }
      }
      b.fill(x1, 12, z1, x2, 12, z2, 'red_terracotta');
      b.fill(x1 + 1, 13, z1 + 1, x2 - 1, 13, z2 - 1, 'sandstone_slab', { half: 'bottom' });
    }
  }

  // --- PHASE 5: Flowering Azalea Oasis Trees, Drawbridge Chains, Lily Pads & Braziers ---
  b.phase(5);
  // Diagonal Drawbridge Chains anchored from Gatehouse Wall down to Bridge Beams!
  for (const side of [-2, 2]) {
    b.set(side, 9, 14, 'chain');
    b.set(side, 8, 14, 'chain');
    b.set(side, 7, 15, 'chain');
    b.set(side, 6, 15, 'chain');
    b.set(side, 5, 16, 'chain');
    b.set(side, 4, 17, 'chain');
    b.set(side, 3, 17, 'birch_fence');
  }

  // Four Lush Flowering Azalea Oasis Trees inside the Courtyard Corners + Two Outer Shore Trees
  for (const [tx, ty, tz] of [
    [-9, 2, 8],
    [9, 2, 8],
    [-9, 2, -9],
    [9, 2, -9],
    [-19, 1, 19],
    [19, 1, 19],
  ]) {
    b.tree(tx, ty, tz, 4, 'azalea_leaves', 'oak');
  }

  // Lily pads on the turquoise moat & sugar cane reeds along the oasis banks
  for (const [lx, lz] of [
    [-8, 16],
    [8, 16],
    [-16, 4],
    [16, -4],
    [0, -16],
  ]) {
    b.set(lx, 2, lz, 'lily_pad');
  }
  for (const [rx, rz] of [
    [-19, 10],
    [19, 10],
    [-19, -10],
    [19, -10],
  ]) {
    b.set(rx, 2, rz, 'sugar_cane');
    b.set(rx, 3, rz, 'sugar_cane');
  }

  // Blazing Pylon Braziers
  b.set(-5, 11, 6, 'campfire');
  b.set(5, 11, 6, 'campfire');

  // --- PHASE 6: Sun-Seal Relic Altar, Pharaoh Treasury & Armory ---
  b.phase(6);
  // Glowing sunken sun-seal mosaic inside the temple sanctuary floor (y = 3)
  b.set(0, 2, -1, 'glowstone');
  b.set(0, 3, -1, 'amber_glass');
  for (let z = 0; z <= 5; z++) b.set(0, 4, z, 'carpet_gold');

  // Raised Golden Temple Altar at North Sanctuary Wall
  b.fill(-2, 4, -6, 2, 4, -5, 'cut_sandstone');
  b.set(0, 5, -6, 'enchanting_table');
  b.set(-2, 5, -6, 'gold_block');
  b.set(2, 5, -6, 'gold_block');
  b.set(-2, 6, -6, 'lantern');
  b.set(2, 6, -6, 'lantern');
  b.set(-1, 6, -7, 'banner_gold', { facing: 'south' });
  b.set(1, 6, -7, 'banner_gold', { facing: 'south' });

  // Treasure chests, scroll bookshelves & crafting gear
  b.set(-5, 4, -5, 'chest', { facing: 'east' });
  b.set(-5, 4, -3, 'chest', { facing: 'east' });
  b.set(5, 4, -5, 'bookshelf');
  b.set(5, 5, -5, 'bookshelf');
  b.set(5, 4, -3, 'crafting_table');
  b.set(5, 4, -2, 'anvil');
  b.set(-5, 4, 2, 'bed_red', { facing: 'north' });
  b.set(5, 4, 2, 'barrel');

  return b;
}

// ============================================================================
// 8. BRICTORA TRUE STEPPED PHARAOH PYRAMID (bric3_stepped_pyramid_base)
// Four-sided stair-stepped sandstone pyramid with red-terracotta geometric
// trim bands, recessed sphinx-flanked frontal portal, and lit subterranean
// tomb chamber!
// ============================================================================
function buildSteppedPyramidBase(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'cut_sandstone',
    foundationStair: 'sandstone_stairs',
    foundationSlab: 'sandstone_slab',
    wall: 'sandstone',
    wallAlt: 'cut_sandstone',
    trim: 'red_terracotta',
    pillar: 'quartz_pillar',
    roof: 'sandstone',
    roofStair: 'sandstone_stairs',
    roofSlab: 'sandstone_slab',
    roofTrim: 'red_terracotta',
    floor: 'cut_sandstone',
    accent: 'gold_block',
    glass: 'amber_glass',
    fence: 'birch_fence',
    path: 'sand',
    foliage: 'azalea_leaves',
    light: 'lantern',
    carpet: 'carpet_gold',
    ground: 'sand',
  });

  // --- PHASE 1: Subterranean Tomb Vault Excavation (y = -2..0) & Desert Forecourt Plinth ---
  b.phase(1);
  // Sunken subterranean burial vault shell (x = -8..8, z = -8..6, y = -2..1)
  b.fill(-9, -2, -9, 9, 1, 7, 'deepslate_bricks');
  b.clear(-7, -1, -7, 7, 1, 5);
  // Red-terracotta & cut-sandstone tomb wall lining at y = -1..0
  b.hollowBox(-8, -1, -8, 8, 0, 6, 'cut_sandstone');
  b.hollowBox(-8, 0, -8, 8, 0, 6, 'red_terracotta');

  // Broad desert base pad & sphinx avenue at y = 1 (x = -17..17, z = -17..20)
  for (let x = -17; x <= 17; x++) {
    for (let z = -17; z <= 20; z++) {
      const inVaultShaft = x >= -1 && x <= 1 && z >= 0 && z <= 4;
      if (inVaultShaft) continue;
      const isAvenue = Math.abs(x) <= 4 && z >= 12;
      b.set(x, 1, z, isAvenue ? 'cut_sandstone' : rng.chance(0.25) ? 'sandstone' : 'sand', {
        role: 'foundation',
      });
    }
  }

  // --- PHASE 2: Subterranean Tomb Floor, Ground Survival Base Floor & Burial Descent Stair ---
  b.phase(2);
  // Subterranean tomb chamber floor at y = -2 (walkable space y = -1..0..1)
  for (let x = -7; x <= 7; x++) {
    for (let z = -7; z <= 5; z++) {
      b.set(x, -2, z, (x + z) % 2 === 0 ? 'deepslate_tiles' : 'cut_sandstone', { role: 'floor' });
    }
  }
  // Ground-level Survival Hall floor at y = 1 inside pyramid footprint (x = -12..12, z = -12..11)
  for (let x = -12; x <= 12; x++) {
    for (let z = -12; z <= 11; z++) {
      if (x >= -1 && x <= 1 && z >= 0 && z <= 3) continue; // open descent stairwell!
      b.set(x, 1, z, (x + z) % 3 === 0 ? 'sandstone' : 'cut_sandstone', { role: 'floor' });
    }
  }
  // Ceremonial Descent Staircase down into the Subterranean Tomb (x = -1..1, z = 3 -> 0, y = 1 -> -1)
  for (let x = -1; x <= 1; x++) {
    b.set(x, 1, 3, 'sandstone_stairs', { facing: 'south' });
    b.set(x, 0, 2, 'sandstone_stairs', { facing: 'south' });
    b.set(x, -1, 1, 'sandstone_stairs', { facing: 'south' });
    b.clear(x, 0, 0, x, 1, 2);
  }

  // --- PHASE 3: Recessed Frontal Pylon Portal, Twin Sculpted Sphinxes & Survival Hall Columns ---
  b.phase(3);
  // 1) Twin Sculpted Couchant Sandstone Sphinx Statues Flanking the Portal Avenue (x = -7 & +7, z = 13..19)!
  for (const sx of [-7, 7]) {
    // Sphinx stone plinth (y = 2)
    b.fill(sx - 2, 2, 13, sx + 2, 2, 19, 'cut_sandstone');
    // Outstretched front lion paws (z = 17..19, y = 3)
    b.fill(sx - 1, 3, 17, sx - 1, 3, 19, 'sandstone_stairs', { facing: 'north' });
    b.fill(sx + 1, 3, 17, sx + 1, 3, 19, 'sandstone_stairs', { facing: 'north' });
    // Couchant lion body & haunches (z = 13..16, y = 3..4)
    b.fill(sx - 1, 3, 13, sx + 1, 4, 16, 'sandstone');
    b.set(sx, 4, 12, 'sandstone_slab', { half: 'bottom', tip: 'Curled sphinx tail' });
    // Royal Nemes Striped Headdress & Pharaoh Head (z = 15..17, y = 5..7)
    b.fill(sx - 2, 5, 15, sx + 2, 6, 16, 'red_terracotta'); // flared striped nemes lappets!
    b.fill(sx - 1, 5, 15, sx + 1, 6, 17, 'cut_sandstone'); // sculpted face
    b.set(sx - 2, 6, 16, 'gold_block');
    b.set(sx + 2, 6, 16, 'gold_block');
    b.fill(sx - 1, 7, 15, sx + 1, 7, 16, 'gold_block'); // golden uraeus cobra crown!
  }

  // 2) Recessed Frontal Pylon Portal projecting from South face of Pyramid (x = -4..4, z = 12..15, y = 2..8)
  b.fill(-4, 2, 12, 4, 8, 15, 'cut_sandstone');
  b.hollowBox(-4, 7, 12, 4, 7, 15, 'red_terracotta');
  for (let x = -4; x <= 4; x++) {
    b.set(x, 8, 15, x % 2 === 0 ? 'gold_block' : 'sandstone_stairs', { facing: 'north', half: 'top' });
  }
  // Deeply recessed colonnaded portal vestibule (x = -2..2, z = 11..15, y = 2..6)
  b.clear(-2, 2, 11, 2, 5, 15);
  for (let y = 2; y <= 5; y++) {
    b.set(-2, y, 15, 'quartz_pillar', { axis: 'y' });
    b.set(2, y, 15, 'quartz_pillar', { axis: 'y' });
  }
  b.set(0, 6, 15, 'gold_block');

  // 3) Interior Load-Bearing Hypostyle Columns inside the Pyramid Survival Hall (y = 2..8)
  for (const cx of [-6, 6]) {
    for (const cz of [-6, 4]) {
      for (let y = 2; y <= 8; y++) {
        b.set(cx, y, cz, y === 8 ? 'gold_block' : 'quartz_pillar', { axis: 'y' });
      }
    }
  }

  // --- PHASE 4: True 6-Tier Four-Sided Stair-Stepped Pyramid Shell & Red-Terracotta Friezes ---
  b.phase(4);
  // 6 distinct stepped Djoser tiers (each tier 3 blocks tall: 2-block battered riser + stair/slab step ledge!)
  // Hollow interior volume preserved inside x,z = -10..10 up to y = 9!
  const tiers: { half: number; yStart: number; yEnd: number }[] = [
    { half: 14, yStart: 2, yEnd: 4 },
    { half: 12, yStart: 5, yEnd: 7 },
    { half: 10, yStart: 8, yEnd: 10 },
    { half: 8, yStart: 11, yEnd: 13 },
    { half: 5, yStart: 14, yEnd: 16 },
    { half: 3, yStart: 17, yEnd: 18 },
  ];

  for (const t of tiers) {
    const h = t.half;
    for (let y = t.yStart; y <= t.yEnd; y++) {
      const isBand = y === t.yStart + 1;
      const isTop = y === t.yEnd;
      for (let x = -h; x <= h; x++) {
        for (let z = -h; z <= h; z++) {
          const cheb = Math.max(Math.abs(x), Math.abs(z));
          // Keep interior room hollow for tiers 1..3; upper tiers form vaulted stepped ceiling
          const minShell = y <= 9 ? h - 1 : h - 2;
          if (cheb < minShell) continue;
          // Preserve frontal portal corridor at z >= 10, |x| <= 2, y <= 6
          if (z >= 10 && Math.abs(x) <= 2 && y <= 6) continue;

          if (isTop && cheb === h) {
            // Crisp stair/slab step coping around all 4 sides!
            let facing: BlockFacing = 'north';
            if (z === h) facing = 'north';
            else if (z === -h) facing = 'south';
            else if (x === h) facing = 'west';
            else facing = 'east';
            const isCorner = Math.abs(x) === h && Math.abs(z) === h;
            b.set(
              x,
              y,
              z,
              isCorner ? 'sandstone_slab' : 'sandstone_stairs',
              isCorner ? { half: 'bottom' } : { facing },
            );
          } else {
            const mat = isBand
              ? (x + z) % 3 === 0
                ? 'terracotta'
                : 'red_terracotta'
              : 'cut_sandstone';
            b.set(x, y, z, mat);
          }
        }
      }
    }
  }

  // Golden Sun Capstone & Amber Glass Skylight Oculus at Summit (y = 19..21)
  b.fill(-2, 19, -2, 2, 19, 2, 'gold_block');
  b.fill(-1, 20, -1, 1, 20, 1, 'gold_block');
  b.set(0, 21, 0, 'sea_lantern');
  // Open central oculus shaft from skylight into the survival hall ceiling!
  b.set(0, 19, 0, 'amber_glass');
  b.set(0, 20, 0, 'amber_glass');

  // --- PHASE 5: Twin Pharaoh Obelisks, Avenue Braziers & Desert Planters ---
  b.phase(5);
  for (const ox of [-12, 12]) {
    b.fill(ox - 1, 2, 17, ox + 1, 2, 19, 'cut_sandstone');
    for (let y = 3; y <= 10; y++) {
      b.set(ox, y, 18, y === 6 ? 'red_terracotta' : y >= 9 ? 'gold_block' : 'cut_sandstone');
    }
    b.set(ox, 11, 18, 'sandstone_slab', { half: 'bottom' });
  }
  // Avenue torch braziers & flowering oasis urns
  for (const bx of [-4, 4]) {
    b.set(bx, 2, 18, 'cut_sandstone');
    b.set(bx, 3, 18, 'campfire');
    b.set(bx, 2, 15, 'terracotta');
    b.set(bx, 3, 15, 'azalea_leaves');
  }

  // --- PHASE 6: Lit Subterranean Pharaoh Sarcophagus & Complete Starter Survival Base ---
  b.phase(6);
  // 1) Subterranean Tomb Chamber (floor is y = -2, furnishings sit at y = -1..0!)
  for (let x = -3; x <= 3; x++) {
    for (let z = -6; z <= -1; z++) {
      b.setIfEmpty(x, -1, z, 'carpet_gold');
    }
  }
  // Sculpted Golden Pharaoh Sarcophagus at (x = -1..1, z = -5..-3, y = -1..0)
  b.fill(-1, -1, -5, 1, -1, -3, 'gold_block');
  b.set(0, 0, -5, 'gold_block', { tip: 'Pharaoh golden burial mask' });
  b.set(0, 0, -4, 'red_terracotta');
  b.set(0, 0, -3, 'quartz_slab', { half: 'bottom' });
  // Canopic treasure chests & glowing soul/amber tomb lanterns
  b.set(-5, -1, -6, 'chest', { facing: 'south' });
  b.set(5, -1, -6, 'chest', { facing: 'south' });
  b.set(-6, -1, -3, 'barrel');
  b.set(6, -1, -3, 'barrel');
  for (const [lx, lz] of [
    [-6, -6],
    [6, -6],
    [-6, 3],
    [6, 3],
  ]) {
    b.set(lx, 0, lz, 'soul_lantern', { half: 'top' });
  }
  b.set(-2, 0, -7, 'banner_gold', { facing: 'south' });
  b.set(2, 0, -7, 'banner_gold', { facing: 'south' });

  // 2) Main Ground-Floor Practical Starter Survival Hall (y = 2)
  b.set(-8, 2, -8, 'bed_red', { facing: 'north' });
  b.set(-7, 2, -8, 'barrel');
  b.set(-8, 2, -4, 'crafting_table');
  b.set(-8, 2, -3, 'furnace', { facing: 'east' });
  b.set(-8, 2, -2, 'blast_furnace', { facing: 'east' });
  b.set(-8, 2, -1, 'anvil');
  // Enchanting & bookshelf corner on East side
  b.set(7, 2, -6, 'enchanting_table');
  b.set(8, 2, -7, 'bookshelf');
  b.set(8, 3, -7, 'bookshelf');
  b.set(8, 2, -5, 'bookshelf');
  b.set(8, 2, 1, 'chest', { facing: 'west' });
  b.set(8, 2, 2, 'chest', { facing: 'west' });
  // Hanging hall lanterns
  for (const [lx, lz] of [
    [-4, -3],
    [4, -3],
    [-4, 4],
    [4, 4],
  ]) {
    b.set(lx, 7, lz, 'chain');
    b.set(lx, 6, lz, 'lantern', { half: 'top' });
  }

  return b;
}

// ============================================================================
// 9. BRICTORA HORNED-CREST VIKING GREAT HALL (bric3_horned_viking_hall)
// Cross-winged Norse longhouse elevated atop a grand cobbled-deepslate
// staircase plinth with sweeping saddle roofs crowned by a giant sculpted
// Viking horned-helmet crest!
// ============================================================================
function buildHornedVikingHall(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'cobbled_deepslate',
    foundationStair: 'deepslate_stairs',
    foundationSlab: 'deepslate_slab',
    wall: 'spruce_planks',
    wallAlt: 'stripped_spruce_log',
    trim: 'dark_oak_planks',
    pillar: 'dark_oak_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks',
    roofTrimStair: 'spruce_stairs',
    roofTrimSlab: 'spruce_slab',
    floor: 'spruce_planks',
    accent: 'stone_bricks',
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

  // --- PHASE 1: Snowy Nordic Crag & Grand Cobbled-Deepslate Plinth ---
  b.phase(1);
  for (let x = -18; x <= 18; x++) {
    for (let z = -15; z <= 17; z++) {
      const d = Math.sqrt(x * x * 0.85 + z * z);
      if (d <= 18.5) {
        b.set(x, 0, z, rng.chance(0.28) ? 'cobbled_deepslate' : 'snow_block');
      }
    }
  }
  // Elevated cross-winged cobbled-deepslate foundation plinth (y = 1..4)
  for (let y = 1; y <= 4; y++) {
    const mainX = 14;
    const mainZ = 7;
    for (let x = -mainX; x <= mainX; x++) {
      for (let z = -mainZ; z <= mainZ; z++) {
        b.set(x, y, z, rng.chance(0.32) ? 'deepslate_bricks' : 'cobbled_deepslate', { role: 'foundation' });
      }
    }
    // Transept cross-wing plinth (x = -6..6, z = -11..11)
    for (let x = -6; x <= 6; x++) {
      for (let z = -11; z <= 11; z++) {
        b.set(x, y, z, rng.chance(0.3) ? 'deepslate_bricks' : 'cobbled_deepslate', { role: 'foundation' });
      }
    }
  }
  // Grand frontal cobbled-deepslate staircase climbing South plinth face (z = 16 -> 12, y = 1..4)
  for (let step = 0; step < 4; step++) {
    const y = 1 + step;
    const z = 15 - step;
    for (let x = -4; x <= 4; x++) {
      if (Math.abs(x) === 4) {
        b.fill(x, 1, z, x, y + 1, z, 'deepslate_bricks');
      } else {
        b.fill(x, 1, z, x, y - 1, z, 'cobbled_deepslate');
        b.set(x, y, z, 'deepslate_stairs', { facing: 'north' });
      }
    }
  }

  // --- PHASE 2: Great Hall Plank Deck, Mezzanine Balconies & Hearth Pit ---
  b.phase(2);
  b.fill(-12, 4, -6, 12, 4, 6, 'spruce_planks', { role: 'floor' });
  b.fill(-5, 4, -10, 5, 4, 10, 'spruce_planks', { role: 'floor' });
  // Central stone long-hearth border in main floor (x = -3..3, z = -1..1)
  b.fill(-3, 4, -1, 3, 4, 1, 'deepslate_tiles', { role: 'floor' });
  b.fill(-2, 4, 0, 2, 4, 0, 'cobbled_deepslate', { role: 'floor' });
  // Upper warrior loft galleries at East & West ends (y = 9)
  b.fill(-12, 9, -5, -8, 9, 5, 'dark_oak_planks', { role: 'floor' });
  b.fill(8, 9, -5, 12, 9, 5, 'dark_oak_planks', { role: 'floor' });
  // Ladders up to both warrior lofts
  for (let y = 5; y <= 9; y++) {
    b.set(-8, y, -4, 'ladder', { facing: 'east' });
    b.set(8, y, -4, 'ladder', { facing: 'west' });
  }

  // --- PHASE 3: Cross-Winged Norse Timber Stave Walls & Entrance Portico ---
  b.phase(3);
  // Main East-West Longhouse body (x = -13..13, z = -6..6, y = 5..10)
  b.texturedWallBox(
    -13,
    5,
    -6,
    13,
    10,
    6,
    'spruce_planks',
    ['stripped_spruce_log', 'dark_oak_planks'],
    'dark_oak_log',
    rng,
    { gradientBase: ['cobbled_deepslate', 'deepslate_bricks'] },
  );
  b.clear(-12, 5, -5, 12, 9, 5);
  // Crossing North-South Transept Hall (x = -5..5, z = -10..10, y = 5..11)
  b.texturedWallBox(
    -5,
    5,
    -10,
    5,
    11,
    10,
    'spruce_planks',
    ['stripped_spruce_log'],
    'dark_oak_log',
    rng,
    { gradientBase: ['cobbled_deepslate'] },
  );
  b.clear(-4, 5, -9, 4, 10, 9);
  // Open up internal crossing intersection so the Great Hall feels cavernous
  b.clear(-5, 5, -5, 5, 10, 5);
  // Structural heavy stave corner columns
  for (const px of [-13, -5, 5, 13]) {
    for (const pz of [-6, 6]) {
      for (let y = 5; y <= 11; y++) b.set(px, y, pz, 'dark_oak_log', { axis: 'y' });
    }
  }
  // Carved grand double entrance doorway on South transept (x = -1..1, z = 10)
  b.clear(-1, 5, 10, 1, 8, 10);
  b.set(-1, 5, 10, 'wooden_door', { facing: 'south' });
  b.set(1, 5, 10, 'wooden_door', { facing: 'south' });
  b.set(0, 8, 10, 'gold_block');
  // Recessed amber glow windows along both wings
  for (const wx of [-10, -7, 7, 10]) {
    b.recessedWindow(wx, 6, 6, 2, 2, 'x', 'south', { glassBlock: 'amber_glass', withPlanter: false });
    b.recessedWindow(wx, 6, -6, 2, 2, 'x', 'north', { glassBlock: 'amber_glass', withPlanter: false });
  }
  b.recessedWindow(-1, 6, -10, 3, 3, 'x', 'north', { glassBlock: 'amber_glass', withPlanter: false });

  // --- PHASE 4: Sweeping Norse Saddle Roofs & Giant Sculpted Viking Horned-Helmet Crest! ---
  b.phase(4);
  // Main East-West Sweeping Saddle Roof (x = -14..14, z = -7..7, y = 10..17)
  for (let s = -1; s <= 6; s++) {
    const y = 10 + Math.max(0, s) + (s >= 4 ? s - 3 : 0);
    const zA = -6 + s;
    const zB = 6 - s;
    if (zA > zB) break;
    for (let x = -14; x <= 14; x++) {
      const isTrim = Math.abs(x) === 14;
      const mat = isTrim ? 'spruce_stairs' : 'deepslate_stairs';
      b.set(x, y, zA, mat, { facing: 'south' });
      b.set(x, y, zB, mat, { facing: 'north' });
      if (s >= 0 && Math.abs(x) === 13) {
        for (let gz = zA + 1; gz < zB; gz++) b.set(x, y, gz, 'spruce_planks');
      }
      // Snow dusting patches on north/outer slopes
      if (s >= 1 && s <= 3 && !isTrim && rng.chance(0.28)) {
        b.setIfEmpty(x, y + 1, zA, 'deepslate_slab', { half: 'bottom' });
      }
    }
  }
  // Steep Crossing North-South Saddle Roof (x = -6..6, z = -11..11, y = 11..18)
  for (let s = -1; s <= 5; s++) {
    const y = 11 + Math.max(0, s) + (s >= 3 ? s - 2 : 0);
    const xA = -5 + s;
    const xB = 5 - s;
    if (xA > xB) break;
    for (let z = -11; z <= 11; z++) {
      const isTrim = Math.abs(z) === 11;
      const mat = isTrim ? 'spruce_stairs' : 'deepslate_stairs';
      b.set(xA, y, z, mat, { facing: 'east' });
      b.set(xB, y, z, mat, { facing: 'west' });
      if (s >= 0 && Math.abs(z) === 10) {
        for (let gx = xA + 1; gx < xB; gx++) b.set(gx, y, z, 'spruce_planks');
      }
    }
  }
  // Carved timber dragon-head ridge finials on East/West/North gable peaks
  for (const [fx, fz] of [
    [-15, 0],
    [15, 0],
    [0, -12],
  ]) {
    b.set(fx, 19, fz, 'dark_oak_log', { axis: 'y' });
    b.set(fx, 20, fz, 'gold_block');
    b.set(fx, 21, fz, 'spruce_slab', { half: 'bottom' });
  }

  // GIANT SCULPTED VIKING HORNED-HELMET CREST crowning the Crossing Ridge (y = 19..28)!
  // Helmet Iron & Gold Dome (x = -4..4, z = -3..3, y = 19..24)
  for (let y = 19; y <= 24; y++) {
    const r = y === 19 ? 4.2 : y === 20 ? 4.0 : y === 21 ? 3.5 : y === 22 ? 2.9 : y === 23 ? 2.1 : 1.1;
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.sqrt(dx * dx + dz * dz * 1.15);
        if (d <= r && (y >= 23 || d >= r - 1.25)) {
          const isGoldBand = y === 19 || dx === 0 || (dz === 3 && y === 20);
          b.set(dx, y, dz, isGoldBand ? 'gold_block' : 'iron_block', {
            tip: 'Giant sculpted Viking iron helmet crest',
          });
        }
      }
    }
  }
  // Front T-shape Viking nasal guard on South face of helmet (z = 4, y = 19..22)
  b.set(0, 19, 4, 'gold_block');
  b.set(0, 20, 4, 'gold_block');
  b.set(0, 21, 4, 'gold_block');
  b.set(-1, 21, 4, 'iron_block');
  b.set(1, 21, 4, 'iron_block');
  // Twin Giant Sweeping Ivory-Bone Curved Viking Horns (x = ±4 -> ±10, y = 21 -> 29)!
  for (const side of [-1, 1] as const) {
    const steps = 11;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const hx = Math.round(side * (4 + t * 5.8 - Math.pow(t, 2.2) * 1.2));
      const hy = Math.round(21 + Math.pow(t, 1.35) * 8);
      const hz = Math.round(t * 1.2);
      const mat = s <= 1 ? 'gold_block' : s >= 9 ? 'quartz_block' : s % 3 === 0 ? 'diorite' : 'bone_block';
      b.set(hx, hy, hz, mat);
      if (s <= 6) {
        b.set(hx, hy + 1, hz, mat);
        b.set(hx, hy, hz + 1, mat);
      }
    }
  }

  // --- PHASE 5: Round Timber Shields, Blazing Hearth Braziers, Pines & Banners ---
  b.phase(5);
  // Decorative Norse round shields along the South & North plinth walls
  for (const sx of [-11, -8, 8, 11]) {
    b.set(sx, 7, 7, sx % 2 === 0 ? 'gold_block' : 'red_terracotta');
    b.set(sx, 7, -7, sx % 2 === 0 ? 'red_terracotta' : 'gold_block');
  }
  // Grand flanking staircase braziers & banners
  for (const side of [-4, 4]) {
    b.set(side, 6, 12, 'deepslate_bricks');
    b.set(side, 7, 12, 'campfire');
    b.set(side, 2, 16, 'cobbled_deepslate');
    b.set(side, 3, 16, 'campfire');
    b.set(side, 9, 11, 'banner_red', { facing: 'south' });
  }
  // Snow-dusted Nordic pines framing the hall
  b.tree(-15, 0, -10, 6, 'spruce_leaves', 'spruce');
  b.tree(15, 0, -9, 7, 'spruce_leaves', 'spruce');
  b.tree(-15, 0, 10, 5, 'spruce_leaves', 'spruce');
  b.tree(15, 0, 10, 5, 'spruce_leaves', 'spruce');

  // --- PHASE 6: Roaring Mead-Hall Hearth, Jarl Throne, Long Banquet Tables & Barrels ---
  b.phase(6);
  // Roaring central long-hearth fire pit
  b.set(-1, 5, 0, 'campfire');
  b.set(0, 5, 0, 'campfire');
  b.set(1, 5, 0, 'campfire');
  // Crimson woven aisle carpet & Jarl throne at North crossing end
  for (let z = 3; z <= 8; z++) b.set(0, 5, z, 'carpet_red');
  b.set(0, 5, -8, 'spruce_stairs', { facing: 'south' });
  b.set(-1, 5, -8, 'gold_block');
  b.set(1, 5, -8, 'gold_block');
  b.set(0, 7, -9, 'banner_gold', { facing: 'south' });
  // Long Mead-Hall banquet tables & benches along East & West wings
  for (const x of [-10, -9, -8, -7, 7, 8, 9, 10]) {
    b.set(x, 5, -3, 'table');
    b.set(x, 5, 3, 'table');
    b.set(x, 5, -4, 'chair', { facing: 'south' });
    b.set(x, 5, 4, 'chair', { facing: 'north' });
  }
  // Mead barrels, chests, anvil & warrior beds in upper lofts
  b.set(-11, 5, -1, 'barrel');
  b.set(-11, 5, 1, 'chest', { facing: 'east' });
  b.set(11, 5, -1, 'anvil');
  b.set(11, 5, 1, 'crafting_table');
  b.set(-11, 10, -3, 'bed_red', { facing: 'west' });
  b.set(11, 10, -3, 'bed_red', { facing: 'east' });
  // Hanging hall chandelier lanterns
  for (const lx of [-6, 0, 6]) {
    b.set(lx, 12, 0, 'chain');
    b.set(lx, 11, 0, 'chain');
    b.set(lx, 10, 0, 'lantern', { half: 'top' });
  }

  return b;
}

// ============================================================================
// 10. BRICTORA FIVE-TIER PRISMARINE PAGODA (bric3_five_tier_pagoda)
// Tall 5-tiered tapering square pagoda tower on a stone terrace with
// dark-prismarine upturned corner eaves, spruce post-and-beam framing,
// central pillar, and tall dark finial!
// ============================================================================
function buildFiveTierPagoda(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'stone_bricks',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'white_terracotta',
    wallAlt: 'diorite',
    trim: 'spruce_planks',
    pillar: 'spruce_log',
    roof: 'prismarine_bricks',
    roofStair: 'warped_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'deepslate_tiles',
    roofTrimStair: 'deepslate_stairs',
    roofTrimSlab: 'deepslate_slab',
    floor: 'spruce_planks',
    accent: 'gold_block',
    glass: 'amber_glass',
    fence: 'spruce_fence',
    path: 'cobblestone',
    foliage: 'cherry_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_red',
    ground: 'grass_block',
  });

  // --- PHASE 1: Cherry-Grove Pond Court & Balustraded Stone Terrace ---
  b.phase(1);
  for (let x = -16; x <= 16; x++) {
    for (let z = -16; z <= 16; z++) {
      b.set(x, 0, z, rng.chance(0.25) ? 'moss_block' : 'grass_block');
    }
  }
  // Shallow koi water border on South-West & South-East corners
  b.fill(-14, 0, 11, -6, 0, 14, 'water');
  b.fill(6, 0, 11, 14, 0, 14, 'water');
  b.set(-10, 1, 12, 'lily_pad');
  b.set(10, 1, 13, 'lily_pad');

  // Raised 2-tier Stone-Brick Pagoda Terrace (x,z = -10..10, y = 1..2)
  b.fill(-10, 1, -10, 10, 1, 10, 'stone_bricks', { role: 'foundation' });
  b.fill(-9, 2, -9, 9, 2, 9, 'cracked_stone_bricks', { role: 'foundation' });
  // Four cardinal stone access stairs
  for (let w = -2; w <= 2; w++) {
    b.set(w, 1, 11, 'stone_brick_stairs', { facing: 'north' });
    b.set(w, 2, 10, 'stone_brick_stairs', { facing: 'north' });
    b.set(w, 1, -11, 'stone_brick_stairs', { facing: 'south' });
    b.set(w, 2, -10, 'stone_brick_stairs', { facing: 'south' });
  }

  // --- PHASE 2: Terrace Balustrades & 5-Tier Interior Floors ---
  b.phase(2);
  // Low stone terrace balustrade around outer edge
  for (let i = -9; i <= 9; i++) {
    if (Math.abs(i) <= 2) continue;
    b.set(i, 3, 9, 'stone_wall');
    b.set(i, 3, -9, 'stone_wall');
    b.set(-9, 3, i, 'stone_wall');
    b.set(9, 3, i, 'stone_wall');
  }
  const tierDefs = [
    { half: 6, yFloor: 2, wallH: 4, yEave: 7, flare: 3 },
    { half: 5, yFloor: 8, wallH: 3, yEave: 12, flare: 3 },
    { half: 4, yFloor: 13, wallH: 3, yEave: 17, flare: 3 },
    { half: 3, yFloor: 18, wallH: 3, yEave: 22, flare: 2 },
    { half: 2, yFloor: 23, wallH: 3, yEave: 27, flare: 2 },
  ];
  for (const t of tierDefs) {
    b.fill(-t.half, t.yFloor, -t.half, t.half, t.yFloor, t.half, 'spruce_planks', { role: 'floor' });
  }

  // --- PHASE 3: Continuous Central Heart-Pillar (Shinbashira) & 5 Post-and-Beam Tiers ---
  b.phase(3);
  // Iconic Japanese continuous central cedar pillar running from stone base straight into the finial!
  for (let y = 3; y <= 34; y++) {
    b.set(0, y, 0, y <= 28 ? 'spruce_log' : 'dark_oak_log', { axis: 'y', tip: 'Central shinbashira heart-pillar' });
  }
  // Internal ladder ascending alongside central pillar
  for (let y = 3; y <= 26; y++) {
    b.set(0, y, 1, 'ladder', { facing: 'south' });
  }

  for (let ti = 0; ti < tierDefs.length; ti++) {
    const t = tierDefs[ti];
    const h = t.half;
    const yStart = t.yFloor + 1;
    const yEnd = t.yFloor + t.wallH;

    // White plaster walls recessed between spruce post-and-beam framing
    for (let y = yStart; y <= yEnd; y++) {
      for (let x = -h; x <= h; x++) {
        for (let z = -h; z <= h; z++) {
          if (Math.abs(x) !== h && Math.abs(z) !== h) continue;
          const isCorner = Math.abs(x) === h && Math.abs(z) === h;
          const isMidPost =
            (x === 0 && Math.abs(z) === h) || (z === 0 && Math.abs(x) === h);
          if (isCorner || (ti <= 2 && isMidPost)) {
            b.set(x, y, z, 'spruce_log', { axis: 'y' });
          } else if (y === yStart + 1 && (Math.abs(x) === 1 || Math.abs(z) === 1) && h >= 3) {
            b.set(x, y, z, 'amber_glass');
          } else if (y === yEnd) {
            b.set(x, y, z, 'spruce_planks');
          } else {
            b.set(x, y, z, (x + z) % 2 === 0 ? 'diorite' : 'white_terracotta');
          }
        }
      }
    }
    // Spruce railing balconies encircling tiers 2..5
    if (ti >= 1) {
      const rh = h + 1;
      for (let i = -rh; i <= rh; i++) {
        b.set(i, yStart, rh, 'spruce_fence');
        b.set(i, yStart, -rh, 'spruce_fence');
        b.set(-rh, yStart, i, 'spruce_fence');
        b.set(rh, yStart, i, 'spruce_fence');
      }
    }
    // Ground-floor double wooden shrine doorway
    if (ti === 0) {
      b.clear(-1, 3, h, 1, 5, h);
      b.set(0, 3, h, 'wooden_door', { facing: 'south' });
      b.set(-2, 4, h + 1, 'lantern', { half: 'top' });
      b.set(2, 4, h + 1, 'lantern', { half: 'top' });
    }
  }

  // --- PHASE 4: Five Upturned Dark-Prismarine & Copper Eaves + Tall Sorin Finial ---
  b.phase(4);
  for (let ti = 0; ti < tierDefs.length; ti++) {
    const t = tierDefs[ti];
    const outer = t.half + t.flare;
    const mid = t.half + Math.max(1, t.flare - 1);

    // Outer flared upturned eave skirt (dark prismarine / warped / copper)
    for (let x = -outer; x <= outer; x++) {
      for (let z = -outer; z <= outer; z++) {
        const cheb = Math.max(Math.abs(x), Math.abs(z));
        if (cheb === outer) {
          const isCorner = Math.abs(x) === outer && Math.abs(z) === outer;
          const isTip = Math.abs(x) >= outer - 1 && Math.abs(z) >= outer - 1;
          b.set(x, t.yEave, z, isCorner ? 'deepslate_tiles' : 'copper_slab', {
            half: isCorner ? undefined : 'bottom',
          });
          if (isTip) {
            b.set(x, t.yEave + 1, z, isCorner ? 'deepslate_slab' : 'warped_stairs', {
              half: 'bottom',
              facing: x < 0 ? 'east' : 'west',
              tip: 'Upturned pagoda dragon-tail eave corner',
            });
          }
          // Hanging wind-bell corner lanterns on outer eaves!
          if (isCorner && ti <= 3) {
            b.set(x, t.yEave - 1, z, 'lantern', { half: 'top' });
          }
        } else if (cheb === mid) {
          const mat = ti === 4 ? 'deepslate_tiles' : 'prismarine_bricks';
          b.set(x, t.yEave + 1, z, mat);
        } else if (cheb === t.half + 1 && t.flare >= 2) {
          b.set(x, t.yEave + 2, z, 'prismarine_bricks');
        }
      }
    }
    // Top cap pyramid directly above tier 5 eave (y = 29..31)
    if (ti === 4) {
      b.fill(-2, 29, -2, 2, 29, 2, 'prismarine_bricks');
      b.fill(-1, 30, -1, 1, 30, 1, 'deepslate_tiles');
      b.set(0, 31, 0, 'copper_block');
    }
  }
  // Towering Dark-Iron & Gold 9-Ring Sorin Finial Spire (y = 32..42)
  for (let y = 32; y <= 41; y++) {
    b.set(0, y, 0, y % 2 === 0 ? 'deepslate_tiles' : 'gold_block');
    if (y === 34 || y === 36 || y === 38) {
      b.set(-1, y, 0, 'iron_bars');
      b.set(1, y, 0, 'iron_bars');
      b.set(0, y, -1, 'iron_bars');
      b.set(0, y, 1, 'iron_bars');
    }
  }
  b.set(0, 42, 0, 'iron_bars');

  // --- PHASE 5: Cherry Blossom Garden, Stone Lanterns & Stepping Stones ---
  b.phase(5);
  b.tree(-13, 0, -11, 5, 'cherry_leaves', 'cherry');
  b.tree(13, 0, -11, 6, 'cherry_leaves', 'cherry');
  b.tree(-13, 0, 5, 4, 'cherry_leaves', 'cherry');
  b.tree(13, 0, 6, 5, 'cherry_leaves', 'cherry');
  for (const [lx, lz] of [
    [-4, 12],
    [4, 12],
    [-4, -12],
    [4, -12],
  ]) {
    b.set(lx, 1, lz, 'stone_wall');
    b.set(lx, 2, lz, 'lantern');
    b.set(lx, 3, lz, 'stone_brick_slab', { half: 'bottom' });
  }
  for (let z = 12; z <= 15; z++) {
    b.set(0, 0, z, 'cobblestone');
    b.set(-1, 0, z, 'gravel');
    b.set(1, 0, z, 'gravel');
  }

  // --- PHASE 6: Ground Shrine Altar, Tea Floor & Upper Meditation Rooms ---
  b.phase(6);
  for (let x = -3; x <= 3; x++) {
    for (let z = -3; z <= 4; z++) b.setIfEmpty(x, 3, z, 'carpet_red');
  }
  b.set(0, 3, -4, 'enchanting_table');
  b.set(-3, 3, -4, 'bookshelf');
  b.set(3, 3, -4, 'bookshelf');
  b.set(-4, 3, 2, 'chest', { facing: 'east' });
  b.set(4, 3, 2, 'barrel');
  b.set(-2, 5, -5, 'banner_gold', { facing: 'south' });
  b.set(2, 5, -5, 'banner_gold', { facing: 'south' });
  // Tier 2 & 3 meditation chambers
  b.set(-3, 9, -2, 'table');
  b.set(3, 9, -2, 'lantern');
  b.set(-2, 14, -2, 'bookshelf');
  b.set(2, 14, -2, 'cauldron');
  b.set(1, 24, -1, 'soul_lantern');

  return b;
}

// ============================================================================
// 11. BRICTORA CHARCOAL & CRIMSON CRUCIFORM MINSTER
//     (bric3_crimson_gothic_minster)
// Latin-cross dark deepslate-brick Gothic cathedral contrasted with deep
// crimson red-nether-brick pitched nave & transept roofs, twin needle spires,
// and side buttresses!
// ============================================================================
function buildCrimsonGothicMinster(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'deepslate_bricks',
    foundationStair: 'deepslate_stairs',
    foundationSlab: 'deepslate_slab',
    wall: 'deepslate_bricks',
    wallAlt: 'blackstone_bricks',
    trim: 'cobbled_deepslate',
    pillar: 'basalt_pillar',
    roof: 'nether_bricks',
    roofStair: 'red_nether_stairs',
    roofSlab: 'crimson_slab',
    roofTrim: 'crimson_planks',
    roofTrimStair: 'crimson_stairs',
    roofTrimSlab: 'crimson_slab',
    floor: 'deepslate_tiles',
    accent: 'red_terracotta',
    glass: 'amber_glass',
    fence: 'iron_bars',
    path: 'cobbled_deepslate',
    foliage: 'spruce_leaves',
    light: 'soul_lantern',
    carpet: 'carpet_red',
    ground: 'grass_block',
  });

  // --- PHASE 1: Latin-Cross Deepslate Foundation & Flying-Buttress Footings ---
  b.phase(1);
  // Broad churchyard pad (x = -17..17, z = -19..18)
  for (let x = -17; x <= 17; x++) {
    for (let z = -19; z <= 18; z++) {
      b.set(x, 0, z, rng.chance(0.32) ? 'moss_block' : 'grass_block');
    }
  }
  // Nave foundation (x = -7..7, z = -14..14, y = 1..2)
  b.fill(-7, 1, -14, 7, 2, 14, 'deepslate_bricks', { role: 'foundation' });
  // Transept cross-arms foundation (x = -13..13, z = -4..4, y = 1..2)
  b.fill(-13, 1, -4, 13, 2, 4, 'deepslate_bricks', { role: 'foundation' });
  // West facade twin-tower footings (x = -8..-4 & 4..8, z = 11..15)
  b.fill(-8, 1, 11, -4, 2, 15, 'blackstone_bricks');
  b.fill(4, 1, 11, 8, 2, 15, 'blackstone_bricks');
  // Grand entry stairs on South/West front (z = 15..16)
  for (let x = -3; x <= 3; x++) {
    b.set(x, 1, 16, 'deepslate_stairs', { facing: 'north' });
    b.set(x, 2, 15, 'deepslate_stairs', { facing: 'north' });
  }

  // --- PHASE 2: Vaulted Checkered Nave Floor & Raised Chancel Altar Platform ---
  b.phase(2);
  for (let x = -6; x <= 6; x++) {
    for (let z = -13; z <= 13; z++) {
      b.set(x, 2, z, (x + z) % 2 === 0 ? 'deepslate_tiles' : 'blackstone_bricks', { role: 'floor' });
    }
  }
  for (let x = -12; x <= 12; x++) {
    for (let z = -3; z <= 3; z++) {
      b.set(x, 2, z, (x + z) % 2 === 0 ? 'deepslate_tiles' : 'blackstone_bricks', { role: 'floor' });
    }
  }
  // Raised North High-Altar Chancel steps (z = -13..-8)
  b.fill(-5, 3, -13, 5, 3, -9, 'blackstone_bricks', { role: 'floor' });
  for (let x = -4; x <= 4; x++) b.set(x, 3, -8, 'deepslate_stairs', { facing: 'north' });

  // --- PHASE 3: Charcoal Deepslate Cruciform Walls, Rose Window, Buttresses & Twin Towers ---
  b.phase(3);
  // Nave walls (x = -6..6, z = -13..13, y = 3..14)
  b.hollowBox(-6, 3, -13, 6, 14, 13, 'deepslate_bricks');
  // Transept cross-arm walls (x = -12..12, z = -3..3, y = 3..14)
  b.hollowBox(-12, 3, -3, 12, 14, 3, 'deepslate_bricks');
  // Clear unified cruciform interior crossing
  b.clear(-5, 3, -12, 5, 13, 12);
  b.clear(-11, 3, -2, 11, 13, 2);

  // Tall amber stained-glass lancets along Nave & Transept walls
  for (const lz of [-10, -7, 7, 10]) {
    for (let y = 5; y <= 11; y++) {
      b.set(-6, y, lz, 'amber_glass');
      b.set(6, y, lz, 'amber_glass');
    }
  }
  // Transept end rose-diamond amber windows (x = ±12, z = 0)
  for (const sx of [-12, 12]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dy) + Math.abs(dz) <= 2) {
          b.set(sx, 9 + dy, dz, dy === 0 && dz === 0 ? 'glowstone' : 'amber_glass');
        }
      }
    }
  }
  // Grand Front Entrance Portal & Circular Amber Rose Window on South/West Facade (z = 13)
  b.clear(-2, 3, 13, 2, 7, 13);
  b.set(-2, 7, 13, 'deepslate_stairs', { facing: 'east', half: 'top' });
  b.set(2, 7, 13, 'deepslate_stairs', { facing: 'west', half: 'top' });
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      if (Math.abs(dx) + Math.abs(dy) <= 2) {
        b.set(dx, 11 + dy, 13, dx === 0 && dy === 0 ? 'glowstone' : 'amber_glass');
      }
    }
  }

  // Side Flying Buttresses & Pinnacle Spires along Nave bays (z = -11, -7, 7, 10)
  for (const bz of [-11, -7, 7]) {
    for (const side of [-1, 1] as const) {
      // Outer buttress pier at x = ±9
      for (let y = 1; y <= 12; y++) {
        b.set(side * 9, y, bz, y === 12 ? 'cobbled_deepslate' : 'blackstone_bricks');
      }
      b.set(side * 9, 13, bz, 'deepslate_slab', { half: 'bottom' });
      b.set(side * 9, 14, bz, 'iron_bars');
      // Flying stone arch connecting pier to nave upper clerestory
      b.set(side * 8, 9, bz, 'deepslate_stairs', { facing: side > 0 ? 'west' : 'east', half: 'top' });
      b.set(side * 7, 10, bz, 'deepslate_bricks');
      b.set(side * 8, 11, bz, 'deepslate_slab', { half: 'bottom' });
    }
  }

  // Twin Soaring West-Facade Bell Towers (x = -8..-4 & 4..8, z = 11..15, y = 3..25)
  for (const tx1 of [-8, 4]) {
    const tx2 = tx1 + 4;
    const tcx = tx1 + 2;
    b.hollowBox(tx1, 3, 11, tx2, 25, 15, 'deepslate_bricks');
    b.pillars(tx1, 3, 11, tx2, 25, 15, 'basalt_pillar');
    // Belfry louvre openings near top (y = 20..23)
    for (let y = 20; y <= 23; y++) {
      b.set(tcx, y, 15, 'iron_bars');
      b.set(tcx, y, 11, 'iron_bars');
      b.set(tx1 < 0 ? tx1 : tx2, y, 13, 'iron_bars');
    }
  }

  // --- PHASE 4: Deep Crimson Red-Nether-Brick Cruciform Roofs, Crossing Fleche & Twin Needle Spires ---
  b.phase(4);
  // Crimson pitched Nave Roof (x = -7..7, z = -14..14, y = 14..21)
  for (let s = -1; s <= 6; s++) {
    const y = 14 + Math.max(0, s);
    const xA = -6 + s;
    const xB = 6 - s;
    if (xA > xB) break;
    for (let z = -14; z <= 14; z++) {
      const mat = s === 6 ? 'crimson_slab' : 'red_nether_stairs';
      if (xA === xB) {
        b.set(xA, y, z, 'crimson_slab', { half: 'bottom' });
      } else {
        b.set(xA, y, z, mat, { facing: 'east' });
        b.set(xB, y, z, mat, { facing: 'west' });
      }
      if (s >= 0 && (z === -13 || z === 13)) {
        for (let gx = xA + 1; gx < xB; gx++) b.set(gx, y, z, 'deepslate_bricks');
      }
    }
  }
  // Crimson pitched Transept Cross-Arm Roof (x = -13..13, z = -4..4, y = 14..18)
  for (let s = -1; s <= 3; s++) {
    const y = 14 + Math.max(0, s);
    const zA = -3 + s;
    const zB = 3 - s;
    if (zA > zB) break;
    for (let x = -13; x <= 13; x++) {
      if (zA === zB) {
        b.set(x, y, zA, 'crimson_slab', { half: 'bottom' });
      } else {
        b.set(x, y, zA, 'red_nether_stairs', { facing: 'south' });
        b.set(x, y, zB, 'red_nether_stairs', { facing: 'north' });
      }
      if (s >= 0 && Math.abs(x) === 12) {
        for (let gz = zA + 1; gz < zB; gz++) b.set(x, y, gz, 'deepslate_bricks');
      }
    }
  }

  // Twin Crimson Needle Spires atop the West Bell Towers (y = 26..40)
  for (const tcx of [-6, 6]) {
    for (let dy = 0; dy <= 14; dy++) {
      const r = dy <= 3 ? 2 : dy <= 7 ? 1 : 0;
      const y = 26 + dy;
      if (r === 0) {
        b.set(tcx, y, 13, dy >= 12 ? 'iron_bars' : 'crimson_planks');
      } else {
        b.cylinder(tcx, y, 13, r + 0.2, 1, dy % 2 === 0 ? 'nether_bricks' : 'red_terracotta', dy < 10);
      }
    }
  }
  // Slender Central Crossing Fleche Spire (cx = 0, cz = 0, y = 21..33)
  for (let y = 21; y <= 33; y++) {
    if (y <= 24) b.cylinder(0, y, 0, 1.3, 1, 'blackstone_bricks');
    else b.set(0, y, 0, y >= 31 ? 'gold_block' : 'nether_bricks');
  }

  // --- PHASE 5: Churchyard Lantern Posts, Dark Pines & Forecourt Path ---
  b.phase(5);
  for (let z = 16; z <= 18; z++) {
    b.fill(-2, 0, z, 2, 0, z, 'cobbled_deepslate');
  }
  b.lanternPost(-4, 0, 17, 3);
  b.lanternPost(4, 0, 17, 3);
  b.tree(-14, 0, -14, 6, 'spruce_leaves', 'spruce');
  b.tree(14, 0, -14, 6, 'spruce_leaves', 'spruce');
  b.tree(-14, 0, 12, 5, 'spruce_leaves', 'spruce');
  b.tree(14, 0, 12, 5, 'spruce_leaves', 'spruce');

  // --- PHASE 6: Cathedral Pews, High Altar, Hanging Chandeliers & Banners ---
  b.phase(6);
  // Central crimson nave carpet
  for (let z = -8; z <= 12; z++) b.set(0, 3, z, 'carpet_red');
  // High Altar on raised North chancel
  b.fill(-2, 4, -11, 2, 4, -10, 'blackstone_bricks');
  b.set(0, 5, -11, 'enchanting_table');
  b.set(-2, 5, -11, 'gold_block');
  b.set(2, 5, -11, 'gold_block');
  b.set(-3, 7, -12, 'banner_red', { facing: 'south' });
  b.set(3, 7, -12, 'banner_red', { facing: 'south' });
  // Oak/Spruce Nave Pews
  for (const pz of [2, 5, 8, 11]) {
    for (const side of [-1, 1] as const) {
      b.set(side * 2, 3, pz, 'spruce_stairs', { facing: 'south' });
      b.set(side * 3, 3, pz, 'spruce_stairs', { facing: 'south' });
      b.set(side * 4, 3, pz, 'spruce_stairs', { facing: 'south' });
    }
  }
  // Dramatic chain-hung soul-lantern chandeliers down the nave
  for (const cz of [-5, 0, 5, 10]) {
    for (let y = 13; y <= 17; y++) b.set(0, y, cz, 'chain');
    b.set(0, 12, cz, 'soul_lantern', { half: 'top' });
  }

  return b;
}

// ============================================================================
// 12. BRICTORA TWIN-ARCH MEDIEVAL RIVER BRIDGE (bric3_twin_arch_river_bridge)
// Slender cambered twin-arch stone masonry span rising over flowing river
// water with central cutwater pier, spruce fence parapets, and elevated
// hanging lantern posts!
// ============================================================================
function buildTwinArchRiverBridge(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'stone_bricks',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'mossy_cobblestone',
    wallAlt: 'cobblestone',
    trim: 'stone_bricks',
    pillar: 'stone_bricks',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'dark_oak_planks',
    floor: 'cobblestone',
    accent: 'mossy_cobblestone',
    glass: 'glass_pane',
    fence: 'spruce_fence',
    path: 'gravel',
    foliage: 'oak_leaves',
    light: 'lantern',
    ground: 'grass_block',
  });

  // --- PHASE 1: Flowing River Channel, Stone Banks & Central Cutwater Pier ---
  b.phase(1);
  // River bed & grassy approaches (x = -19..19, z = -10..10)
  for (let x = -19; x <= 19; x++) {
    for (let z = -10; z <= 10; z++) {
      if (Math.abs(x) <= 13) {
        // Flowing river water channel (y = 0 riverbed, y = 1 water)
        b.set(x, 0, z, rng.chance(0.45) ? 'gravel' : 'mossy_cobblestone');
        b.set(x, 1, z, 'water');
      } else {
        // Gently rising grassy stone riverbanks (y = 0..2)
        b.set(x, 0, z, 'dirt');
        b.set(x, 1, z, rng.chance(0.3) ? 'mossy_cobblestone' : 'grass_block');
        if (Math.abs(x) >= 15) {
          b.set(x, 2, z, Math.abs(z) <= 3 ? 'gravel' : 'grass_block');
        }
      }
    }
  }
  // Central Triangular Cutwater Masonry Pier standing in mid-river (x = -2..2, z = -4..4, y = 0..6)
  for (let y = 0; y <= 6; y++) {
    for (let x = -1; x <= 1; x++) {
      for (let z = -3; z <= 3; z++) {
        const mat = y <= 2 ? 'mossy_cobblestone' : rng.chance(0.28) ? 'cracked_stone_bricks' : 'stone_bricks';
        b.set(x, y, z, mat, { role: 'foundation' });
      }
    }
    // Pointed triangular ice-breaker / cutwater prows jutting North & South!
    b.set(0, y, 4, y <= 2 ? 'mossy_cobblestone' : 'stone_bricks');
    b.set(0, y, -4, y <= 2 ? 'mossy_cobblestone' : 'stone_bricks');
    if (y === 6) {
      b.set(0, 7, 4, 'stone_brick_slab', { half: 'bottom' });
      b.set(0, 7, -4, 'stone_brick_slab', { half: 'bottom' });
    }
  }
  // Bank abutment piers at x = -13..-14 & x = 13..14
  for (const ax of [-14, -13, 13, 14]) {
    b.fill(ax, 0, -3, ax, 3, 3, 'stone_bricks');
  }

  // --- PHASE 2: Slender Cambered Twin-Arch Roadway Deck ---
  b.phase(2);
  // Roadway rises smoothly from y = 2 at banks (|x|=16) up to y = 7 at central cutwater peak (x=0)
  const deckY = (x: number): number => {
    const t = Math.abs(x) / 16;
    return Math.round(7 - t * t * 5);
  };
  for (let x = -17; x <= 17; x++) {
    const y = deckY(x);
    for (let z = -2; z <= 2; z++) {
      const mat = Math.abs(z) === 2 ? 'stone_bricks' : rng.chance(0.3) ? 'gravel' : 'cobblestone';
      b.set(x, y, z, mat, { role: 'floor' });
      if (Math.abs(x) >= 14) {
        for (let fy = 2; fy < y; fy++) b.set(x, fy, z, 'cobblestone');
      }
    }
    // Smooth cobble approach stairs where slope steps by 1
    if (Math.abs(x) === 15 || Math.abs(x) === 12 || Math.abs(x) === 8) {
      for (let z = -1; z <= 1; z++) {
        b.set(x, y, z, 'cobble_stairs', { facing: x < 0 ? 'east' : 'west' });
      }
    }
  }

  // --- PHASE 3: Twin Parabolic Stone-Masonry Arch Ribs & Spandrels ---
  b.phase(3);
  // Left Arch spans x = -13..-1 (center -7); Right Arch spans x = 1..13 (center +7)
  for (const cx of [-7, 7]) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      const u = (x - cx) / 6; // -1..1
      const yArch = Math.round(1.5 + (1 - u * u) * 3.8);
      const yTop = deckY(x);
      for (const zSide of [-2, 2]) {
        // Outer stone voussoir arch ring
        b.set(x, yArch, zSide, (x + yArch) % 2 === 0 ? 'stone_bricks' : 'cracked_stone_bricks');
        // Spandrel masonry filling tightly between arch ring & cambered roadway deck
        for (let y = yArch + 1; y < yTop; y++) {
          b.set(x, y, zSide, y <= 2 ? 'mossy_cobblestone' : 'cobblestone');
        }
      }
      // Cross-ribbed stone arch soffit underside
      for (let z = -1; z <= 1; z++) {
        b.set(x, yArch, z, 'stone_bricks');
      }
    }
  }

  // --- PHASE 4: Central Cutwater Pedestrian Refuge Hood & Small Timber Shrine Canopy ---
  b.phase(4);
  // Slight pedestrian refuge bays expanding North & South over the central cutwater pier
  b.fill(-1, 7, -3, 1, 7, 3, 'stone_bricks');
  // Delicate overhanging spruce-shingle shrine hood over the center bridge crest
  for (const side of [-1, 1] as const) {
    b.set(-1, 8, side * 3, 'spruce_fence');
    b.set(1, 8, side * 3, 'spruce_fence');
    b.set(-1, 9, side * 3, 'spruce_fence');
    b.set(1, 9, side * 3, 'spruce_fence');
    b.set(-1, 10, side * 3, 'spruce_fence');
    b.set(1, 10, side * 3, 'spruce_fence');
  }
  b.fill(-1, 11, -3, 1, 11, -3, 'spruce_slab', { half: 'bottom' });
  b.fill(-1, 11, 3, 1, 11, 3, 'spruce_slab', { half: 'bottom' });
  b.set(0, 11, -3, 'dark_oak_slab', { half: 'bottom' });
  b.set(0, 11, 3, 'dark_oak_slab', { half: 'bottom' });
  b.set(0, 10, -3, 'lantern', { half: 'top' });
  b.set(0, 10, 3, 'lantern', { half: 'top' });

  // --- PHASE 5: Spruce Fence Parapets, Elevated Hanging Lantern Posts & Riverbank Nature ---
  b.phase(5);
  // Continuous cambered spruce-fence parapets with stone anchor bollards
  for (let x = -16; x <= 16; x++) {
    const y = deckY(x);
    if (Math.abs(x) <= 1 && (b.has(x, y + 1, -3) || b.has(x, y + 1, 3))) continue;
    const isBollard = Math.abs(x) === 16 || Math.abs(x) === 12 || Math.abs(x) === 7 || Math.abs(x) === 2;
    for (const zSide of [-2, 2]) {
      b.set(x, y + 1, zSide, isBollard ? 'stone_wall' : 'spruce_fence');
    }
  }
  // Elevated Gallows Hanging Lantern Posts at both arch crowns & bank entries
  for (const lx of [-14, -7, 7, 14]) {
    const ly = deckY(lx);
    for (const zSide of [-2, 2]) {
      b.set(lx, ly + 2, zSide, 'spruce_fence');
      b.set(lx, ly + 3, zSide, 'spruce_fence');
      b.set(lx, ly + 4, zSide, 'spruce_fence');
      const inward = zSide > 0 ? -1 : 1;
      b.set(lx, ly + 4, zSide + inward, 'spruce_slab', { half: 'top' });
      b.set(lx, ly + 3, zSide + inward, 'lantern', { half: 'top' });
    }
  }
  // Lush riverbank trees, reeds & water lilies
  b.tree(-17, 2, -7, 5, 'oak_leaves', 'oak');
  b.tree(17, 2, 7, 5, 'oak_leaves', 'oak');
  b.tree(-16, 2, 7, 4, 'azalea_leaves', 'oak');
  for (const [lx, lz] of [
    [-9, 6],
    [-4, -7],
    [5, 8],
    [10, -6],
  ]) {
    b.set(lx, 2, lz, 'lily_pad');
  }
  for (const [rx, rz] of [
    [-12, 8],
    [12, -8],
    [-12, -7],
    [12, 7],
  ]) {
    b.set(rx, 2, rz, 'sugar_cane');
    b.set(rx, 3, rz, 'sugar_cane');
  }

  // --- PHASE 6: Wayfarer Bench, Bridge Merchant Crates & Toll Lanterns ---
  b.phase(6);
  // Central pedestrian refuge wooden bench & supply crate
  b.set(0, 8, -2, 'spruce_stairs', { facing: 'south' });
  b.set(-1, 8, -3, 'barrel');
  b.set(1, 8, 3, 'chest', { facing: 'north' });
  // Wayfarer stone milepost & lanterns on West/East banks
  b.set(-16, 3, -3, 'barrel');
  b.set(16, 3, 3, 'barrel');
  b.set(-15, 3, -3, 'lantern');
  b.set(15, 3, 3, 'lantern');

  return b;
}

// ============================================================================
// 13. SACRED TORII STAIRWAY & MOUNTAIN HONDEN
//     (bric3_shinto_torii_mountain_shrine)
// Ascending stone mountain staircase passing beneath 3 vermilion
// (nether_bricks / red_terracotta) torii gates up to a lantern-lit wooden
// shrine sanctuary flanked by cherry trees!
// ============================================================================
function buildShintoToriiMountainShrine(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'stone_bricks',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'white_terracotta',
    wallAlt: 'diorite',
    trim: 'red_terracotta',
    pillar: 'spruce_log',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'spruce_planks',
    floor: 'spruce_planks',
    accent: 'nether_bricks',
    glass: 'amber_glass',
    fence: 'crimson_fence',
    path: 'cobblestone',
    foliage: 'cherry_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_red',
    ground: 'grass_block',
  });

  // --- PHASE 1: Terraced Mountain Hillside & Upper Sanctuary Rock Plateau ---
  b.phase(1);
  for (let x = -15; x <= 15; x++) {
    for (let z = -15; z <= 18; z++) {
      // Mountain climbs upward from South (z=18, y=0) to North sanctuary plateau (z=-15..-4, y=9!)
      const h =
        z <= -4
          ? 9
          : z >= 14
          ? 0
          : Math.round(((14 - z) / 18) * 9);
      for (let y = 0; y <= h; y++) {
        const isEdge = Math.abs(x) >= 12 || (y === h && z > -4);
        const mat =
          y === h
            ? rng.chance(0.28)
              ? 'moss_block'
              : 'grass_block'
            : isEdge && rng.chance(0.45)
            ? 'mossy_cobblestone'
            : 'stone';
        b.set(x, y, z, mat);
      }
    }
  }
  // Upper stone-brick retaining terrace beneath Honden sanctuary (x = -10..10, z = -13..-3, y = 9..10)
  b.fill(-10, 9, -13, 10, 10, -3, 'stone_bricks', { role: 'foundation' });

  // --- PHASE 2: Ascending Pilgrimage Staircase & Sanctuary Engawa Deck ---
  b.phase(2);
  // Wide central stone staircase climbing cleanly from z = 14 (y=1) to z = -3 (y=10)
  for (let step = 0; step < 10; step++) {
    const y = 1 + step;
    const z = 14 - step * 1.8;
    const rz = Math.round(z);
    for (let x = -3; x <= 3; x++) {
      if (Math.abs(x) === 3) {
        b.fill(x, Math.max(0, y - 1), rz, x, y + 1, rz, 'stone_bricks');
      } else {
        b.set(x, y, rz, 'stone_brick_stairs', { facing: 'north' });
        b.set(x, y, rz - 1, 'stone_bricks');
      }
    }
  }
  // Flat shrine approach landing & raised wooden engawa veranda deck (x = -7..7, z = -12..-5, y = 11)
  b.fill(-7, 11, -12, 7, 11, -5, 'spruce_planks', { role: 'floor' });
  for (let x = -2; x <= 2; x++) b.set(x, 11, -4, 'spruce_stairs', { facing: 'north' });

  // --- PHASE 3: Three Vermilion Myojin Torii Gates & Wooden Mountain Honden Sanctuary ---
  b.phase(3);
  // Helper for classic curved-lintel vermilion Torii gate straddling the mountain stairs
  const buildTorii = (z: number, yBase: number) => {
    // Stone base pedestals (kamebara)
    b.set(-3, yBase, z, 'blackstone_bricks');
    b.set(3, yBase, z, 'blackstone_bricks');
    // Twin vermilion pillars (hashira)
    for (let y = yBase + 1; y <= yBase + 5; y++) {
      b.set(-3, y, z, 'red_terracotta');
      b.set(3, y, z, 'red_terracotta');
    }
    // Lower tie beam (nuki)
    for (let x = -4; x <= 4; x++) {
      b.set(x, yBase + 4, z, 'red_terracotta');
    }
    // Central nameplate tablet (gakuzuka)
    b.set(0, yBase + 5, z, 'gold_block');
    // Upper double-curved lintel (kasagi & shimaki)
    for (let x = -5; x <= 5; x++) {
      b.set(x, yBase + 6, z, 'nether_bricks');
      b.set(x, yBase + 7, z, Math.abs(x) === 5 ? 'blackstone_stairs' : 'deepslate_slab', {
        half: 'bottom',
        facing: x < 0 ? 'east' : 'west',
      });
    }
  };
  // 3 ascending Torii gates creating iconic perspective tunnel!
  buildTorii(13, 1);
  buildTorii(6, 5);
  buildTorii(-1, 9);

  // Mountain Honden Wooden Sanctuary (x = -6..6, z = -11..-6, y = 12..16)
  b.texturedWallBox(
    -6,
    12,
    -11,
    6,
    16,
    -6,
    'white_terracotta',
    ['diorite'],
    'spruce_log',
    rng,
  );
  b.clear(-5, 12, -10, 5, 15, -7);
  // Vermilion front sanctuary columns & sliding shoji screens
  for (const px of [-6, -2, 2, 6]) {
    for (let y = 12; y <= 16; y++) b.set(px, y, -6, 'red_terracotta');
  }
  b.clear(-1, 12, -6, 1, 14, -6);
  b.set(-4, 13, -6, 'amber_glass');
  b.set(4, 13, -6, 'amber_glass');
  // Veranda crimson railings wrapping the front engawa deck
  for (let x = -7; x <= 7; x++) {
    if (Math.abs(x) <= 2) continue;
    b.set(x, 12, -5, 'crimson_fence');
  }

  // --- PHASE 4: Sweeping Irimoya Slate Roof & Golden Ridge Finials (Chigi) ---
  b.phase(4);
  for (let s = -1; s <= 4; s++) {
    const y = 16 + Math.max(0, s);
    const zA = -11 + s;
    const zB = -6 - s;
    if (zA > zB) break;
    for (let x = -8; x <= 8; x++) {
      const isTrim = Math.abs(x) === 8;
      if (zA === zB) {
        b.set(x, y, zA, 'gold_block');
      } else {
        b.set(x, y, zA, isTrim ? 'spruce_stairs' : 'deepslate_stairs', { facing: 'south' });
        b.set(x, y, zB, isTrim ? 'spruce_stairs' : 'deepslate_stairs', { facing: 'north' });
      }
      if (s >= 0 && Math.abs(x) === 6) {
        for (let gz = zA + 1; gz < zB; gz++) b.set(x, y, gz, 'white_terracotta');
      }
    }
  }
  // Golden Shinto ridge ornamental blocks (katsuogi) & crossed fork finials (chigi)
  for (const rx of [-5, 0, 5]) {
    b.set(rx, 20, -8, 'gold_block');
  }
  b.set(-7, 20, -8, 'spruce_slab', { half: 'bottom' });
  b.set(-7, 21, -8, 'gold_block');
  b.set(7, 20, -8, 'spruce_slab', { half: 'bottom' });
  b.set(7, 21, -8, 'gold_block');

  // --- PHASE 5: Stone Toro Lanterns, Bamboo Purification Basin & Cherry Blossom Grove ---
  b.phase(5);
  // Traditional Japanese stone toro lanterns lining the ascending staircase
  for (const [lz, ly] of [
    [15, 0],
    [9, 3],
    [2, 7],
    [-4, 10],
  ]) {
    for (const side of [-4, 4]) {
      b.set(side, ly + 1, lz, 'stone_wall');
      b.set(side, ly + 2, lz, 'lantern');
      b.set(side, ly + 3, lz, 'stone_brick_slab', { half: 'bottom' });
    }
  }
  // Small bamboo water purification basin (temizuya) on upper East landing
  b.fill(6, 11, -3, 8, 11, -1, 'cobblestone');
  b.set(7, 11, -2, 'water');
  b.set(8, 12, -2, 'bamboo_fence');
  b.set(7, 12, -2, 'bamboo_slab', { half: 'top' });

  // Framing Sakura Cherry Blossom Trees on both flanks of the mountain shrine!
  b.tree(-11, 9, -8, 5, 'cherry_leaves', 'cherry');
  b.tree(11, 9, -9, 6, 'cherry_leaves', 'cherry');
  b.tree(-9, 6, 3, 5, 'cherry_leaves', 'cherry');
  b.tree(9, 5, 5, 5, 'cherry_leaves', 'cherry');
  b.tree(-8, 1, 13, 4, 'cherry_leaves', 'cherry');
  b.tree(8, 1, 13, 5, 'cherry_leaves', 'cherry');

  // --- PHASE 6: Sacred Altar Mirror, Offering Box & Shrine Lanterns ---
  b.phase(6);
  // Offering coffer box (saisen-bako) at sanctuary threshold
  b.set(0, 12, -5, 'barrel');
  b.set(-1, 12, -5, 'chest', { facing: 'south' });
  // Interior sacred mirror altar & red silk mats
  for (let x = -2; x <= 2; x++) {
    for (let z = -9; z <= -7; z++) b.set(x, 12, z, 'carpet_red');
  }
  b.set(0, 12, -10, 'enchanting_table');
  b.set(0, 13, -10, 'sea_lantern'); // sacred glowing mirror emblem
  b.set(-2, 12, -10, 'bookshelf');
  b.set(2, 12, -10, 'bookshelf');
  b.set(-3, 14, -10, 'banner_red', { facing: 'south' });
  b.set(3, 14, -10, 'banner_red', { facing: 'south' });
  b.set(-3, 15, -7, 'lantern', { half: 'top' });
  b.set(3, 15, -7, 'lantern', { half: 'top' });

  return b;
}

// ============================================================================
// 14. VICTORIAN IRON-GLASS RAILWAY TERMINUS (bric3_victorian_steam_station)
// Red-brick & limestone clock-gable station hall joined seamlessly to an
// arched iron-and-glass (deepslate_tiles + glass_block) covered train
// platform canopy with ticket hall & tracks!
// ============================================================================
function buildVictorianSteamStation(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'stone_bricks',
    foundationStair: 'stone_brick_stairs',
    foundationSlab: 'stone_brick_slab',
    wall: 'bricks',
    wallAlt: 'diorite',
    trim: 'quartz_block',
    pillar: 'quartz_pillar',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'quartz_block',
    floor: 'andesite',
    accent: 'gold_block',
    glass: 'glass_block',
    fence: 'iron_bars',
    path: 'cobblestone',
    foliage: 'oak_leaves',
    light: 'lantern',
    door: 'wooden_door',
    carpet: 'carpet_red',
    ground: 'grass_block',
  });

  // --- PHASE 1: Station Forecourt Plaza, Dual Track Beds & Platform Foundations ---
  b.phase(1);
  b.fill(-17, 0, -17, 17, 0, 16, 'cobblestone');
  // Head-house foundation (x = -14..14, z = 6..14, y = 1)
  b.fill(-14, 1, 6, 14, 1, 14, 'stone_bricks', { role: 'foundation' });
  // Side & Island Passenger Platform Foundations under the arched train shed (z = -16..5)
  b.fill(-14, 1, -16, -9, 1, 5, 'stone_bricks', { role: 'foundation' });
  b.fill(-2, 1, -16, 2, 1, 5, 'stone_bricks', { role: 'foundation' });
  b.fill(9, 1, -16, 14, 1, 5, 'stone_bricks', { role: 'foundation' });
  // Sunken Dual Rail Track Beds (West track x = -8..-3, East track x = 3..8, z = -16..5)
  for (let z = -16; z <= 5; z++) {
    for (let x = -8; x <= -3; x++) b.set(x, 0, z, 'gravel');
    for (let x = 3; x <= 8; x++) b.set(x, 0, z, 'gravel');
    // Wooden railway sleepers (ties) & iron rails
    if (z % 2 === 0) {
      for (let x = -7; x <= -4; x++) b.set(x, 0, z, 'dark_oak_planks');
      for (let x = 4; x <= 7; x++) b.set(x, 0, z, 'dark_oak_planks');
    }
    b.set(-7, 1, z, 'iron_bars');
    b.set(-4, 1, z, 'iron_bars');
    b.set(4, 1, z, 'iron_bars');
    b.set(7, 1, z, 'iron_bars');
  }

  // --- PHASE 2: Polished Checkered Concourse Floor & Raised Platform Edging ---
  b.phase(2);
  for (let x = -13; x <= 13; x++) {
    for (let z = 7; z <= 13; z++) {
      b.set(x, 1, z, (x + z) % 2 === 0 ? 'diorite' : 'andesite', { role: 'floor' });
    }
  }
  // Yellow/Gold safety tactile edge strip along platforms
  for (let z = -15; z <= 5; z++) {
    b.set(-9, 1, z, 'sandstone');
    b.set(-2, 1, z, 'sandstone');
    b.set(2, 1, z, 'sandstone');
    b.set(9, 1, z, 'sandstone');
  }
  // Elevated iron-railed passenger crossover footbridge inside train shed (z = -6..-4, y = 6)
  b.fill(-12, 6, -6, 12, 6, -4, 'dark_oak_planks', { role: 'floor' });
  for (let x = -12; x <= 12; x++) {
    b.set(x, 7, -6, 'iron_bars');
    b.set(x, 7, -4, 'iron_bars');
  }

  // --- PHASE 3: Victorian Red-Brick & Limestone Head-House + Clock-Gable Facade ---
  b.phase(3);
  b.hollowBox(-14, 2, 6, 14, 10, 14, 'bricks');
  // Limestone quoins, cornice & stringcourse trims
  for (const qx of [-14, -6, 6, 14]) {
    for (let y = 2; y <= 10; y++) {
      b.set(qx, y, 14, 'quartz_pillar', { axis: 'y' });
      b.set(qx, y, 6, 'quartz_pillar', { axis: 'y' });
    }
  }
  for (let x = -14; x <= 14; x++) {
    b.set(x, 6, 14, 'quartz_block');
    b.set(x, 10, 14, 'quartz_block');
  }
  // Grand arched front entrance doors & tall Victorian windows (z = 14)
  b.clear(-2, 2, 14, 2, 5, 14);
  b.set(-2, 5, 14, 'quartz_stairs', { facing: 'east', half: 'top' });
  b.set(2, 5, 14, 'quartz_stairs', { facing: 'west', half: 'top' });
  for (const wx of [-11, -9, 9, 11]) {
    for (let y = 3; y <= 5; y++) b.set(wx, y, 14, 'glass_block');
    for (let y = 7; y <= 9; y++) b.set(wx, y, 14, 'glass_block');
  }
  // Interior concourse arches opening directly into the covered train shed (z = 6)
  b.clear(-12, 2, 6, -9, 5, 6);
  b.clear(-2, 2, 6, 2, 5, 6);
  b.clear(9, 2, 6, 12, 5, 6);

  // Projecting Central Limestone Clock-Gable Tower (x = -4..4, z = 11..14, y = 11..19)
  b.hollowBox(-4, 11, 11, 4, 17, 14, 'bricks');
  for (let y = 11; y <= 17; y++) {
    b.set(-4, y, 14, 'quartz_block');
    b.set(4, y, 14, 'quartz_block');
  }
  // Illuminated Victorian Station Clock Dial on South face (z = 14, y = 12..16)
  b.fill(-2, 12, 14, 2, 16, 14, 'gold_block');
  b.fill(-1, 13, 14, 1, 15, 14, 'quartz_block');
  b.set(0, 14, 14, 'blackstone_bricks');
  b.set(0, 15, 14, 'blackstone_bricks');
  b.set(1, 14, 14, 'blackstone_bricks');

  // --- PHASE 4: Station Mansard Roof + Barrel-Vaulted Cast-Iron & Glass Train Shed Canopy! ---
  b.phase(4);
  // 1) Station Head-House Deepslate Roof (y = 11..14)
  b.fill(-14, 11, 6, 14, 11, 14, 'deepslate_tiles');
  b.fill(-13, 12, 7, 13, 12, 13, 'deepslate_tiles');
  b.fill(-12, 13, 8, 12, 13, 12, 'deepslate_slab', { half: 'bottom' });
  // Clock-Gable steep pyramid slate crown (y = 18..22)
  b.fill(-4, 18, 11, 4, 18, 14, 'deepslate_tiles');
  b.fill(-3, 19, 12, 3, 19, 13, 'deepslate_tiles');
  b.fill(-1, 20, 12, 1, 20, 13, 'gold_block');
  b.set(0, 21, 13, 'iron_bars');
  b.set(0, 22, 13, 'iron_bars');

  // 2) Seamless Barrel-Vaulted Cast-Iron & Glass Covered Train Shed (x = -13..13, z = -16..6)!
  // Supporting cast-iron columns along platform edges
  for (let z = -15; z <= 5; z += 5) {
    for (let y = 2; y <= 9; y++) {
      b.set(-13, y, z, 'deepslate_tiles');
      b.set(13, y, z, 'deepslate_tiles');
    }
  }
  // Curved semicircular vault ribs + translucent glass skylight barrel!
  for (let x = -13; x <= 13; x++) {
    const nx = x / 13;
    const archY = Math.round(9 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 8.5);
    for (let z = -16; z <= 5; z++) {
      const isRib = (z + 16) % 5 === 0 || z === -16 || z === 5;
      b.set(x, archY, z, isRib ? 'deepslate_tiles' : 'glass_block', {
        tip: isRib ? 'Cast-iron barrel-vault arch rib' : 'Glazed train-shed skylight vault',
      });
    }
  }

  // --- PHASE 5: Parked Classic Steam Locomotive, Street Lamps & Planters ---
  b.phase(5);
  // Parked Iron & Red-Trimmed Steam Locomotive on West Track (x = -7..-4, z = -11..-2)!
  // Wheels & Chassis
  for (let z = -11; z <= -2; z++) {
    b.fill(-7, 2, z, -4, 2, z, 'blackstone_bricks');
  }
  // Boiler Cylinder (z = -7..-2, y = 3..4)
  b.fill(-6, 3, -7, -5, 4, -2, 'deepslate_tiles');
  b.set(-6, 5, -3, 'basalt_pillar', { axis: 'y' }); // Smokestack
  b.set(-5, 5, -3, 'gold_block'); // Brass steam dome
  b.set(-6, 6, -3, 'campfire');
  // Engineer Cab (z = -11..-8, y = 3..5)
  b.fill(-7, 3, -11, -4, 5, -8, 'red_terracotta');
  b.fill(-7, 6, -11, -4, 6, -8, 'deepslate_slab', { half: 'bottom' });
  b.set(-7, 4, -9, 'glass_block');
  b.set(-4, 4, -9, 'glass_block');
  // Brass headlamp
  b.set(-6, 4, -1, 'glowstone');

  // Victorian iron lamp posts along station plaza
  b.lanternPost(-6, 0, 16, 3);
  b.lanternPost(6, 0, 16, 3);
  b.tree(-16, 0, 14, 4, 'oak_leaves', 'oak');
  b.tree(16, 0, 14, 4, 'oak_leaves', 'oak');

  // --- PHASE 6: Ticket Booth Hall, Platform Benches, Clock Signs & Baggage ---
  b.phase(6);
  // Central crimson carpet & ticket counters inside Victorian head-house (y = 2)
  for (let z = 7; z <= 13; z++) b.set(0, 2, z, 'carpet_red');
  b.fill(-11, 2, 10, -7, 2, 10, 'dark_oak_planks');
  b.fill(7, 2, 10, 11, 2, 10, 'dark_oak_planks');
  b.set(-9, 3, 10, 'iron_bars');
  b.set(9, 3, 10, 'iron_bars');
  // Passenger waiting benches & luggage crates along platforms
  for (const pz of [-12, -2, 3]) {
    b.set(-11, 2, pz, 'spruce_stairs', { facing: 'east' });
    b.set(11, 2, pz, 'spruce_stairs', { facing: 'west' });
    b.set(0, 2, pz, 'spruce_stairs', { facing: 'east' });
  }
  b.set(-12, 2, -9, 'chest', { facing: 'east' });
  b.set(12, 2, -9, 'barrel');
  b.set(-12, 2, 1, 'crafting_table');
  // Hanging platform lanterns from barrel vault
  for (const lx of [-10, 0, 10]) {
    b.set(lx, 12, -10, 'chain');
    b.set(lx, 11, -10, 'lantern', { half: 'top' });
    b.set(lx, 12, 0, 'chain');
    b.set(lx, 11, 0, 'lantern', { half: 'top' });
  }

  return b;
}

// ============================================================================
// 15. CALDERA MAGMA-MOAT BLACKSTONE SPIRE (bric3_volcanic_obsidian_citadel)
// Jagged blackstone & basalt fortress rising from a glowing magma/gold lava
// moat, crossed by a chained drawbridge with soul-lantern braziers and
// crimson throne spire!
// ============================================================================
function buildVolcanicObsidianCitadel(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const b = new VoxelBuilder({
    foundation: 'blackstone_bricks',
    foundationStair: 'blackstone_stairs',
    foundationSlab: 'blackstone_slab',
    wall: 'blackstone_bricks',
    wallAlt: 'basalt_pillar',
    trim: 'gold_block',
    pillar: 'basalt_pillar',
    roof: 'nether_bricks',
    roofStair: 'red_nether_stairs',
    roofSlab: 'blackstone_slab',
    roofTrim: 'gold_block',
    floor: 'basalt_pillar',
    accent: 'obsidian',
    glass: 'tinted_glass',
    fence: 'iron_bars',
    path: 'blackstone_bricks',
    foliage: 'crimson_planks',
    light: 'soul_lantern',
    carpet: 'carpet_red',
    ground: 'blackstone_bricks',
  });

  // --- PHASE 1: Caldera Magma/Gold Lava Moat & Jagged Volcanic Island Core ---
  b.phase(1);
  for (let x = -19; x <= 19; x++) {
    for (let z = -19; z <= 19; z++) {
      const dist = Math.sqrt(x * x + z * z);
      if (dist > 19.2) continue;
      if (dist >= 12.2 && dist <= 16.4) {
        // Sunken glowing molten lava moat veined with gold & obsidian!
        b.set(x, -1, z, rng.chance(0.2) ? 'gold_block' : 'obsidian');
        b.set(x, 0, z, 'lava');
      } else if (dist > 16.4) {
        // Outer jagged obsidian caldera rim
        const rimH = rng.chance(0.35) ? 2 : 1;
        for (let y = 0; y <= rimH; y++) {
          b.set(x, y, z, rng.chance(0.25) ? 'basalt_pillar' : 'blackstone_bricks');
        }
      } else {
        // Central jagged blackstone & basalt fortress crag (y = 0..3)
        b.set(x, 0, z, 'obsidian');
        const h = dist <= 8.5 ? 3 : dist <= 10.5 ? 2 : 1;
        for (let y = 1; y <= h; y++) {
          b.set(x, y, z, rng.chance(0.25) ? 'obsidian' : rng.chance(0.3) ? 'basalt_pillar' : 'blackstone_bricks');
        }
      }
    }
  }

  // --- PHASE 2: Heavy Chained Drawbridge Deck & Throne Spire Floor Tiers ---
  b.phase(2);
  // Chained Blackstone & Gold Drawbridge spanning the South Lava Moat (x = -2..2, z = 11..17, y = 2)
  for (let z = 11; z <= 17; z++) {
    for (let x = -2; x <= 2; x++) {
      const isEdge = Math.abs(x) === 2;
      b.set(x, 2, z, isEdge ? 'gold_block' : 'blackstone_bricks', { role: 'floor' });
    }
  }
  b.fill(-6, 3, -6, 6, 3, 6, 'basalt_pillar', { role: 'floor' });
  // Elevated Crimson Throne Mezzanine (y = 10) & Watch Gallery (y = 17)
  b.fill(-5, 10, -5, 5, 10, 5, 'nether_bricks', { role: 'floor' });
  b.fill(-4, 17, -4, 4, 17, 4, 'blackstone_bricks', { role: 'floor' });
  for (let y = 4; y <= 17; y++) {
    b.del(0, y, -4);
    b.set(0, y, -4, 'ladder', { facing: 'south' });
  }

  // --- PHASE 3: Fortified Corner Bastions, Portcullis Gatehouse & Jagged Blackstone Spire ---
  b.phase(3);
  // Four Jagged Corner Bastion Turrets rising from the island edge ((±8, ±8))
  for (const sx of [-1, 1] as const) {
    for (const sz of [-1, 1] as const) {
      const bx = sx * 8;
      const bz = sz * 8;
      b.cylinder(bx, 3, bz, 2.3, 9, 'blackstone_bricks', true);
      b.set(bx + sx * 2, 12, bz + sz * 2, 'obsidian');
      b.set(bx + sx * 2, 13, bz + sz * 2, 'basalt_pillar', { axis: 'y' });
      b.set(bx, 12, bz, 'soul_lantern');
    }
  }

  // South Fortified Drawbridge Gatehouse (x = -4..4, z = 8..10, y = 4..10)
  b.hollowBox(-4, 4, 8, 4, 10, 10, 'blackstone_bricks');
  b.clear(-2, 4, 8, 2, 7, 10);
  for (let x = -2; x <= 2; x++) {
    b.set(x, 7, 10, 'iron_bars');
    b.set(x, 8, 10, 'gold_block');
  }

  // Main Jagged Obsidian & Blackstone Citadel Keep (x = -6..6, z = -6..6, y = 4..16)
  b.texturedWallBox(
    -6,
    4,
    -6,
    6,
    16,
    6,
    'blackstone_bricks',
    ['obsidian', 'basalt_pillar'],
    'basalt_pillar',
    rng,
  );
  b.clear(-5, 4, -5, 5, 9, 5);
  b.clear(-5, 11, -5, 5, 16, 5);
  // Glowing crimson & lava-slit gothic windows
  for (const wx of [-3, 3]) {
    for (let y = 6; y <= 8; y++) b.set(wx, y, 6, 'tinted_glass');
    for (let y = 12; y <= 14; y++) b.set(wx, y, 6, 'red_terracotta');
  }
  b.clear(-1, 4, 6, 1, 7, 6);

  // Upper Slender Crimson Throne Spire Shaft (x = -4..4, z = -4..4, y = 18..28)
  b.hollowBox(-4, 18, -4, 4, 28, 4, 'nether_bricks');
  b.pillars(-4, 18, -4, 4, 28, 4, 'obsidian');
  for (let y = 20; y <= 26; y += 2) {
    b.set(0, y, 4, 'gold_block');
    b.set(0, y, -4, 'gold_block');
    b.set(-4, y, 0, 'gold_block');
    b.set(4, y, 0, 'gold_block');
  }

  // --- PHASE 4: Jagged Crown Fins, Volcanic Horned Spire & Crimson Needle ---
  b.phase(4);
  // Four sweeping diagonal obsidian crown horns jutting outward from the keep shoulders (y = 16..24)
  for (const sx of [-1, 1] as const) {
    for (const sz of [-1, 1] as const) {
      for (let i = 0; i < 6; i++) {
        b.set(sx * (5 + Math.floor(i * 0.6)), 16 + i, sz * (5 + Math.floor(i * 0.6)), i % 2 === 0 ? 'obsidian' : 'blackstone_bricks');
      }
      b.set(sx * 8, 22, sz * 8, 'gold_block');
    }
  }
  // Towering Crimson & Gold Crown Spire Roof (y = 29..41)
  for (let dy = 0; dy <= 12; dy++) {
    const r = Math.max(0, 4.2 * (1 - dy / 12.2));
    const y = 29 + dy;
    if (r < 0.8) {
      b.set(0, y, 0, dy >= 10 ? 'lava' : 'gold_block');
      if (dy === 12) b.set(0, y + 1, 0, 'soul_lantern');
    } else {
      b.cylinder(0, y, 0, r, 1, dy % 3 === 0 ? 'gold_block' : 'nether_bricks', dy < 9);
    }
  }

  // --- PHASE 5: Heavy Drawbridge Chains, Soul-Lantern Braziers & Magma Falls ---
  b.phase(5);
  // Heavy iron chains pulling from Gatehouse wall down to Drawbridge edges!
  for (const side of [-2, 2]) {
    b.set(side, 9, 11, 'chain');
    b.set(side, 8, 12, 'chain');
    b.set(side, 7, 13, 'chain');
    b.set(side, 6, 14, 'chain');
    b.set(side, 5, 15, 'chain');
    b.set(side, 4, 16, 'chain');
    b.set(side, 3, 16, 'basalt_pillar', { axis: 'y' });
  }
  // Flanking glowing cyan Soul-Lantern Braziers lining the causeway & moat!
  for (const [bx, by, bz] of [
    [-3, 3, 17],
    [3, 3, 17],
    [-4, 11, 10],
    [4, 11, 10],
    [-10, 2, 0],
    [10, 2, 0],
  ]) {
    b.set(bx, by, bz, 'obsidian');
    b.set(bx, by + 1, bz, 'soul_lantern');
  }
  // Dramatic narrow lava waterfalls weeping down North & West walls into the moat
  for (let y = 1; y <= 14; y++) {
    b.set(-7, y, 0, 'lava');
    b.set(7, y, 0, 'lava');
  }

  // --- PHASE 6: Crimson Obsidian Throne Room, Ritual Forge & Banners ---
  b.phase(6);
  // Crimson ritual carpet running into the Throne Hall
  for (let z = -3; z <= 5; z++) b.set(0, 4, z, 'carpet_red');
  // Grand Obsidian & Gold Throne on North dais
  b.fill(-2, 4, -4, 2, 4, -3, 'obsidian');
  b.set(0, 5, -4, 'gold_block');
  b.set(-1, 5, -4, 'blackstone_stairs', { facing: 'south' });
  b.set(1, 5, -4, 'blackstone_stairs', { facing: 'south' });
  b.set(0, 6, -4, 'banner_red', { facing: 'south' });
  b.set(-2, 6, -4, 'soul_lantern');
  b.set(2, 6, -4, 'soul_lantern');
  // Dark forge & enchanting relics
  b.set(-4, 4, 2, 'anvil');
  b.set(-4, 4, 3, 'blast_furnace', { facing: 'east' });
  b.set(4, 4, 2, 'enchanting_table');
  b.set(4, 4, 3, 'chest', { facing: 'west' });
  // Suspended throne-room soul chandelier
  b.set(0, 9, 0, 'chain');
  b.set(0, 8, 0, 'soul_lantern', { half: 'top' });

  return b;
}

export function generateBrictora3(meta: BlueprintMeta): VoxelBuilder {
  switch (meta.archetype) {
    case 'bric3_greatsword_portal':
      return buildGreatswordPortal(meta);
    case 'bric3_portalshroom':
      return buildPortalshroom(meta);
    case 'bric3_dragon_skull_statue':
      return buildDragonSkullStatue(meta);
    case 'bric3_astral_wizard_tower':
      return buildAstralWizardTower(meta);
    case 'bric3_castle_of_the_moon':
      return buildCastleOfTheMoon(meta);
    case 'bric3_sapphire_desert_palace':
      return buildSapphireDesertPalace(meta);
    case 'bric3_desert_temple_oasis':
      return buildDesertTempleOasis(meta);
    case 'bric3_stepped_pyramid_base':
      return buildSteppedPyramidBase(meta);
    case 'bric3_horned_viking_hall':
      return buildHornedVikingHall(meta);
    case 'bric3_five_tier_pagoda':
      return buildFiveTierPagoda(meta);
    case 'bric3_crimson_gothic_minster':
      return buildCrimsonGothicMinster(meta);
    case 'bric3_twin_arch_river_bridge':
      return buildTwinArchRiverBridge(meta);
    case 'bric3_shinto_torii_mountain_shrine':
      return buildShintoToriiMountainShrine(meta);
    case 'bric3_victorian_steam_station':
      return buildVictorianSteamStation(meta);
    case 'bric3_volcanic_obsidian_citadel':
      return buildVolcanicObsidianCitadel(meta);
    default:
      return buildGreatswordPortal(meta);
  }
}
