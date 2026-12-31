import { BlueprintMeta } from '../types';
import { StyleSpec, VoxelBuilder, createRng } from '../builder';

/**
 * Disciplined 2-Color (Two-Tone) Architectural Palettes for Grand Mansions.
 * Every exterior pairs ONE crisp primary body color with ONE bold secondary
 * framing/roof contrast color for clean, high-curb-appeal architecture!
 */
const TWO_TONE_MANSION_STYLES: Record<string, Partial<StyleSpec>> = {
  // 1. Snow White Quartz + Charcoal Deepslate (Classic luxury 2-color contrast)
  white_slate: {
    foundation: 'deepslate_tiles',
    foundationStair: 'deepslate_stairs',
    wall: 'quartz_block',
    wallAlt: 'quartz_block',
    trim: 'deepslate_tiles',
    trimSlab: 'deepslate_slab',
    pillar: 'deepslate_bricks',
    roof: 'deepslate_tiles',
    roofStair: 'deepslate_stairs',
    roofSlab: 'deepslate_slab',
    roofTrim: 'quartz_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'birch_planks',
    accent: 'deepslate_tiles',
    glass: 'glass_pane',
    fence: 'iron_bars',
    light: 'lantern',
    path: 'quartz_block',
    foliage: 'oak_leaves',
    carpet: 'carpet_cream',
    door: 'wooden_door',
  },
  // 2. Pure White Concrete + Rich Warm Spruce (Modern Nordic 2-color mansion)
  white_spruce: {
    foundation: 'spruce_planks',
    foundationStair: 'spruce_stairs',
    wall: 'white_concrete',
    wallAlt: 'white_concrete',
    trim: 'spruce_planks',
    trimSlab: 'spruce_slab',
    pillar: 'stripped_spruce_log',
    roof: 'spruce_planks',
    roofStair: 'spruce_stairs',
    roofSlab: 'spruce_slab',
    roofTrim: 'white_concrete',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'spruce_planks',
    accent: 'spruce_planks',
    glass: 'tinted_glass',
    fence: 'spruce_fence',
    light: 'sea_lantern',
    path: 'quartz_block',
    foliage: 'spruce_leaves',
    carpet: 'carpet_emerald',
    door: 'wooden_door',
  },
  // 3. Warm Cream Sandstone + Espresso Dark Oak (Beverly Hills / Mediterranean 2-color estate)
  cream_darkoak: {
    foundation: 'dark_oak_planks',
    foundationStair: 'dark_oak_stairs',
    wall: 'sandstone',
    wallAlt: 'sandstone',
    trim: 'dark_oak_planks',
    trimSlab: 'dark_oak_slab',
    pillar: 'dark_oak_log',
    roof: 'dark_oak_planks',
    roofStair: 'dark_oak_stairs',
    roofSlab: 'dark_oak_slab',
    roofTrim: 'sandstone',
    roofTrimStair: 'sandstone_stairs',
    roofTrimSlab: 'sandstone_slab',
    floor: 'oak_planks',
    accent: 'dark_oak_planks',
    glass: 'glass_pane',
    fence: 'dark_oak_fence',
    light: 'lantern',
    path: 'cut_sandstone',
    foliage: 'azalea_leaves',
    carpet: 'carpet_gold',
    door: 'wooden_door',
  },
  // 4. Charcoal Gray Concrete + Crisp White Quartz Frame (Inverted dark/white 2-color modern mansion)
  charcoal_white: {
    foundation: 'gray_concrete',
    foundationStair: 'deepslate_stairs',
    wall: 'gray_concrete',
    wallAlt: 'gray_concrete',
    trim: 'white_concrete',
    trimSlab: 'quartz_slab',
    pillar: 'quartz_pillar',
    roof: 'white_concrete',
    roofStair: 'quartz_stairs',
    roofSlab: 'quartz_slab',
    roofTrim: 'gray_concrete',
    roofTrimStair: 'deepslate_stairs',
    roofTrimSlab: 'deepslate_slab',
    floor: 'birch_planks',
    accent: 'white_concrete',
    glass: 'cyan_glass',
    fence: 'iron_bars',
    light: 'sea_lantern',
    path: 'andesite',
    foliage: 'oak_leaves',
    carpet: 'carpet_cream',
    door: 'iron_door',
  },
  // 5. Ivory Quartz + Verdigris Oxidized Copper (French Chateau 2-color mansion)
  ivory_copper: {
    foundation: 'quartz_block',
    foundationStair: 'quartz_stairs',
    wall: 'quartz_block',
    wallAlt: 'quartz_block',
    trim: 'copper_block',
    trimSlab: 'copper_slab',
    pillar: 'quartz_pillar',
    roof: 'copper_block',
    roofStair: 'copper_stairs',
    roofSlab: 'copper_slab',
    roofTrim: 'quartz_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'birch_planks',
    accent: 'copper_block',
    glass: 'glass_pane',
    fence: 'iron_bars',
    light: 'lantern',
    path: 'diorite',
    foliage: 'azalea_leaves',
    carpet: 'carpet_blue',
    door: 'wooden_door',
  },
  // 6. Pearl Quartz + Blossom Cherry / Crimson (Pastel Royal 2-color manor)
  pearl_cherry: {
    foundation: 'quartz_block',
    foundationStair: 'quartz_stairs',
    wall: 'quartz_block',
    wallAlt: 'quartz_block',
    trim: 'cherry_planks',
    trimSlab: 'cherry_slab',
    pillar: 'cherry_log',
    roof: 'cherry_planks',
    roofStair: 'cherry_stairs',
    roofSlab: 'cherry_slab',
    roofTrim: 'quartz_block',
    roofTrimStair: 'quartz_stairs',
    roofTrimSlab: 'quartz_slab',
    floor: 'cherry_planks',
    accent: 'cherry_planks',
    glass: 'glass_pane',
    fence: 'cherry_fence',
    light: 'lantern',
    path: 'quartz_block',
    foliage: 'cherry_leaves',
    carpet: 'carpet_red',
    door: 'wooden_door',
  },
  // Legacy villas
  quartz: {
    foundation: 'gray_concrete', wall: 'white_concrete', wallAlt: 'quartz_block', trim: 'gray_concrete',
    pillar: 'quartz_pillar', roof: 'white_concrete', roofStair: 'quartz_stairs', roofSlab: 'quartz_slab',
    roofTrim: 'gray_concrete', roofTrimStair: 'deepslate_stairs', roofTrimSlab: 'deepslate_slab',
    floor: 'birch_planks', accent: 'gray_concrete', glass: 'cyan_glass', fence: 'iron_bars',
    light: 'sea_lantern', path: 'andesite', foliage: 'azalea_leaves', carpet: 'carpet_cream', door: 'iron_door',
  },
  dark_villa: {
    foundation: 'deepslate_tiles', wall: 'gray_concrete', wallAlt: 'white_concrete', trim: 'white_concrete',
    pillar: 'basalt_pillar', roof: 'gray_concrete', roofStair: 'deepslate_stairs', roofSlab: 'deepslate_slab',
    roofTrim: 'white_concrete', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab',
    floor: 'spruce_planks', accent: 'white_concrete', glass: 'tinted_glass', fence: 'iron_bars',
    light: 'sea_lantern', path: 'light_gray_concrete', foliage: 'spruce_leaves', carpet: 'carpet_emerald', door: 'wooden_door',
  },
  desert_modern: {
    foundation: 'cut_sandstone', wall: 'white_concrete', wallAlt: 'sandstone', trim: 'sandstone',
    pillar: 'quartz_pillar', roof: 'sandstone', roofStair: 'sandstone_stairs', roofSlab: 'sandstone_slab',
    roofTrim: 'white_concrete', roofTrimStair: 'quartz_stairs', roofTrimSlab: 'quartz_slab',
    floor: 'birch_planks', accent: 'sandstone', glass: 'glass_block', fence: 'iron_bars',
    light: 'sea_lantern', path: 'sand', ground: 'sand', foliage: 'azalea_leaves', carpet: 'carpet_gold', door: 'wooden_door',
  },
};

export function generateModern(meta: BlueprintMeta): VoxelBuilder {
  const rng = createRng(meta.seed);
  const styleKey = String(meta.params.styleKey || 'white_slate');
  const b = new VoxelBuilder(TWO_TONE_MANSION_STYLES[styleKey] || TWO_TONE_MANSION_STYLES.white_slate);
  const arch = meta.archetype;
  const w = Number(meta.params.w || 16);
  const d = Number(meta.params.d || 10);

  // =========================================================================
  // 1. GRAND SYMMETRICAL 2-FLOOR, 2-COLOR ESTATE MANSION
  // Twin projecting front wings, double-height columned portico, 2nd-floor
  // balcony terrace, crisp 2-color facade framing, grand hip/gable roofs &
  // front courtyard fountain promenade!
  // =========================================================================
  if (arch === 'grand_estate_mansion') {
    const mw = w % 2 === 0 ? w : w + 1; // odd center coordinate for perfect symmetry (`0..mw` -> even `mw`)
    const cx = mw / 2;
    const wingW = Math.max(4, Math.floor(mw * 0.26));
    const wingZ = d + 2; // wings project 2 blocks forward!
    const hasFountain = meta.params.fountain !== false;

    b.groundPad(-2, -2, mw + 2, wingZ + 6, 0);

    // Step 1: Foundation plinth in Secondary contrast color
    b.phase(1);
    b.fill(0, 1, 0, mw, 1, d, b.style.foundation, { role: 'foundation' });
    b.fill(0, 1, d, wingW, 1, wingZ, b.style.foundation, { role: 'foundation' });
    b.fill(mw - wingW, 1, d, mw, 1, wingZ, b.style.foundation, { role: 'foundation' });
    // Center portico steps & porch pad
    b.fill(wingW + 1, 1, d + 1, mw - wingW - 1, 1, wingZ, b.style.wall, { role: 'wall' });
    b.fill(cx - 1, 1, wingZ + 1, cx + 1, 1, wingZ + 1, b.style.foundationStair || b.style.roofStair, {
      role: 'foundation',
      facing: 'north',
      half: 'bottom',
    });

    // Step 2: Floor 1 & Floor 2 framing + Grand central interior staircase!
    b.phase(2);
    b.fill(1, 1, 1, mw - 1, 1, d - 1, b.style.floor, { role: 'floor' });
    b.fill(1, 1, d, wingW - 1, 1, wingZ - 1, b.style.floor, { role: 'floor' });
    b.fill(mw - wingW + 1, 1, d, mw - 1, 1, wingZ - 1, b.style.floor, { role: 'floor' });

    // Second-story floor plate (y = 5) + 2nd-floor front balcony over portico!
    b.fill(0, 5, 0, mw, 5, d, b.style.trim, { role: 'trim' }); // crisp 2nd-color belt course!
    b.fill(1, 5, 1, mw - 1, 5, d - 1, b.style.floor, { role: 'floor' });
    b.fill(0, 5, d, wingW, 5, wingZ, b.style.trim, { role: 'trim' });
    b.fill(1, 5, d, wingW - 1, 5, wingZ - 1, b.style.floor, { role: 'floor' });
    b.fill(mw - wingW, 5, d, mw, 5, wingZ, b.style.trim, { role: 'trim' });
    b.fill(mw - wingW + 1, 5, d, mw - 1, 5, wingZ - 1, b.style.floor, { role: 'floor' });
    // Front 2nd-floor balcony deck
    b.fill(wingW + 1, 5, d + 1, mw - wingW - 1, 5, wingZ, b.style.wall, { role: 'wall' });

    // Grand indoor staircase climbing Floor 1 -> Floor 2 in central hall
    b.clear(cx - 1, 5, 3, cx + 1, 5, 6);
    for (let s = 0; s < 4; s++) {
      b.fill(cx - 1, 2 + s, 6 - s, cx + 1, 2 + s, 6 - s, b.style.roofStair, {
        role: 'trim',
        facing: 'north',
        half: 'bottom',
      });
    }

    // Step 3: Clean 2-Color Exterior Walls, Portico Columns & Symmetrical Tall Windows (Floor 1: y=2..4, Floor 2: y=6..9)
    b.phase(3);
    for (const [y1, y2] of [[2, 4], [6, 9]] as [number, number][]) {
      // Main center body
      b.hollowBox(0, y1, 0, mw, y2, d, b.style.wall, { role: 'wall', exteriorWall: true });
      // Projecting left & right wings
      b.hollowBox(0, y1, d, wingW, y2, wingZ, b.style.wall, { role: 'wall', exteriorWall: true });
      b.hollowBox(mw - wingW, y1, d, mw, y2, wingZ, b.style.wall, { role: 'wall', exteriorWall: true });
      b.clear(1, y1, d, wingW - 1, y2, d);
      b.clear(mw - wingW + 1, y1, d, mw - 1, y2, d);

      // Bold Secondary-color architectural corner quoins / pilasters!
      for (const px of [0, wingW, mw - wingW, mw]) {
        for (let y = y1; y <= y2; y++) {
          b.set(px, y, 0, b.style.trim, { role: 'trim', exteriorWall: true });
          const fz = px <= wingW || px >= mw - wingW ? wingZ : d;
          b.set(px, y, fz, b.style.trim, { role: 'trim', exteriorWall: true });
        }
      }

      // Tall framed front wing windows + side & rear windows
      const winH = y2 - y1 >= 3 ? 2 : 2;
      const winY = y1 + 1;
      const lx = Math.floor(wingW / 2);
      const rx = mw - Math.floor(wingW / 2);
      b.window(lx, winY, wingZ, wingW >= 5 ? 2 : 1, winH, 'x', true, 'south');
      b.window(rx - (wingW >= 5 ? 1 : 0), winY, wingZ, wingW >= 5 ? 2 : 1, winH, 'x', true, 'south');
      b.window(0, winY, Math.floor(d / 2) - 1, 3, winH, 'z', true, 'west');
      b.window(mw, winY, Math.floor(d / 2) - 1, 3, winH, 'z', true, 'east');
      b.window(cx - 2, winY, 0, 5, winH, 'x', true, 'north');
    }

    // Grand Double-Height Portico Columns & Doors
    b.fill(wingW + 1, 2, wingZ, wingW + 1, 9, wingZ, b.style.wall, { role: 'wall' });
    b.fill(mw - wingW - 1, 2, wingZ, mw - wingW - 1, 9, wingZ, b.style.wall, { role: 'wall' });
    // Center entrance double doors (Floor 1) + French balcony doors (Floor 2)
    b.doorway(cx, 2, d, 'south', true, false);
    if (mw - 2 * wingW >= 6) {
      b.window(wingW + 2, 3, d, 1, 2, 'x', false);
      b.window(mw - wingW - 2, 3, d, 1, 2, 'x', false);
    }
    b.doorway(cx, 6, d, 'south', false, false);
    b.fill(cx - 1, 7, d, cx + 1, 8, d, b.style.glass, { role: 'glass', exteriorWall: true });
    b.del(cx, 7, d); // top half of balcony door

    // Step 4: Grand 2-Color Roofs (Main hip roof + twin front wing gables + central portico pediment!)
    b.phase(4);
    b.hipRoof(0, 10, 0, mw, d, 1);
    b.gabledRoof(0, 10, d - 1, wingW, wingZ, 'z', 1, false);
    b.gabledRoof(mw - wingW, 10, d - 1, mw, wingZ, 'z', 1, false);
    // Portico roof pediment canopy over 2nd-floor balcony
    b.gabledRoof(wingW + 1, 10, d, mw - wingW - 1, wingZ, 'z', 0, false);

    // Step 5: 2nd-Floor Balcony Balustrade, Twin Chimneys & Manicured Front Courtyard!
    b.phase(5);
    for (let x = wingW + 2; x <= mw - wingW - 2; x++) {
      b.set(x, 6, wingZ, b.style.fence, { role: 'fence' });
    }
    b.set(wingW + 1, 6, wingZ + 1, b.style.light, { role: 'light', half: 'top' });
    b.set(mw - wingW - 1, 6, wingZ + 1, b.style.light, { role: 'light', half: 'top' });

    // Twin symmetrical chimneys in Secondary color
    b.chimney(2, 10, 14, 2);
    b.chimney(mw - 2, 10, 14, 2);

    // Front promenade walkway + sculpted hedges + optional centerpiece fountain!
    b.fill(cx - 1, 0, wingZ + 1, cx + 1, 0, wingZ + 5, b.style.path, { role: 'path' });
    // Sculpted boxwood hedges lining both wings
    b.fill(0, 1, wingZ + 1, wingW, 1, wingZ + 1, b.style.foliage, { role: 'foliage' });
    b.fill(mw - wingW, 1, wingZ + 1, mw, 1, wingZ + 1, b.style.foliage, { role: 'foliage' });
    if (hasFountain) {
      b.fill(cx - 2, 1, wingZ + 2, cx + 2, 1, wingZ + 4, b.style.wall, { role: 'wall' });
      b.fill(cx - 1, 1, wingZ + 3, cx + 1, 1, wingZ + 3, 'water');
      b.set(cx, 2, wingZ + 3, 'water');
      b.set(cx, 1, wingZ + 3, 'sea_lantern');
    }
    b.lanternPost(wingW, 0, wingZ + 3, 2);
    b.lanternPost(mw - wingW, 0, wingZ + 3, 2);

    // Step 6: Furnish Ground Floor & Second Floor
    b.furnishRoom(1, 1, 1, wingW, wingZ - 1, rng, { bed: false });
    b.furnishRoom(mw - wingW, 1, 1, mw - 1, wingZ - 1, rng, { bed: false, kitchen: false });
    b.furnishRoom(1, 5, 1, wingW, wingZ - 1, rng, { kitchen: false });
    b.furnishRoom(mw - wingW, 5, 1, mw - 1, wingZ - 1, rng, { kitchen: false, table: false });
    return b;
  }

  // =========================================================================
  // 2. CONTEMPORARY 2-FLOOR, 2-COLOR ARCHITECTURAL LUXURY MANSION
  // Bold interlocking Primary & Secondary C-frames, panoramic 2-story glazing,
  // 2nd-floor cantilevered glass balcony, front infinity pool & stepping stones!
  // =========================================================================
  if (arch === 'two_tone_modern_mansion') {
    const mw = Math.max(15, w);
    const md = Math.max(9, d);
    const splitX = Math.floor(mw * 0.58);

    b.groundPad(-2, -2, mw + 3, md + 6, 0);

    // Step 1: Sleek 2-color podium & front infinity pool
    b.phase(1);
    b.fill(0, 1, 0, mw, 1, md, b.style.trim, { role: 'trim' });
    // Front courtyard reflecting/infinity pool on right half
    b.fill(splitX, 0, md + 1, mw, 0, md + 4, b.style.wall, { role: 'wall' });
    b.fill(splitX + 1, 1, md + 1, mw - 1, 1, md + 3, 'water');
    b.fill(splitX, 1, md + 4, mw, 1, md + 4, b.style.roofTrimSlab || 'quartz_slab', { role: 'roofTrim', half: 'bottom' });
    // Stepping-stone promenade on left leading to grand entrance
    for (let z = md + 1; z <= md + 5; z += 2) {
      b.fill(2, 1, z, 5, 1, z, b.style.roofTrimSlab || 'quartz_slab', { role: 'wall', half: 'bottom' });
    }

    // Step 2: Two full floors + cantilevered 2nd-floor balcony deck + interior stairs
    b.phase(2);
    b.fill(1, 1, 1, mw - 1, 1, md - 1, b.style.floor, { role: 'floor' });
    // Crisp Primary-color horizontal slab band separating Floor 1 and Floor 2
    b.fill(-1, 5, -1, mw + 1, 5, md + 2, b.style.wall, { role: 'wall' });
    b.fill(1, 5, 1, mw - 1, 5, md - 1, b.style.floor, { role: 'floor' });
    // Modern straight staircase inside atrium
    b.clear(splitX - 2, 5, 2, splitX, 5, 5);
    for (let s = 0; s < 4; s++) {
      b.set(splitX - 1, 2 + s, 5 - s, b.style.roofTrimStair || 'quartz_stairs', {
        role: 'wall',
        facing: 'north',
        half: 'bottom',
      });
    }

    // Step 3: Bold Two-Tone Interlocking Volumes!
    // Ground floor rendered in rich Secondary contrast color; Upper C-frame volume in crisp Primary color!
    b.phase(3);
    // Floor 1 (Secondary color body + wide panoramic glass)
    b.hollowBox(0, 2, 0, mw, 4, md, b.style.trim, { role: 'trim', exteriorWall: true });
    // Crisp Primary-color vertical feature portal framing the entrance
    b.fill(1, 2, md, 6, 9, md, b.style.wall, { role: 'wall', exteriorWall: true });
    b.clear(2, 2, md, 5, 4, md);
    b.fill(2, 2, md - 1, 5, 4, md - 1, b.style.trim, { role: 'trim', exteriorWall: true });
    b.doorway(3, 2, md - 1, 'south', false, false);
    b.doorway(4, 2, md - 1, 'south', false, false);

    // Panoramic Floor 1 glass overlooking the infinity pool
    b.fill(splitX, 2, md, mw - 2, 4, md, b.style.glass, { role: 'glass', exteriorWall: true });
    b.fill(mw, 2, 2, mw, 4, md - 2, b.style.glass, { role: 'glass', exteriorWall: true });

    // Floor 2: Primary-color sculpted architectural volume (x = 0..splitX+2) + Secondary-color recessed lounge wing
    b.hollowBox(0, 6, 0, splitX + 2, 9, md + 1, b.style.wall, { role: 'wall', exteriorWall: true });
    b.hollowBox(splitX + 2, 6, 0, mw, 9, md - 1, b.style.trim, { role: 'trim', exteriorWall: true });
    b.clear(splitX + 2, 6, 1, splitX + 2, 8, md - 2);
    // Floor 2 panoramic ribbon windows + vertical architectural louvers in Secondary color
    b.fill(2, 6, md + 1, splitX, 8, md + 1, b.style.glass, { role: 'glass', exteriorWall: true });
    for (let x = 3; x <= splitX - 1; x += 3) {
      b.fill(x, 6, md + 1, x, 8, md + 1, b.style.trim, { role: 'trim', exteriorWall: true });
    }
    b.fill(splitX + 4, 6, md - 1, mw - 2, 8, md - 1, b.style.glass, { role: 'glass', exteriorWall: true });
    b.doorway(splitX + 3, 6, md - 1, 'south', false, false);

    // Glass balustrade around 2nd-floor sun terrace over pool
    for (let x = splitX + 3; x <= mw + 1; x++) {
      b.set(x, 6, md + 2, 'tinted_glass', { role: 'glass' });
    }
    for (let z = -1; z <= md + 2; z++) {
      b.set(mw + 1, 6, z, 'tinted_glass', { role: 'glass' });
    }

    // Step 4: Crisp Two-Tone Cantilevered Flat Roofs & Trellis Fins
    b.phase(4);
    b.fill(-1, 10, -1, splitX + 3, 10, md + 2, b.style.wall, { role: 'wall' });
    // Secondary-color parapet trim line around primary roof
    b.hollowBox(-1, 10, -1, splitX + 3, 10, md + 2, b.style.trimSlab || b.style.roofSlab, {
      role: 'trim',
      half: 'bottom',
    });
    // Open-air architectural pergola beams over 2nd-floor terrace wing
    b.fill(splitX + 3, 10, 0, mw, 10, md - 1, b.style.trim, { role: 'trim' });
    for (let z = md; z <= md + 2; z += 1) {
      if (z % 2 === 0) {
        b.fill(splitX + 3, 10, z, mw, 10, z, b.style.trimSlab || b.style.roofSlab, { role: 'trim', half: 'top' });
      }
    }

    // Step 5: Pool lighting, sculpted hedges & ornamental tree
    b.phase(5);
    b.set(splitX + 1, 0, md + 2, 'sea_lantern');
    b.set(mw - 2, 0, md + 2, 'sea_lantern');
    b.set(1, 5, md + 1, 'sea_lantern');
    b.set(6, 5, md + 1, 'sea_lantern');
    b.fill(0, 1, md + 1, 1, 1, md + 4, b.style.foliage, { role: 'foliage' });
    b.tree(-2, 0, 2, 5, b.style.foliage, 'oak');

    // Step 6: Furnish both floors
    b.furnishRoom(1, 1, 1, mw - 2, md - 2, rng);
    b.furnishRoom(1, 5, 1, splitX + 1, md, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 3. TWO-STORY MULTI-GABLE TWO-COLOR LUXURY MANOR
  // Picturesque 2-story mansion with grand cross-gable front wing, sweeping
  // columned veranda porch, 2nd-story walkout balcony & crisp 2-color trim!
  // =========================================================================
  if (arch === 'grand_gable_manor') {
    const mw = Math.max(15, w);
    const md = Math.max(9, d);
    const gableW = Math.max(6, Math.floor(mw * 0.42));

    b.groundPad(-2, -2, mw + 2, md + 5, 0);

    // Step 1: Secondary-color foundation & front veranda base
    b.phase(1);
    b.fill(0, 1, 0, mw, 1, md, b.style.foundation, { role: 'foundation' });
    b.fill(0, 1, md, gableW, 1, md + 2, b.style.foundation, { role: 'foundation' });
    b.fill(gableW + 1, 1, md + 1, mw, 1, md + 3, b.style.foundation, { role: 'foundation' });

    // Step 2: Two full floors + porch deck + 2nd-floor balcony deck + stairs
    b.phase(2);
    b.fill(1, 1, 1, mw - 1, 1, md - 1, b.style.floor, { role: 'floor' });
    b.fill(1, 1, md, gableW - 1, 1, md + 1, b.style.floor, { role: 'floor' });
    b.fill(gableW + 1, 1, md + 1, mw, 1, md + 3, b.style.floor, { role: 'floor' });

    b.fill(0, 5, 0, mw, 5, md, b.style.trim, { role: 'trim' });
    b.fill(1, 5, 1, mw - 1, 5, md - 1, b.style.floor, { role: 'floor' });
    b.fill(0, 5, md, gableW, 5, md + 2, b.style.trim, { role: 'trim' });
    b.fill(1, 5, md, gableW - 1, 5, md + 1, b.style.floor, { role: 'floor' });
    // Upper veranda balcony roof/deck
    b.fill(gableW + 1, 5, md + 1, mw, 5, md + 3, b.style.wall, { role: 'wall' });

    // Indoor staircase
    b.clear(gableW + 1, 5, 2, gableW + 3, 5, 5);
    for (let s = 0; s < 4; s++) {
      b.set(gableW + 2, 2 + s, 5 - s, b.style.roofStair, { role: 'trim', facing: 'north', half: 'bottom' });
    }

    // Step 3: Crisp Primary-color walls + Secondary-color timber/stone corner framing
    b.phase(3);
    for (const [y1, y2] of [[2, 4], [6, 9]] as [number, number][]) {
      b.hollowBox(0, y1, 0, mw, y2, md, b.style.wall, { role: 'wall', exteriorWall: true });
      b.hollowBox(0, y1, md, gableW, y2, md + 2, b.style.wall, { role: 'wall', exteriorWall: true });
      b.clear(1, y1, md, gableW - 1, y2, md);

      b.pillars(0, y1, 0, mw, y2, md, b.style.pillar);
      b.pillars(0, y1, md, gableW, y2, md + 2, b.style.pillar);

      // Grand bay windows on front cross-gable wing
      b.window(2, y1 + 1, md + 2, Math.max(2, gableW - 3), 2, 'x', true, 'south');
      // Windows along veranda wing
      b.window(gableW + 5, y1 + 1, md, Math.max(2, mw - gableW - 6), 2, 'x', true, 'south');
      b.window(mw, y1 + 1, 3, Math.max(2, md - 5), 2, 'z', true, 'east');
      b.window(3, y1 + 1, 0, Math.max(3, mw - 6), 2, 'x', true, 'north');
    }

    b.doorway(gableW + 2, 2, md, 'south', true, false);
    b.doorway(gableW + 2, 6, md, 'south', false, false);

    // Veranda support columns
    for (const px of [gableW + 2, Math.floor((gableW + 2 + mw) / 2), mw]) {
      b.fill(px, 2, md + 3, px, 4, md + 3, b.style.wall, { role: 'wall' });
    }

    // Step 4: Intersecting Steep 2-Color Gabled Roofs!
    b.phase(4);
    b.gabledRoof(0, 10, 0, mw, md, 'x', 1, false);
    b.gabledRoof(0, 10, md - 2, gableW, md + 2, 'z', 1, true);

    // Step 5: Veranda & Upper Balcony Railings, Chimney & Garden Path
    b.phase(5);
    for (let x = gableW + 1; x <= mw; x++) {
      if (x !== gableW + 2 && x !== gableW + 3) {
        b.set(x, 2, md + 3, b.style.fence, { role: 'fence' });
      }
      b.set(x, 6, md + 3, b.style.fence, { role: 'fence' });
    }
    for (let z = md + 1; z <= md + 3; z++) {
      b.set(mw, 2, z, b.style.fence, { role: 'fence' });
      b.set(mw, 6, z, b.style.fence, { role: 'fence' });
    }
    b.set(mw, 7, md + 3, b.style.light, { role: 'light' });
    b.chimney(mw - 1, 10, 15, 2);

    b.fill(gableW + 2, 0, md + 4, gableW + 3, 0, md + 5, b.style.path, { role: 'path' });
    b.fill(0, 1, md + 3, gableW, 1, md + 3, b.style.foliage, { role: 'foliage' });
    b.tree(-2, 0, 2, 6, b.style.foliage, styleKey === 'white_spruce' ? 'spruce' : styleKey === 'pearl_cherry' ? 'cherry' : 'oak');

    // Step 6: Furnish both floors
    b.furnishRoom(1, 1, 1, mw - 1, md - 1, rng, { bed: false });
    b.furnishRoom(1, 5, 1, mw - 1, md - 1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 4. POOL MANSION (Existing L-shaped pool villa)
  // =========================================================================
  if (arch === 'pool_mansion') {
    b.groundPad(-2, -2, w + 4, d + 7, 0);
    b.phase(1);
    b.fill(0, 1, 0, w, 1, d, b.style.foundation, { role: 'foundation' });
    b.fill(0, 1, d + 1, 5, 1, d + 5, b.style.foundation, { role: 'foundation' });
    b.fill(6, 0, d + 1, w, 0, d + 5, 'quartz_block', { role: 'wallAlt' });
    b.fill(6, 1, d + 1, w, 1, d + 5, 'water');
    b.fill(5, 1, d + 1, 5, 1, d + 5, b.style.roofSlab, { role: 'roofTrim', half: 'bottom' });
    b.phase(2);
    b.fill(1, 1, 1, w - 1, 1, d - 1, b.style.floor, { role: 'floor' });
    b.fill(1, 1, d, 4, 1, d + 4, b.style.floor, { role: 'floor' });
    b.fill(0, 5, 0, w + 1, 5, d, b.style.wall, { role: 'wall' });
    b.phase(3);
    b.hollowBox(0, 2, 0, w, 4, d, b.style.wall, { role: 'wall', exteriorWall: true });
    b.fill(2, 2, d, w - 2, 4, d, b.style.glass, { role: 'glass', exteriorWall: true });
    b.fill(w, 2, 2, w, 4, d - 2, b.style.glass, { role: 'glass', exteriorWall: true });
    b.hollowBox(0, 2, d, 5, 4, d + 5, b.style.trim, { role: 'trim', exteriorWall: true });
    b.fill(5, 2, d + 1, 5, 4, d + 4, b.style.glass, { role: 'glass', exteriorWall: true });
    b.clear(1, 2, d, 4, 4, d);
    b.hollowBox(2, 6, 1, w + 2, 9, d + 2, b.style.wall, { role: 'wall', exteriorWall: true });
    b.fill(4, 6, d + 2, w, 8, d + 2, b.style.glass, { role: 'glass', exteriorWall: true });
    b.fill(w + 2, 6, 3, w + 2, 8, d, b.style.glass, { role: 'glass', exteriorWall: true });
    b.doorway(1, 2, d + 5, 'south', false);
    b.flatModernRoof(2, 10, 1, w + 2, d + 2, 1, true);
    b.phase(5);
    b.set(6, 1, d + 5, 'sea_lantern');
    b.set(w, 1, d + 5, 'sea_lantern');
    b.set(w, 1, d + 1, 'sea_lantern');
    b.fill(0, 6, 0, 1, 6, d, b.style.fence, { role: 'fence' });
    b.tree(-2, 0, 2, 5, b.style.foliage, 'oak');
    b.bush(w + 2, 1, d + 4, b.style.foliage);
    b.bush(w + 3, 1, 1, b.style.foliage);
    b.furnishRoom(1, 1, 1, w - 1, d - 1, rng);
    b.furnishRoom(3, 5, 2, w + 1, d + 1, rng, { kitchen: false });
    return b;
  }

  // =========================================================================
  // 5. CLIFF GLASS HOUSE
  // =========================================================================
  if (arch === 'cliff_glass_house') {
    b.groundPad(-2, -2, w + 3, d + 5, 0);
    b.phase(1);
    b.fill(-2, 0, -2, w + 2, 5, 3, 'stone');
    b.fill(2, 0, 4, 3, 5, 5, b.style.pillar);
    b.fill(w - 3, 0, 4, w - 2, 5, 5, b.style.pillar);
    b.phase(2);
    b.fill(0, 5, 0, w, 5, d + 3, b.style.trim, { role: 'trim' });
    b.fill(1, 5, 1, w - 1, 5, d, b.style.floor, { role: 'floor' });
    b.phase(3);
    b.hollowBox(0, 6, 0, w, 9, d, b.style.wall, { role: 'wall', exteriorWall: true });
    b.fill(1, 6, d, w - 1, 8, d, b.style.glass, { role: 'glass', exteriorWall: true });
    b.fill(0, 6, 2, 0, 8, d - 1, b.style.glass, { role: 'glass', exteriorWall: true });
    b.fill(w, 6, 2, w, 8, d - 1, b.style.glass, { role: 'glass', exteriorWall: true });
    for (let x = 2; x <= w - 2; x += 3) {
      b.fill(x, 6, d, x, 8, d, b.style.pillar);
    }
    b.fill(0, 6, d + 3, w, 6, d + 3, 'tinted_glass', { role: 'glass' });
    b.flatModernRoof(0, 10, 0, w, d + 2, 1, true);
    b.phase(5);
    b.set(0, 6, d + 3, 'sea_lantern');
    b.set(w, 6, d + 3, 'sea_lantern');
    b.fill(w + 1, 0, 1, w + 1, 5, 1, 'water');
    b.fill(w, 0, 0, w + 2, 0, 4, 'water');
    b.furnishRoom(1, 5, 1, w - 1, d - 1, rng);
    return b;
  }

  // =========================================================================
  // 6. TWIN-CUBE SKYBRIDGE VILLA
  // =========================================================================
  if (arch === 'twin_cube_bridge') {
    const cubeW = 5;
    const gap = 4;
    b.groundPad(-2, -2, cubeW * 2 + gap + 3, d + 3, 0);
    b.phase(1);
    b.fill(0, 1, 0, cubeW, 1, d - 2, b.style.foundation, { role: 'foundation' });
    b.fill(cubeW + gap, 1, 2, cubeW * 2 + gap, 1, d, b.style.foundation, { role: 'foundation' });
    b.fill(cubeW + 1, 0, 2, cubeW + gap - 1, 0, d - 2, 'water');
    b.phase(2);
    b.fill(1, 1, 1, cubeW - 1, 1, d - 3, b.style.floor, { role: 'floor' });
    b.fill(cubeW + gap + 1, 1, 3, cubeW * 2 + gap - 1, 1, d - 1, b.style.floor, { role: 'floor' });
    b.fill(cubeW, 5, 3, cubeW + gap, 5, 6, b.style.trim, { role: 'trim' });
    b.phase(3);
    b.hollowBox(0, 2, 0, cubeW, 8, d - 2, b.style.wall, { role: 'wall', exteriorWall: true });
    b.hollowBox(cubeW + gap, 2, 2, cubeW * 2 + gap, 8, d, b.style.trim, { role: 'trim', exteriorWall: true });
    b.fill(cubeW, 6, 3, cubeW + gap, 8, 3, b.style.glass, { role: 'glass', exteriorWall: true });
    b.fill(cubeW, 6, 6, cubeW + gap, 8, 6, b.style.glass, { role: 'glass', exteriorWall: true });
    b.clear(cubeW, 6, 4, cubeW + gap, 7, 5);
    b.fill(1, 2, d - 2, cubeW - 1, 4, d - 2, b.style.glass, { role: 'glass', exteriorWall: true });
    b.fill(cubeW + gap + 1, 2, d, cubeW * 2 + gap - 1, 4, d, b.style.glass, { role: 'glass', exteriorWall: true });
    b.doorway(2, 2, d - 2, 'south', false);
    b.flatModernRoof(0, 9, 0, cubeW, d - 2, 1, true);
    b.flatModernRoof(cubeW + gap, 9, 2, cubeW * 2 + gap, d, 1, true);
    b.fill(cubeW, 9, 3, cubeW + gap, 9, 6, b.style.roof, { phase: 4, role: 'roof' });
    b.phase(5);
    b.set(cubeW + 2, 0, 4, 'sea_lantern');
    b.bush(-1, 1, 1, b.style.foliage);
    b.bush(cubeW * 2 + gap + 2, 1, d - 1, b.style.foliage);
    b.furnishRoom(1, 1, 1, cubeW - 1, d - 3, rng);
    b.furnishRoom(cubeW + gap + 1, 1, 3, cubeW * 2 + gap - 1, d - 1, rng, { kitchen: false });
    return b;
  }

  // Default: Stepped 2-story modern villa
  const floors = Number(meta.params.floors || 2);
  b.groundPad(-2, -2, w + 3, d + 4, 0);
  b.phase(1);
  b.fill(0, 1, 0, w, 1, d, b.style.foundation, { role: 'foundation' });
  b.fill(0, 1, d + 1, w - 2, 1, d + 2, b.style.path, { role: 'path' });
  b.phase(2);
  b.fill(1, 1, 1, w - 1, 1, d - 1, b.style.floor, { role: 'floor' });
  b.phase(3);
  b.hollowBox(0, 2, 0, w, 5, d, b.style.wall, { role: 'wall', exteriorWall: true });
  b.fill(2, 2, d, w - 2, 4, d, b.style.glass, { role: 'glass', exteriorWall: true });
  b.fill(w, 2, 2, w, 4, d - 2, b.style.glass, { role: 'glass', exteriorWall: true });
  b.doorway(1, 2, d, 'south', false);

  if (floors >= 2) {
    const offset = rng.int(1, 2);
    b.phase(2);
    b.fill(offset, 5, 0, w + 1, 5, d - 1, b.style.trim, { role: 'trim' });
    b.phase(3);
    b.hollowBox(offset, 6, 0, w + 1, 9, d - 1, b.style.trim, { role: 'trim', exteriorWall: true });
    b.fill(offset + 2, 6, d - 1, w - 1, 8, d - 1, b.style.glass, { role: 'glass', exteriorWall: true });
    b.fill(offset, 6, d, w + 1, 6, d, 'tinted_glass', { role: 'glass' });
    b.flatModernRoof(offset, 10, 0, w + 1, d - 1, 1, true);
    b.furnishRoom(offset + 1, 5, 1, w, d - 2, rng, { kitchen: false });
  } else {
    b.flatModernRoof(0, 6, 0, w, d, 1, true);
  }
  b.phase(5);
  b.fill(2, 0, d + 1, w - 3, 0, d + 2, 'water');
  b.set(1, 1, d + 2, 'sea_lantern');
  b.set(w - 2, 1, d + 2, 'sea_lantern');
  b.tree(-2, 0, 1, 5, b.style.foliage, 'oak');
  b.bush(w + 2, 1, d - 1, b.style.foliage);
  b.furnishRoom(1, 1, 1, w - 1, d - 1, rng);
  return b;
}
