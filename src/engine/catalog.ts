import { BlueprintMeta, CategoryInfo, Difficulty, BuildSize, BiomeType, CategoryId } from './types';
import { buildExpansionBlueprints } from './expansionCatalog';
import { buildCuratedBlueprints } from './curatedCatalog';
import { buildPack1Blueprints } from './packs/pack1Catalog';
import { buildPack2Blueprints } from './packs/pack2Catalog';
import { buildPack3Blueprints } from './packs/pack3Catalog';
import { buildPack4Blueprints } from './packs/pack4Catalog';

const BASE_CATEGORIES: Omit<CategoryInfo, 'count'>[] = [
  { id: 'all', label: 'All Blueprints', shortLabel: 'All', description: 'Full architectural archive', accent: '#E5A95E' },
  { id: 'contiguous', label: 'Contiguous & Connected', shortLabel: 'Contiguous', description: 'Linked canal rows, bridges & compounds', accent: '#34B368', icon: 'Building2' },
  { id: 'modern', label: '2-Color Mansions & Villas', shortLabel: 'Mansions', description: 'Two-tone 2-floor estates', accent: '#E5A95E' },
  { id: 'underground', label: 'Cave Houses & Bunkers', shortLabel: 'Cave Houses', description: 'Mountain arch & cliff homes', accent: '#E5A95E' },
  { id: 'cottages', label: 'Fantasy, Treehouses & Isles', shortLabel: 'Fantasy', description: 'Treehouses, sky isles & domes', accent: '#E5A95E' },
  { id: 'medieval', label: 'Medieval, Japanese & Rustic', shortLabel: 'Medieval', description: 'Ryokans, mills & castles', accent: '#E5A95E' },
  { id: 'starter', label: 'Starter & Ocean Domes', shortLabel: 'Starter', description: 'Day-one bases & sea domes', accent: '#E5A95E' },
  { id: 'farms', label: 'Farms, Mills & Redstone', shortLabel: 'Farms', description: 'Windmills, barns & halls', accent: '#E5A95E' },
  { id: 'decor', label: 'Exterior & Interior Decor', shortLabel: 'Decor', description: 'Fountains, bridges & rooms', accent: '#E5A95E' },
];

type RawEntry = [
  name: string,
  archetype: string,
  style: string,
  biome: BiomeType,
  difficulty: Difficulty,
  size: BuildSize,
  primaryMaterial: string,
  defaultPaletteId: string,
  params: Record<string, number | string | boolean>,
  description: string,
];

function expand(category: CategoryId, entries: RawEntry[], startIdx: number): BlueprintMeta[] {
  return entries.map((e, i) => {
    const idx = startIdx + i;
    const [name, archetype, style, biome, difficulty, size, primaryMaterial, defaultPaletteId, params, description] = e;
    const slug = `${category}-${String(i + 1).padStart(2, '0')}`;
    const toolTip =
      difficulty === 'Easy'
        ? 'Stone or Iron Axe & Pickaxe (Unbreaking II helpful)'
        : difficulty === 'Medium'
        ? 'Iron/Diamond Pickaxe & Axe, Scaffolding recommended'
        : difficulty === 'Hard'
        ? 'Diamond Tools w/ Efficiency III, Silk Touch for glass'
        : 'Netherite/Diamond w/ Efficiency V, Silk Touch & Feather Falling IV';
    const placementTip =
      category === 'underground'
        ? 'Carve out the bounding box volume first, then light up perimeter before decorating.'
        : category === 'farms'
        ? 'Keep chunk borders aligned and light spawn-proof roofs with slabs or torches.'
        : `Best sited on flat ${biome} terrain; clear a 2-block margin around the foundation pad.`;

    return {
      id: slug,
      index: idx,
      name,
      category,
      archetype,
      style,
      biome,
      difficulty,
      size,
      primaryMaterial,
      defaultPaletteId,
      description,
      tags: [style, biome, primaryMaterial, size, difficulty],
      seed: idx * 7919 + 1337,
      params,
      toolTip,
      placementTip,
    };
  });
}

// === 1. STARTER & SURVIVAL HOUSES (25) ===
const STARTER_ENTRIES: RawEntry[] = [
  ['Oakwood Homestead Cabin', 'cabin', 'Cabin', 'Plains', 'Easy', 'Compact', 'Oak', 'original', { styleKey: 'oak', w: 7, d: 6, h: 4, porch: true, chimney: true }, 'Classic timber starter cabin with front porch, chimney, and warm loft space.'],
  ['Dirt-to-Diamond Dugout', 'dirt_dugout', 'Dugout', 'Plains', 'Easy', 'Compact', 'Dirt & Oak', 'oak_cobble', { styleKey: 'dirt_upgrade', w: 7, d: 6, h: 4 }, 'Night-one hillside shelter upgraded with glass facade and rooftop wheat plot.'],
  ['Pinecrest A-Frame Hideout', 'a_frame', 'A-Frame', 'Taiga', 'Easy', 'Compact', 'Spruce', 'spruce_deepslate', { styleKey: 'spruce', w: 6, d: 6, h: 4 }, 'Steep Nordic A-frame cabin maximizing head height behind a triangular window wall.'],
  ['Riverside Stilted Shack', 'stilted_riverside', 'Stilted', 'Swamp', 'Easy', 'Compact', 'Oak', 'original', { styleKey: 'oak', w: 7, d: 6, h: 4 }, 'Elevated fishing shack supported by oak pilings above calm river currents.'],
  ['Cliffside Overhang Starter', 'cliffside_starter', 'Cliffside', 'Mountains', 'Medium', 'Compact', 'Spruce', 'spruce_deepslate', { styleKey: 'spruce', w: 8, d: 6, h: 4 }, 'Compact stone-anchored outpost clinging to a windswept mountain cliff.'],
  ['L-Plan Beginner Homestead', 'l_shaped', 'L-Shaped', 'Plains', 'Medium', 'Medium', 'Oak', 'original', { styleKey: 'oak', w: 8, d: 6, h: 4 }, 'Spacious two-wing starter home framing a fenced herb courtyard.'],
  ['Timber Lookout Watchtower', 'watchtower', 'Tower', 'Forest', 'Medium', 'Medium', 'Spruce', 'spruce_deepslate', { styleKey: 'spruce', w: 5, d: 5, h: 4 }, 'Vertical starter tower with sleeping loft, ladder shaft, and wrap-around balcony.'],
  ['Birchmeadow Compact Cottage', 'cabin', 'Cabin', 'Forest', 'Easy', 'Compact', 'Birch', 'birch_sandstone', { styleKey: 'birch', w: 6, d: 5, h: 4, porch: false, farmPatch: true }, 'Sunlit birch starter home with an attached side wheat garden.'],
  ['Taiga Hunter A-Frame', 'a_frame', 'A-Frame', 'Snowy', 'Medium', 'Medium', 'Spruce', 'spruce_deepslate', { styleKey: 'spruce', w: 8, d: 7, h: 4 }, 'Wider alpine A-frame cabin with deep rear hearth and snow-shedding eaves.'],
  ['Meadow Gambrel Starter', 'cabin', 'Gambrel', 'Plains', 'Medium', 'Medium', 'Oak', 'oak_cobble', { styleKey: 'oak', w: 8, d: 7, h: 4, roofType: 'gambrel', porch: true }, 'Barn-roofed starter dwelling giving generous attic headroom for chests.'],
  ['Desert Oasis Mud Hut', 'cabin', 'Flat', 'Desert', 'Easy', 'Compact', 'Sandstone', 'birch_sandstone', { styleKey: 'sandstone', w: 7, d: 6, h: 4, roofType: 'hip', chimney: false }, 'Sun-baked sandstone starter house tailored for arid survival spawns.'],
  ['Savanna Ridge Lodge', 'l_shaped', 'L-Shaped', 'Savanna', 'Medium', 'Medium', 'Acacia', 'original', { styleKey: 'acacia', w: 9, d: 6, h: 4 }, 'Warm terracotta and acacia L-wing lodge built for open plateau views.'],
  ['Mangrove Dock Cabin', 'stilted_riverside', 'Stilted', 'Swamp', 'Medium', 'Medium', 'Spruce', 'spruce_deepslate', { styleKey: 'spruce', w: 8, d: 7, h: 4 }, 'Expansive waterfront dock house with deep boat slip and lantern railing.'],
  ['Highland Crag Refuge', 'cliffside_starter', 'Cliffside', 'Mountains', 'Medium', 'Medium', 'Oak', 'oak_cobble', { styleKey: 'oak', w: 9, d: 7, h: 4 }, 'Wide mountain ledge refuge featuring cantilevered panoramic windows.'],
  ['Birchwood Turf Bunker', 'dirt_dugout', 'Dugout', 'Forest', 'Easy', 'Compact', 'Birch', 'birch_sandstone', { styleKey: 'birch', w: 8, d: 6, h: 4 }, 'Camouflaged forest dugout with landscaped roof crops and warm porch lamps.'],
  ['Woodland Hip-Roof Cabin', 'cabin', 'Hip', 'Forest', 'Easy', 'Compact', 'Spruce', 'spruce_deepslate', { styleKey: 'spruce', w: 7, d: 7, h: 4, roofType: 'hip', porch: true }, 'Four-sided hip roof starter home with neat timber porch framing.'],
  ['Stone-Edge Frontier Tower', 'watchtower', 'Tower', 'Mountains', 'Medium', 'Medium', 'Cobblestone', 'oak_cobble', { styleKey: 'oak', w: 6, d: 6, h: 4 }, 'Fortified cobblestone-base lookout guarding mountain pass crossings.'],
  ['Compact Plains Starter V2', 'cabin', 'Cabin', 'Plains', 'Easy', 'Compact', 'Oak', 'original', { styleKey: 'oak', w: 9, d: 6, h: 4, porch: true, farmPatch: true, ridgeAxis: 'x' }, 'Upgraded survival cabin pairing an indoor kitchen corner with side crops.'],
  ['Lakeside A-Frame Boathouse', 'a_frame', 'A-Frame', 'Taiga', 'Medium', 'Medium', 'Birch', 'birch_sandstone', { styleKey: 'birch', w: 7, d: 8, h: 4 }, 'Elongated A-frame boathouse with glazed gable facing the shoreline.'],
  ['Acacia L-Wing Outpost', 'l_shaped', 'L-Shaped', 'Savanna', 'Medium', 'Medium', 'Acacia', 'original', { styleKey: 'acacia', w: 7, d: 7, h: 4 }, 'Bright acacia survival base with separated workshop and bedroom wings.'],
  ['Creekside Pier Shack', 'stilted_riverside', 'Stilted', 'Plains', 'Easy', 'Compact', 'Birch', 'birch_sandstone', { styleKey: 'birch', w: 6, d: 6, h: 4 }, 'Minimalist fishing outpost resting on slender pilings above lily pads.'],
  ['Emerald Hilltop Dugout', 'dirt_dugout', 'Dugout', 'Plains', 'Easy', 'Compact', 'Oak', 'original', { styleKey: 'oak', w: 9, d: 7, h: 4 }, 'Generous hillside burrow with double windows and irrigated garden roof.'],
  ['Frostpine Tall Cabin', 'cabin', 'Cabin', 'Snowy', 'Medium', 'Medium', 'Spruce', 'spruce_deepslate', { styleKey: 'spruce', w: 7, d: 8, h: 5, tallRoof: true, porch: true }, 'Steep-roofed winter cabin engineered to stand out against snowy taiga.'],
  ['Sandstone Mesa Watchpost', 'watchtower', 'Tower', 'Badlands', 'Medium', 'Medium', 'Sandstone', 'birch_sandstone', { styleKey: 'sandstone', w: 5, d: 5, h: 5 }, 'Vertical canyon sentinel offering desert-ready sunshade eaves.'],
  ['Tudor-Start Timber House', 'cabin', 'Gambrel', 'Plains', 'Medium', 'Medium', 'Oak', 'darkoak_bricks', { styleKey: 'acacia', w: 9, d: 7, h: 5, roofType: 'gambrel', porch: false }, 'Mid-game transition starter house with lofty vaulted ceiling and brick accents.'],
];

// === 2. COZY COTTAGES & FANTASY HOMES (25) ===
const COTTAGE_ENTRIES: RawEntry[] = [
  ['Scarlet Mushroom Cottage', 'mushroom_house', 'Mushroom', 'Dark Forest', 'Medium', 'Medium', 'Mushroom', 'original', { styleKey: 'fairy', r: 4, capColor: 'red' }, 'Whimsical red-capped toadstool home with carved stem doorway and baby shroom.'],
  ['Bag-End Hobbit Hole', 'hobbit_hole', 'Hobbit', 'Plains', 'Medium', 'Medium', 'Oak', 'original', { styleKey: 'warm', w: 9, d: 7, h: 4 }, 'Turf-roofed hillside burrow with round framed door and smoking brick chimney.'],
  ['Mistwood Witch Hut', 'witch_hut', 'Witch Hut', 'Swamp', 'Medium', 'Medium', 'Dark Oak', 'spruce_deepslate', { styleKey: 'swamp', w: 6, d: 6, h: 4 }, 'Stilted swamp apothecary crowned with a crooked conical witch-hat spire.'],
  ['Blossom Botanical Cottage', 'greenhouse_cottage', 'Greenhouse', 'Cherry Grove', 'Medium', 'Large', 'Cherry', 'cherry_quartz', { styleKey: 'cherry', w: 8, d: 7, h: 4 }, 'Pastel cherry cottage joined to a sunlit glass flower conservatory wing.'],
  ['Alchemist Spire Residence', 'apothecary_tower', 'Tower Cottage', 'Forest', 'Hard', 'Large', 'Spruce', 'darkoak_bricks', { styleKey: 'fairy', w: 8, d: 7, h: 4 }, 'Fairy-tale cottage flanked by a circular potion turret and wrap porch.'],
  ['Rosebay Wrap-Porch Cottage', 'cottage', 'Cottage', 'Forest', 'Medium', 'Medium', 'Oak', 'original', { styleKey: 'warm', w: 9, d: 7, h: 4, wrapPorch: true }, 'Inviting country cottage wrapped in lantern-lit timber porch railings.'],
  ['Amber Cap Toadstool Home', 'mushroom_house', 'Mushroom', 'Dark Forest', 'Medium', 'Medium', 'Mushroom', 'original', { styleKey: 'warm', r: 5, capColor: 'brown' }, 'Oversized brown woodland mushroom dwelling with warm loft bedroom.'],
  ['Mossy Shire Hill Home', 'hobbit_hole', 'Hobbit', 'Forest', 'Medium', 'Large', 'Spruce', 'spruce_deepslate', { styleKey: 'fairy', w: 11, d: 8, h: 4 }, 'Sprawling mossy hobbit dwelling topped with wildflower meadows and fence.'],
  ['Bogwater Herbalist Hut', 'witch_hut', 'Witch Hut', 'Swamp', 'Medium', 'Medium', 'Dark Oak', 'crimson_blackstone', { styleKey: 'swamp', w: 7, d: 7, h: 4 }, 'Deep-swamp potion hut illuminated by eerie cyan soul lanterns.'],
  ['Sunroom Bakery Cottage', 'greenhouse_cottage', 'Greenhouse', 'Plains', 'Medium', 'Large', 'Oak', 'original', { styleKey: 'warm', w: 9, d: 8, h: 4 }, 'Warm brick-trimmed cottage featuring a glass herb garden for bakery supplies.'],
  ['Sakura Apothecary Tower', 'apothecary_tower', 'Tower Cottage', 'Cherry Grove', 'Hard', 'Large', 'Cherry', 'cherry_quartz', { styleKey: 'cherry', w: 9, d: 7, h: 4 }, 'Pink-shingled blossom house with dramatic conical observatory turret.'],
  ['Gambrel Fairy-Tale Home', 'cottage', 'Gambrel', 'Plains', 'Medium', 'Medium', 'Spruce', 'original', { styleKey: 'fairy', w: 10, d: 7, h: 4, roofType: 'gambrel', wrapPorch: true }, 'Storybook cottage sporting a steep Dutch gambrel roof and dormer window.'],
  ['Pixie Red-Cap Studio', 'mushroom_house', 'Mushroom', 'Cherry Grove', 'Easy', 'Compact', 'Mushroom', 'cherry_quartz', { styleKey: 'cherry', r: 3, capColor: 'red' }, 'Petite enchanted toadstool hideaway ideal for fairy forest villages.'],
  ['Willowmere Shire Burrow', 'hobbit_hole', 'Hobbit', 'Cherry Grove', 'Medium', 'Medium', 'Cherry', 'cherry_quartz', { styleKey: 'cherry', w: 8, d: 7, h: 4 }, 'Cherry-framed hillside hobbit hole scented with surrounding blossom leaves.'],
  ['Hexwood Brewing Cabin', 'witch_hut', 'Witch Hut', 'Dark Forest', 'Hard', 'Medium', 'Dark Oak', 'spruce_deepslate', { styleKey: 'swamp', w: 8, d: 7, h: 4 }, 'Brooding oversized witch residence with cauldron porch and steep spire.'],
  ['Azalea Lush Conservatory', 'greenhouse_cottage', 'Greenhouse', 'Jungle', 'Hard', 'Large', 'Oak', 'bamboo_copper', { styleKey: 'fairy', w: 10, d: 7, h: 4 }, 'Botanist cottage merging timber living quarters with lush glasshouse crops.'],
  ['Starlight Enchanter Cottage', 'apothecary_tower', 'Tower Cottage', 'Taiga', 'Hard', 'Large', 'Spruce', 'spruce_deepslate', { styleKey: 'swamp', w: 9, d: 8, h: 5 }, 'Mystical alpine cottage anchoring a tall enchanting tower turret.'],
  ['Hearthstone Woodland Villa', 'cottage', 'Cottage', 'Taiga', 'Medium', 'Large', 'Spruce', 'spruce_deepslate', { styleKey: 'fairy', w: 11, d: 8, h: 5, wrapPorch: true }, 'Generous two-story woodland cottage with roaring hearth chimney.'],
  ['Truffle Brown Shroom Loft', 'mushroom_house', 'Mushroom', 'Swamp', 'Medium', 'Medium', 'Mushroom', 'spruce_deepslate', { styleKey: 'swamp', r: 4, capColor: 'brown' }, 'Swamp-dwelling brown mushroom tower fitted with cozy interior rugs.'],
  ['Sunlit Clover Hobbit House', 'hobbit_hole', 'Hobbit', 'Plains', 'Easy', 'Medium', 'Oak', 'oak_cobble', { styleKey: 'warm', w: 10, d: 7, h: 4 }, 'Cheery turf-roofed cottage with generous garden terrace and gravel walk.'],
  ['Nightshade Spire Hut', 'witch_hut', 'Witch Hut', 'Swamp', 'Medium', 'Compact', 'Dark Oak', 'crimson_blackstone', { styleKey: 'swamp', w: 6, d: 7, h: 4, spireH: 10, stiltH: 4 }, 'Narrow vertical witch cabin perched over dark lily-pad pools.'],
  ['Terracotta Tea Conservatory', 'greenhouse_cottage', 'Greenhouse', 'Plains', 'Medium', 'Large', 'Birch', 'birch_sandstone', { styleKey: 'warm', w: 8, d: 8, h: 4 }, 'Sunny countryside tea home glowing through full-height glass panes.'],
  ['Thistledown Turret Manor', 'apothecary_tower', 'Tower Cottage', 'Forest', 'Hard', 'Large', 'Dark Oak', 'darkoak_bricks', { styleKey: 'warm', w: 10, d: 8, h: 5 }, 'Double-height storybook cottage paired with a charming corner stone spire.'],
  ['Ivywood Porch Cottage', 'cottage', 'Cottage', 'Forest', 'Easy', 'Medium', 'Oak', 'oak_cobble', { styleKey: 'fairy', w: 8, d: 6, h: 4, wrapPorch: false }, 'Compact dormer cottage ideal for lining winding medieval lane streets.'],
  ['Cherryblossom Hill Burrow', 'hobbit_hole', 'Hobbit', 'Cherry Grove', 'Medium', 'Large', 'Cherry', 'cherry_quartz', { styleKey: 'cherry', w: 11, d: 7, h: 4 }, 'Pastel hilltop hobbit residence wrapped in cherry petals and glowing lamps.'],
];

// === 3. MODERN & LUXURY 2-COLOR BIG MANSIONS (25) ===
const MODERN_ENTRIES: RawEntry[] = [
  ['White & Deepslate Grand Estate Mansion', 'grand_estate_mansion', '2-Color Mansion', 'Plains', 'Hard', 'Monumental', 'Quartz & Deepslate', 'original', { styleKey: 'white_slate', w: 18, d: 10, fountain: true }, 'Symmetrical 2-floor snow-white & charcoal mansion with twin wings, columned portico, upper balcony, and courtyard fountain.'],
  ['Nordic White & Spruce 2-Color Mansion', 'two_tone_modern_mansion', '2-Color Mansion', 'Taiga', 'Hard', 'Monumental', 'White & Spruce', 'original', { styleKey: 'white_spruce', w: 16, d: 9 }, 'Sleek two-tone white concrete and warm spruce 2-story mansion wrapping an illuminated front infinity pool.'],
  ['Cream & Dark Oak Beverly Manor', 'grand_gable_manor', '2-Color Mansion', 'Plains', 'Hard', 'Large', 'Sandstone & Dark Oak', 'original', { styleKey: 'cream_darkoak', w: 16, d: 9 }, 'Picturesque 2-floor cream and espresso dark-oak manor with grand front gable, columned veranda, and upper balcony.'],
  ['Obsidian & Quartz Two-Tone Mansion', 'two_tone_modern_mansion', '2-Color Mansion', 'Mountains', 'Master', 'Monumental', 'Charcoal & White', 'original', { styleKey: 'charcoal_white', w: 17, d: 10 }, 'Inverted charcoal-and-white 2-story architectural mansion with cantilevered C-frame suite and glass sun deck.'],
  ['Ivory & Copper Chateau Mansion', 'grand_estate_mansion', '2-Color Mansion', 'Plains', 'Master', 'Monumental', 'Quartz & Copper', 'original', { styleKey: 'ivory_copper', w: 16, d: 10, fountain: true }, 'Regal two-color ivory quartz and oxidized copper 2-floor estate with grand central staircase and twin gables.'],
  ['Blossom & Pearl 2-Story Manor', 'grand_gable_manor', '2-Color Mansion', 'Cherry Grove', 'Hard', 'Large', 'Quartz & Cherry', 'cherry_quartz', { styleKey: 'pearl_cherry', w: 15, d: 9 }, 'Elegant two-color pearl quartz and cherry wood 2-story mansion with wrap veranda and bay windows.'],
  ['Royal Belvedere Symmetrical Mansion', 'grand_estate_mansion', '2-Color Mansion', 'Forest', 'Master', 'Monumental', 'Sandstone & Dark Oak', 'original', { styleKey: 'cream_darkoak', w: 20, d: 11, fountain: true }, 'Expansive 20-wide two-tone cream & dark-oak 2-floor mansion featuring twin wings and manicured topiary courtyard.'],
  ['Apex Two-Tone Poolside Mansion', 'two_tone_modern_mansion', '2-Color Mansion', 'Ocean', 'Hard', 'Monumental', 'Quartz & Deepslate', 'original', { styleKey: 'white_slate', w: 18, d: 9 }, 'Crisp white-and-slate 2-story coastal mansion with vertical architectural louvers and stepping-stone pool bridge.'],
  ['Highland White & Spruce Estate', 'grand_estate_mansion', '2-Color Mansion', 'Snowy', 'Hard', 'Monumental', 'White & Spruce', 'original', { styleKey: 'white_spruce', w: 16, d: 9, fountain: false }, 'Two-story alpine estate pairing pure white walls with rich spruce roof gables and twin stone chimneys.'],
  ['Hamptons White & Slate Gable Manor', 'grand_gable_manor', '2-Color Mansion', 'Ocean', 'Hard', 'Large', 'Quartz & Deepslate', 'original', { styleKey: 'white_slate', w: 17, d: 10 }, 'Coastal Hamptons-inspired 2-floor white and charcoal mansion with covered porch colonnade and upper deck.'],
  ['Sunbelt Cream & Oak Pool Mansion', 'two_tone_modern_mansion', '2-Color Mansion', 'Savanna', 'Hard', 'Large', 'Sandstone & Dark Oak', 'original', { styleKey: 'cream_darkoak', w: 15, d: 9 }, 'Warm two-color sandstone and dark-oak modern 2-floor mansion overlooking a lit courtyard reflecting pool.'],
  ['Monarch Charcoal & Quartz Estate', 'grand_estate_mansion', '2-Color Mansion', 'Mountains', 'Master', 'Monumental', 'Charcoal & White', 'original', { styleKey: 'charcoal_white', w: 18, d: 11, fountain: true }, 'Bold dark-body mansion accented by crisp white roof framing, grand portico columns, and courtyard fountain.'],
  ['Verdigris & Pearl Modern Mansion', 'two_tone_modern_mansion', '2-Color Mansion', 'Plains', 'Hard', 'Large', 'Quartz & Copper', 'bamboo_copper', { styleKey: 'ivory_copper', w: 16, d: 10 }, 'Distinctive two-tone ivory and verdigris copper 2-story mansion with open pergola terrace.'],
  ['Timberline Two-Color Gable Mansion', 'grand_gable_manor', '2-Color Mansion', 'Taiga', 'Medium', 'Large', 'White & Spruce', 'original', { styleKey: 'white_spruce', w: 15, d: 10 }, 'Clean two-story white & spruce manor combining pitched cross-gables with sunlit double bay windows.'],
  ['Sakura Courtyard Grand Estate', 'grand_estate_mansion', '2-Color Mansion', 'Cherry Grove', 'Master', 'Monumental', 'Quartz & Cherry', 'cherry_quartz', { styleKey: 'pearl_cherry', w: 18, d: 9, fountain: true }, 'Symmetrical 2-floor quartz & cherry mansion crowned by twin chimneys and a blossom-lined fountain walk.'],
  ['Azure Infinity Pool Mansion', 'pool_mansion', 'Pool Villa', 'Plains', 'Hard', 'Large', 'Quartz', 'original', { styleKey: 'quartz', w: 12, d: 9 }, 'L-shaped white concrete estate cantilevered over an illuminated infinity pool.'],
  ['Skyline Glass Cliff House', 'cliff_glass_house', 'Cliff Glass', 'Mountains', 'Hard', 'Large', 'Concrete', 'original', { styleKey: 'quartz', w: 11, d: 8 }, 'Dramatic architectural cliff villa featuring vertical louvers and waterfall drop.'],
  ['Twin-Cube Skybridge Villa', 'twin_cube_bridge', 'Skybridge', 'Plains', 'Master', 'Monumental', 'Concrete', 'original', { styleKey: 'dark_villa', w: 12, d: 9 }, 'Dual brutalist cubes linked across a koi channel by a glass corridor.'],
  ['Obsidian Crest Pool Estate', 'pool_mansion', 'Pool Villa', 'Mountains', 'Master', 'Monumental', 'Concrete', 'spruce_deepslate', { styleKey: 'dark_villa', w: 13, d: 9 }, 'Moody dark-gray concrete villa framing tinted glass walls and glowing pool.'],
  ['Desert Oasis Modern Villa', 'pool_mansion', 'Pool Villa', 'Desert', 'Hard', 'Large', 'Sandstone', 'birch_sandstone', { styleKey: 'desert_modern', w: 12, d: 8 }, 'Sun-washed modern residence uniting smooth sandstone planes with aqua water.'],
  ['Canyon Glass Cantilever', 'cliff_glass_house', 'Cliff Glass', 'Badlands', 'Hard', 'Large', 'Concrete', 'birch_sandstone', { styleKey: 'desert_modern', w: 12, d: 8 }, 'Overhanging desert canyon residence with seamless floor-to-ceiling glazing.'],
  ['Nordic Timber Modern Villa', 'modern_villa', 'Minimalist', 'Taiga', 'Medium', 'Medium', 'Concrete', 'spruce_deepslate', { styleKey: 'dark_villa', w: 10, d: 8, floors: 2 }, 'Two-story concrete and spruce architectural home with sunken lap pool.'],
  ['Monolith Skybridge Manor', 'twin_cube_bridge', 'Skybridge', 'Mountains', 'Master', 'Monumental', 'Quartz', 'original', { styleKey: 'quartz', w: 13, d: 10 }, 'Statement luxury compound uniting guest wing and primary suite overhead.'],
  ['Waterfall Ledge Villa', 'cliff_glass_house', 'Cliff Glass', 'Jungle', 'Master', 'Large', 'Quartz', 'bamboo_copper', { styleKey: 'quartz', w: 13, d: 8 }, 'Ultra-modern cantilevered residence flanked by a plunging side waterfall.'],
  ['Graphite Minimalist Loft', 'modern_villa', 'Minimalist', 'Taiga', 'Hard', 'Large', 'Concrete', 'spruce_deepslate', { styleKey: 'dark_villa', w: 12, d: 9, floors: 2 }, 'Sharp architectural dark-slate loft with wide wraparound glass ribbon.'],
];

// === 4. MEDIEVAL, JAPANESE & RUSTIC BUILDS (25) ===
const MEDIEVAL_ENTRIES: RawEntry[] = [
  ['Imperial Three-Tier Pagoda', 'japanese_pagoda', 'Pagoda', 'Cherry Grove', 'Hard', 'Large', 'Dark Oak', 'crimson_blackstone', { styleKey: 'japanese', w: 8, tiers: 3 }, 'Traditional flared-eave pagoda topped with a golden spire finial and koi pool.'],
  ['Frostbite Viking Longhouse', 'viking_longhouse', 'Longhouse', 'Snowy', 'Hard', 'Large', 'Spruce', 'spruce_deepslate', { styleKey: 'viking', w: 14, d: 8 }, 'Timber-ribbed Nordic feast hall with dragon prows and central campfire hearth.'],
  ['Jettied Tudor Townhouse', 'townhouse', 'Townhouse', 'Plains', 'Medium', 'Medium', 'Dark Oak', 'darkoak_bricks', { styleKey: 'tudor', w: 8, d: 7, jettied: true }, 'Classic overhanging medieval townhouse with stone base and upper timber frame.'],
  ['Sunlit Desert Courtyard Riad', 'desert_courtyard', 'Sandstone', 'Desert', 'Hard', 'Large', 'Sandstone', 'birch_sandstone', { styleKey: 'desert', w: 11 }, 'Enclosed Moorish sandstone villa centered on a cooling oasis fountain.'],
  ['Ironhold Four-Turret Keep', 'castle_keep', 'Castle', 'Mountains', 'Master', 'Monumental', 'Stone Bricks', 'darkoak_bricks', { styleKey: 'tudor', w: 10 }, 'Fortified medieval keep flanked by four cylindrical corner turrets and spires.'],
  ['Kyoto Five-Tier Grand Pagoda', 'japanese_pagoda', 'Pagoda', 'Cherry Grove', 'Master', 'Monumental', 'Crimson', 'crimson_blackstone', { styleKey: 'japanese', w: 10, tiers: 5 }, 'Towering five-tier temple pagoda framed by cherry blossoms and hanging lanterns.'],
  ['Skald Mead Hall Longhouse', 'viking_longhouse', 'Longhouse', 'Taiga', 'Hard', 'Large', 'Spruce', 'spruce_deepslate', { styleKey: 'viking', w: 16, d: 8 }, 'Extended clan gathering hall built for grand survival dining tables.'],
  ['Market-Row Timber House', 'townhouse', 'Townhouse', 'Forest', 'Medium', 'Medium', 'Dark Oak', 'darkoak_bricks', { styleKey: 'tudor', w: 9, d: 8, jettied: true }, 'Narrow urban medieval home with street-level barrel shopfront.'],
  ['Mirage Oasis Palace Villa', 'desert_courtyard', 'Sandstone', 'Desert', 'Master', 'Monumental', 'Sandstone', 'birch_sandstone', { styleKey: 'desert', w: 13 }, 'Grand sandstone courtyard compound accented by an oxidized copper dome.'],
  ['Bastion Stone Citadel Keep', 'castle_keep', 'Castle', 'Plains', 'Master', 'Monumental', 'Stone Bricks', 'spruce_deepslate', { styleKey: 'tudor', w: 12 }, 'Monumental stone fortress keep with crenelated roof deck and royal banners.'],
  ['Shrine Tea-Garden Pagoda', 'japanese_pagoda', 'Pagoda', 'Forest', 'Medium', 'Medium', 'Crimson', 'cherry_quartz', { styleKey: 'japanese', w: 7, tiers: 2 }, 'Compact two-tier Japanese garden pavilion with upturned eaves.'],
  ['Timberframe Corner Tavern', 'townhouse', 'Townhouse', 'Plains', 'Medium', 'Large', 'Dark Oak', 'darkoak_bricks', { styleKey: 'tudor', w: 10, d: 8, jettied: true }, 'Bustling medieval inn sporting tall roof gables and smoking chimney.'],
  ['Stormpeak Clan Longhouse', 'viking_longhouse', 'Longhouse', 'Mountains', 'Hard', 'Large', 'Spruce', 'spruce_deepslate', { styleKey: 'viking', w: 13, d: 9 }, 'Broad-beam mountain longhouse reinforced against alpine storms.'],
  ['Red-Dune Desert Villa', 'desert_courtyard', 'Sandstone', 'Badlands', 'Hard', 'Large', 'Sandstone', 'birch_sandstone', { styleKey: 'desert', w: 12 }, 'Warm terracotta and sandstone walled home framing a shaded fountain patio.'],
  ['Blackrock Watch Keep', 'castle_keep', 'Castle', 'Mountains', 'Master', 'Large', 'Deepslate', 'spruce_deepslate', { styleKey: 'viking', w: 9 }, 'Compact dark-stone citadel tower suitable for cliffside castle builds.'],
  ['Bamboo Mist Pagoda', 'japanese_pagoda', 'Pagoda', 'Jungle', 'Hard', 'Large', 'Bamboo', 'bamboo_copper', { styleKey: 'japanese', w: 9, tiers: 4 }, 'Four-tiered bamboo and deepslate pagoda perched amid misty greenery.'],
  ['Riverside Timber Guildhouse', 'townhouse', 'Townhouse', 'Forest', 'Medium', 'Medium', 'Oak', 'oak_cobble', { styleKey: 'tudor', w: 9, d: 7, jettied: false }, 'Flush-wall rustic guildhall suited for riverside village harbor strips.'],
  ['Fjord Warrior Longhouse', 'viking_longhouse', 'Longhouse', 'Snowy', 'Medium', 'Large', 'Spruce', 'spruce_deepslate', { styleKey: 'viking', w: 12, d: 7 }, 'Compact Norse longhouse with blazing floor hearth and gold prow ornaments.'],
  ['Saffron Merchant Riad', 'desert_courtyard', 'Sandstone', 'Desert', 'Medium', 'Large', 'Sandstone', 'birch_sandstone', { styleKey: 'desert', w: 10 }, 'Intimate sandstone courtyard dwelling crafted for desert trading cities.'],
  ['Clockwork Abby Keep', 'castle_keep', 'Castle', 'Plains', 'Master', 'Monumental', 'Stone Bricks', 'darkoak_bricks', { styleKey: 'tudor', w: 11 }, 'Tall medieval abbey fortress anchored by four steep-spired stone towers.'],
  ['Sakura Sanctuary Pavilion', 'japanese_pagoda', 'Pagoda', 'Cherry Grove', 'Hard', 'Large', 'Cherry', 'cherry_quartz', { styleKey: 'japanese', w: 8, tiers: 4 }, 'Four-tier blossom sanctuary crowned by gleaming gold finial rings.'],
  ['Cobble-Lane Apothecary Inn', 'townhouse', 'Townhouse', 'Taiga', 'Medium', 'Medium', 'Spruce', 'spruce_deepslate', { styleKey: 'viking', w: 8, d: 8, jettied: true }, 'Cozy nordic townhouse built with steep deepslate tiles and porch lantern.'],
  ['Wintershield Great Hall', 'viking_longhouse', 'Longhouse', 'Snowy', 'Master', 'Monumental', 'Spruce', 'spruce_deepslate', { styleKey: 'viking', w: 15, d: 9 }, 'Monumental timber longhouse designed as a full SMP clan headquarters.'],
  ['Golden Mirage Compound', 'desert_courtyard', 'Sandstone', 'Savanna', 'Hard', 'Large', 'Sandstone', 'birch_sandstone', { styleKey: 'desert', w: 11, wallH: 7, domeMat: 'gold_block' }, 'Enclosed savanna sandstone estate sheltering a jewel-toned water feature.'],
  ['Crimson Guard Fortress', 'castle_keep', 'Castle', 'Nether', 'Master', 'Monumental', 'Blackstone', 'crimson_blackstone', { styleKey: 'tudor', w: 10 }, 'Brooding four-tower stronghold redesigned for Nether hub conquest.'],
];

// === 5. CAVE HOUSES & SECRET BUNKERS (20) ===
const UNDERGROUND_ENTRIES: RawEntry[] = [
  ['Mountain Arch Oak Cave House', 'cave_arch_house', 'Cave House', 'Mountains', 'Medium', 'Large', 'Stone & Oak', 'original', { styleKey: 'oak_cave', w: 13, d: 9, waterfall: true }, 'Iconic arched timber-and-glass cave house carved into a mossy mountain cliff with cascading side waterfall.'],
  ['Two-Story Lush Cliff Cave House', 'lush_cliff_cave_house', 'Cave House', 'Lush Caves', 'Hard', 'Large', 'Moss & Oak', 'original', { styleKey: 'lush_cave', w: 13, d: 9 }, 'Two-floor cliffside cave dwelling with ground cave porch, upper panoramic rock-eye window, and lookout balcony.'],
  ['Ravine Hanging Twin-Bay Cave House', 'canyon_cave_house', 'Cave House', 'Mountains', 'Hard', 'Large', 'Deepslate & Spruce', 'spruce_deepslate', { styleKey: 'spruce_cave', w: 15, d: 9 }, 'Twin arched deepslate cave bays joined across a flooded ravine by a chain-hung timber cliffwalk.'],
  ['Alpine Snowcap Spruce Cave House', 'cave_arch_house', 'Cave House', 'Snowy', 'Medium', 'Large', 'Stone & Spruce', 'spruce_deepslate', { styleKey: 'spruce_cave', w: 15, d: 10, snowCap: true, waterfall: false }, 'Warm glowing spruce-framed cave home tucked beneath a snow-covered mountain peak with sleeping loft.'],
  ['Cherry Blossom Cliffside Cave Home', 'cave_arch_house', 'Cave House', 'Cherry Grove', 'Medium', 'Large', 'Stone & Cherry', 'cherry_quartz', { styleKey: 'cherry_cave', w: 12, d: 9, waterfall: true }, 'Pastel cherry-arch cave house nestled under a sakura-crowned hillside and lily-pad waterfall pond.'],
  ['Red Canyon Sandstone Cave House', 'canyon_cave_house', 'Cave House', 'Badlands', 'Hard', 'Large', 'Sandstone', 'birch_sandstone', { styleKey: 'canyon_cave', w: 16, d: 9 }, 'Desert cliff dwelling carved straight into layered sandstone canyon walls above a river gorge.'],
  ['Emerald Waterfall Grotto Cave House', 'lush_cliff_cave_house', 'Cave House', 'Jungle', 'Hard', 'Large', 'Moss & Spruce', 'original', { styleKey: 'oak_cave', w: 15, d: 10 }, 'Sprawling 2-story jungle cliff cave house with footbridge creek, azalea vines, and cantilevered deck.'],
  ['Taiga Crag Timber Cave Residence', 'cave_arch_house', 'Cave House', 'Taiga', 'Easy', 'Medium', 'Deepslate & Spruce', 'spruce_deepslate', { styleKey: 'spruce_cave', w: 11, d: 8, waterfall: true }, 'Compact survival mountain cave house featuring curved spruce log ribs and a cozy loft bed.'],
  ['Sakura Two-Floor Cliff Cave Villa', 'lush_cliff_cave_house', 'Cave House', 'Cherry Grove', 'Hard', 'Large', 'Cherry & Stone', 'cherry_quartz', { styleKey: 'cherry_cave', w: 14, d: 9 }, 'Double-decker blossom cliff cave house with upper walkout balcony and sunlit glass rock bays.'],
  ['Desert Mesa Arch Cave Dwelling', 'cave_arch_house', 'Cave House', 'Desert', 'Medium', 'Large', 'Sandstone', 'birch_sandstone', { styleKey: 'canyon_cave', w: 14, d: 9, waterfall: false }, 'Arched sandstone cave refuge offering cool shaded interiors and amber stained-glass cave windows.'],
  ['Deep Gorge Chain-Bridge Cave Base', 'canyon_cave_house', 'Cave House', 'Taiga', 'Hard', 'Monumental', 'Deepslate & Oak', 'original', { styleKey: 'oak_cave', w: 17, d: 10 }, 'Wide two-wing ravine cave house connected by a lantern-lit cliffside timber bridge.'],
  ['Mossy Hillside Starter Cave Home', 'cave_arch_house', 'Cave House', 'Forest', 'Easy', 'Medium', 'Moss & Oak', 'original', { styleKey: 'lush_cave', w: 11, d: 9, waterfall: true }, 'Beginner-friendly forest hillside cave house with curved oak window wall and waterfall pool.'],
  ['Amethyst Geode Sanctum', 'geode_sanctum', 'Geode', 'Lush Caves', 'Hard', 'Large', 'Amethyst', 'original', { styleKey: 'geode', w: 10, r: 5 }, 'Glowing subterranean crystal cutaway built around a calm sea-lantern pool.'],
  ['Redstone Piston Blast Bunker', 'piston_bunker', 'Bunker', 'Mountains', 'Hard', 'Medium', 'Deepslate', 'spruce_deepslate', { styleKey: 'bunker', w: 10, d: 8 }, 'Secret bunker featuring an exposed 2x2 sticky-piston door and repeater line.'],
  ['Vault-7 Fallout Shelter', 'vault_bunker', 'Vault', 'Plains', 'Medium', 'Medium', 'Concrete', 'spruce_deepslate', { styleKey: 'bunker', w: 9, d: 8 }, 'Subterranean survival vault with hydroponic wheat strip and airlock door.'],
  ['Royal Crystal Cathedral', 'geode_sanctum', 'Geode', 'Lush Caves', 'Master', 'Monumental', 'Amethyst', 'original', { styleKey: 'geode', w: 12, r: 6 }, 'Oversized carved amethyst geode home fitted with enchanted library ring.'],
  ['Hidden Meadow Piston Door', 'piston_bunker', 'Bunker', 'Plains', 'Hard', 'Medium', 'Deepslate', 'oak_cobble', { styleKey: 'bunker', w: 11, d: 8 }, 'Disguised hillside turf cap concealing a full redstone survival bunker.'],
  ['Deep Core Cryo Silo', 'vault_bunker', 'Vault', 'Snowy', 'Hard', 'Large', 'Concrete', 'original', { styleKey: 'bunker', w: 11, d: 9 }, 'Reinforced iron-trimmed research bunker built deep below snowfields.'],
  ['Obsidian Mirror Geode', 'geode_sanctum', 'Geode', 'Mountains', 'Hard', 'Medium', 'Amethyst', 'crimson_blackstone', { styleKey: 'geode', w: 9, r: 4, shellMat: 'obsidian' }, 'Compact dark-obsidian crystal chamber lit by suspended soul lanterns.'],
  ['Iron Gate Redstone Vault', 'piston_bunker', 'Bunker', 'Taiga', 'Hard', 'Large', 'Deepslate', 'spruce_deepslate', { styleKey: 'bunker', w: 12, d: 9 }, 'Heavy armored vault showcasing clear piston blast-door wiring paths.'],
];

// === 6. FARMS & FUNCTIONAL REDSTONE BUILDS (15) ===
const FARM_ENTRIES: RawEntry[] = [
  ['Automated Glass Crop Tower', 'crop_tower', 'Auto Farm', 'Plains', 'Medium', 'Large', 'Glass', 'original', { styleKey: 'rustic_farm', w: 8, d: 8, tiers: 3 }, 'Three-tier vertical greenhouse farm with central irrigation and hopper chest bay.'],
  ['Classic Red Gambrel Barn', 'animal_barn', 'Barn', 'Plains', 'Medium', 'Large', 'Terracotta', 'darkoak_bricks', { styleKey: 'rustic_farm', w: 9, d: 8 }, 'Iconic red-walled animal barn with hay loft, gambrel roof, and fenced paddock.'],
  ['Villager Trading Hall Arcade', 'trading_hall', 'Trading Hall', 'Plains', 'Medium', 'Large', 'Oak', 'original', { styleKey: 'rustic_farm', w: 10, d: 6 }, 'Organized multi-stall market hall with dedicated beds, barrels, and workstations.'],
  ['Elevated Iron Golem Farm', 'iron_farm', 'Iron Farm', 'Plains', 'Hard', 'Large', 'Stone Bricks', 'spruce_deepslate', { styleKey: 'redstone_lab', w: 9, d: 9 }, 'High-efficiency spawning platform with lava kill corner and hopper chest stack.'],
  ['Grand Enchanting Spire', 'enchanting_tower', 'Enchanting', 'Forest', 'Medium', 'Medium', 'Stone Bricks', 'spruce_deepslate', { styleKey: 'rustic_farm', r: 4, towerH: 7, wallMat: 'stone_bricks', lightMat: 'soul_lantern', carpetMat: 'carpet_blue' }, 'Round wizard tower containing the exact 15-bookshelf level-30 enchanting ring.'],
  ['Four-Tier Mega Crop Tower', 'crop_tower', 'Auto Farm', 'Forest', 'Hard', 'Monumental', 'Glass', 'bamboo_copper', { styleKey: 'redstone_lab', w: 9, d: 9, tiers: 4 }, 'Towering four-floor glass conservatory feeding dual ground-level output chests.'],
  ['Meadow Livestock Barn', 'animal_barn', 'Barn', 'Taiga', 'Easy', 'Medium', 'Terracotta', 'original', { styleKey: 'rustic_farm', w: 8, d: 7 }, 'Compact survival barn pairing indoor animal stalls with an outdoor hay yard.'],
  ['Grand Market Trading Hall', 'trading_hall', 'Trading Hall', 'Desert', 'Hard', 'Monumental', 'Sandstone', 'birch_sandstone', { styleKey: 'rustic_farm', w: 14, d: 7 }, 'Expanded seven-stall villager trading arcade lit by hanging porch lanterns.'],
  ['Industrial Iron Foundry', 'iron_farm', 'Iron Farm', 'Mountains', 'Master', 'Large', 'Deepslate', 'spruce_deepslate', { styleKey: 'redstone_lab', w: 10, d: 10 }, 'Upgraded iron farm rig featuring elevated glass villager pod and chute tower.'],
  ['Mystic Library Tower', 'enchanting_tower', 'Enchanting', 'Cherry Grove', 'Medium', 'Medium', 'Stone Bricks', 'cherry_quartz', { styleKey: 'rustic_farm', r: 4.5, towerH: 9, wallMat: 'quartz_block', lightMat: 'lantern', carpetMat: 'carpet_emerald' }, 'Ornate conical-roofed enchanting tower glowing with blue soul lighting.'],
  ['Compact Two-Tier Crop Rig', 'crop_tower', 'Auto Farm', 'Plains', 'Easy', 'Medium', 'Glass', 'original', { styleKey: 'rustic_farm', w: 7, d: 7, tiers: 2 }, 'Fast early-game wheat & carrot tower with easy hopper harvest chests.'],
  ['Timber Ranch Animal Barn', 'animal_barn', 'Barn', 'Savanna', 'Medium', 'Large', 'Terracotta', 'birch_sandstone', { styleKey: 'rustic_farm', w: 11, d: 8 }, 'Wide multi-pen ranch barn holding sheep, cows, and stored hay bales.'],
  ['Stonework Trading Arcade', 'trading_hall', 'Trading Hall', 'Taiga', 'Medium', 'Large', 'Spruce', 'spruce_deepslate', { styleKey: 'rustic_farm', w: 12, d: 6 }, 'Sturdy timber trading gallery tailored for librarian enchantment grinding.'],
  ['Compact Village Iron Rig', 'iron_farm', 'Iron Farm', 'Plains', 'Medium', 'Medium', 'Stone Bricks', 'oak_cobble', { styleKey: 'redstone_lab', w: 8, d: 8 }, 'Starter iron farm module engineered for low-material day-two assembly.'],
  ['Arcane Obsidian Spire', 'enchanting_tower', 'Enchanting', 'Mountains', 'Hard', 'Medium', 'Deepslate', 'crimson_blackstone', { styleKey: 'redstone_lab', r: 4, towerH: 10, wallMat: 'blackstone_bricks', lightMat: 'soul_lantern', carpetMat: 'carpet_red' }, 'Dark-stone enchanting tower designed as an endgame spellcraft centerpiece.'],
];

// === 7. EXTERIOR & INTERIOR DECORATIONS (15) ===
const DECOR_ENTRIES: RawEntry[] = [
  ['Grand Tiered Plaza Fountain', 'fountain', 'Fountain', 'Plains', 'Easy', 'Medium', 'Quartz', 'original', { styleKey: 'plaza', r: 4 }, 'Symmetric quartz town-square fountain crowned by glowing sea lanterns and posts.'],
  ['Arched Covered Timber Bridge', 'covered_bridge', 'Bridge', 'Forest', 'Medium', 'Large', 'Oak', 'original', { styleKey: 'plaza', len: 13 }, 'Scenic arched river bridge framed by roofed timber trusses and lantern hangs.'],
  ['Hexagonal Medieval Gazebo', 'gazebo', 'Gazebo', 'Cherry Grove', 'Easy', 'Medium', 'Spruce', 'cherry_quartz', { styleKey: 'plaza', r: 4 }, 'Open-air garden gazebo with conical roof, hanging chain lantern, and seating.'],
  ['Woodland Campfire Circle', 'campfire_circle', 'Campfire', 'Taiga', 'Easy', 'Compact', 'Spruce', 'spruce_deepslate', { styleKey: 'plaza' }, 'Cozy log-bench campsite surrounded by evergreens, barrels, and camp lantern.'],
  ['Cozy Hearth Living Room', 'interior_diorama', 'Living Room', 'Plains', 'Easy', 'Compact', 'Oak', 'original', { styleKey: 'interior', roomType: 'living' }, 'Cutaway living room layout with brick fireplace, plush rug, chairs, and shelves.'],
  ['Chef Rustic Kitchen Diorama', 'interior_diorama', 'Kitchen', 'Plains', 'Easy', 'Compact', 'Quartz', 'birch_sandstone', { styleKey: 'interior', roomType: 'kitchen' }, 'Compact survival kitchen blueprint integrating sink, smokers, barrels, and dining.'],
  ['Emerald Canopy Bedroom', 'interior_diorama', 'Bedroom', 'Forest', 'Easy', 'Compact', 'Oak', 'original', { styleKey: 'interior', roomType: 'bedroom' }, 'Balanced double-bed suite featuring bedside barrels, wall art, and book nook.'],
  ['Knight Armory & Trophy Hall', 'interior_diorama', 'Armory', 'Mountains', 'Medium', 'Compact', 'Deepslate', 'darkoak_bricks', { styleKey: 'interior', roomType: 'armory' }, 'Fortified armor workshop uniting anvils, banners, chests, and enchanting gear.'],
  ['Harbor Pier & Lighthouse', 'lighthouse', 'Lighthouse', 'Ocean', 'Hard', 'Large', 'Terracotta', 'original', { styleKey: 'plaza', towerColor: 'red_terracotta', towerTrim: 'white_concrete', pierLen: 6, segH: 4 }, 'Classic red-and-white coastal beacon paired with an extended wooden boat pier.'],
  ['Imperial Courtyard Fountain', 'fountain', 'Fountain', 'Desert', 'Medium', 'Large', 'Quartz', 'birch_sandstone', { styleKey: 'plaza', r: 5 }, 'Monumental five-radius plaza fountain encircled by glowing lantern pillars.'],
  ['Grand Canal Covered Bridge', 'covered_bridge', 'Bridge', 'Plains', 'Medium', 'Large', 'Oak', 'darkoak_bricks', { styleKey: 'plaza', len: 16 }, 'Wide spanning covered bridge engineered to link sprawling village districts.'],
  ['Garden Wedding Gazebo', 'gazebo', 'Gazebo', 'Plains', 'Easy', 'Medium', 'Quartz', 'cherry_quartz', { styleKey: 'plaza', r: 5 }, 'Spacious floral gazebo built for central park intersections and courtyards.'],
  ['Ranger Trail Campfire Site', 'campfire_circle', 'Campfire', 'Forest', 'Easy', 'Compact', 'Oak', 'oak_cobble', { styleKey: 'plaza', campR: 6, logMat: 'oak_log', withTent: true }, 'Wayfarer resting camp with split-log seats and quick supply chest access.'],
  ['Compact Quartz Fountain', 'fountain', 'Fountain', 'Cherry Grove', 'Easy', 'Compact', 'Quartz', 'cherry_quartz', { styleKey: 'plaza', r: 3 }, 'Neat pocket-sized fountain designed for cottage courtyards and town lanes.'],
  ['Royal Garden Overlook Pier', 'lighthouse', 'Lighthouse', 'Ocean', 'Hard', 'Large', 'Quartz', 'spruce_deepslate', { styleKey: 'plaza', towerColor: 'quartz_block', towerTrim: 'deepslate_tiles', pierLen: 9, segH: 5 }, 'Tall harbor guiding light rising over deep blue lily-dotted bay waters.'],
];

export const ALL_BLUEPRINTS: BlueprintMeta[] = [
  ...expand('starter', STARTER_ENTRIES, 1),
  ...expand('cottages', COTTAGE_ENTRIES, 26),
  ...expand('modern', MODERN_ENTRIES, 51),
  ...expand('medieval', MEDIEVAL_ENTRIES, 76),
  ...expand('underground', UNDERGROUND_ENTRIES, 101),
  ...expand('farms', FARM_ENTRIES, 121),
  ...expand('decor', DECOR_ENTRIES, 136),
  ...buildExpansionBlueprints(151),
  ...buildCuratedBlueprints(361),
  ...buildPack1Blueprints(409),
  ...buildPack2Blueprints(487),
  ...buildPack3Blueprints(565),
  ...buildPack4Blueprints(643),
];

export const CATEGORIES: CategoryInfo[] = BASE_CATEGORIES.map((cat) => ({
  ...cat,
  count:
    cat.id === 'all'
      ? ALL_BLUEPRINTS.length
      : ALL_BLUEPRINTS.filter((b) => b.category === cat.id).length,
}));

const BASE_FILTER_STYLES = [
  'All',
  'Canal Row',
  'Terraced Row',
  'Bridge Villas',
  'Courtyard Compound',
  'Canopy Village',
  'Japanese Compound',
  'Skybridge Duplex',
  'Survival Cloister',
  'Survival Mansion',
  'Cantilever Villa',
  'Botanical Manor',
  'Nordic A-Frame',
  'Shogun Villa',
  'Cliff Villa',
  'Copper Manor',
  'French Château',
  'Victorian Gothic',
  'Cantilever Palace',
  'Samurai Castle',
  'Oasis Palace',
  'Alpine Ski Lodge',
  'Neoclassical Villa',
  'Brutalist Atrium',
  'Tudor Estate',
  'Amalfi Cliff Estate',
  'Nordic Fortress',
  'Baroque Palace',
  'Cloud Citadel',
  'Gothic Cathedral',
  'Clocktower Plaza',
  'Coastal Lighthouse',
  'Harbor Wharf',
  'Galleon Ship',
  'Arcane Academy',
  'Dwarven Gatehouse',
  'Pagoda Complex',
  'Aqueduct Town',
  'Colosseum Arena',
  'Steampunk Airship',
  'Desert Bazaar',
  'Cliff Monastery',
  'Witch Cottage',
  'Glasshouse Cottage',
  'Hobbit Burrow',
  'Mushroom Manor',
  'Stilt Boathouse',
  'Elven Spire',
  'Artisan Bakery',
  'Cliff Hermitage',
  'Windmill Cottage',
  'Overgrown Manor',
  'Nordic Longhouse',
  'Cherry Teahouse',
  'River Twin-Cottage',
  'Lush Sinkhole',
  'Amethyst Geode',
  'Vault Bunker',
  'Dwarf Forge',
  'Atlantis Dome',
  'Storage Rotunda',
  'Trading Cathedral',
  'Waterwheel Tower',
  'Greenhouse Dome',
  'Iron Foundry',
  'Arcane Orrery',
  'Dragon Bridge',
  'Royal Throne Hall',
  '2-Color Mansion',
  'Cave House',
  'Waterfall Cave',
  'Cave Fortress',
  'Ice Cave',
  'Treehouse',
  'Sky Island',
  'Alpine Chalet',
  'Mediterranean',
  'Ryokan Onsen',
  'Waterwheel Mill',
  'Windmill',
  'Underwater Dome',
  'Observatory',
  'Cliff Shrine',
  'Canal House',
  'Cabin',
  'A-Frame',
  'Mushroom',
  'Hobbit',
  'Witch Hut',
  'Pagoda',
  'Longhouse',
  'Castle',
  'Bunker',
  'Geode',
  'Auto Farm',
  'Bridge',
];

export const FILTER_STYLES: string[] = Array.from(
  new Set([...BASE_FILTER_STYLES, ...ALL_BLUEPRINTS.map((b) => b.style)]),
);

export const FILTER_BIOMES: (BiomeType | 'All')[] = [
  'All',
  'Plains',
  'Taiga',
  'Forest',
  'Cherry Grove',
  'Desert',
  'Mountains',
  'Swamp',
  'Lush Caves',
  'Ocean',
  'Snowy',
];

export const FILTER_SIZES: (BuildSize | 'All')[] = ['All', 'Compact', 'Medium', 'Large', 'Monumental'];
export const FILTER_DIFFICULTIES: (Difficulty | 'All')[] = ['All', 'Easy', 'Medium', 'Hard', 'Master'];
