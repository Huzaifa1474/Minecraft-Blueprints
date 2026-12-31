import { BlueprintMeta, BiomeType, BuildSize, CategoryId, Difficulty } from './types';

interface ArchetypeSeed {
  archetype: string;
  styleLabel: string;
  category: CategoryId;
  count: number;
  names: string[];
  styles: string[];
  biomes: BiomeType[];
  palettes: string[];
  sizes: BuildSize[];
  difficulties: Difficulty[];
  descTemplate: (name: string, biome: BiomeType) => string;
  paramGen: (i: number) => Record<string, number | string | boolean>;
}

const EXPANSION_SPECS: ArchetypeSeed[] = [
  // 1. Fantasy Canopy Treehouses (14)
  {
    archetype: 'treehouse_canopy',
    styleLabel: 'Treehouse',
    category: 'cottages',
    count: 14,
    names: [
      'Elderwood Canopy Treehouse', 'Sakura Blossom Treehouse', 'Taiga Giant Spruce Treehouse',
      'Azalea Hanging Canopy Lodge', 'Twin-Pod Rope Bridge Treehouse', 'Moonlight Dark-Oak Treehouse',
      'Birch Crown Woodland Treehouse', 'Emerald Jungle Canopy Base', 'Misty Swamp Cypress Treehouse',
      'Starlight Fairy-Ring Treehouse', 'Highland Pine Canopy Outpost', 'Golden Birch Treetop Study',
      'Blossom Twin-Deck Treehouse', 'Ancient Oak Root Sanctuary',
    ],
    styles: ['oak_rustic', 'cherry_zen', 'spruce_alpine', 'oak_rustic', 'spruce_alpine', 'gothic_slate', 'mediterranean'],
    biomes: ['Forest', 'Cherry Grove', 'Taiga', 'Jungle', 'Forest', 'Dark Forest', 'Forest', 'Jungle', 'Swamp', 'Cherry Grove', 'Mountains', 'Forest', 'Cherry Grove', 'Dark Forest'],
    palettes: ['original', 'cherry_quartz', 'spruce_deepslate', 'bamboo_copper', 'oak_cobble', 'darkoak_bricks'],
    sizes: ['Medium', 'Large'],
    difficulties: ['Medium', 'Hard'],
    descTemplate: (n, bm) => `YouTube-inspired organic canopy treehouse (${n}) nestled in ${bm} foliage with flaring trunk roots, ladder shaft, and hanging lanterns.`,
    paramGen: (i) => ({
      styleKey: ['oak_rustic', 'cherry_zen', 'spruce_alpine', 'oak_rustic', 'bamboo_shrine', 'gothic_slate', 'mediterranean'][i % 7],
      w: 9 + (i % 4),
      trunkH: 5 + (i % 4),
      variant: i,
      leafMat: ['oak_leaves', 'cherry_leaves', 'spruce_leaves', 'azalea_leaves'][i % 4],
      trunkMat: ['oak_log', 'cherry_log', 'spruce_log', 'dark_oak_log', 'birch_log'][i % 5],
    }),
  },

  // 2. Floating Sky-Island Sanctuaries (12)
  {
    archetype: 'floating_sky_island',
    styleLabel: 'Sky Island',
    category: 'cottages',
    count: 12,
    names: [
      'Aether Cottage Sky Island', 'Sakura Floating Pagoda Island', 'Emerald Waterfall Sky Base',
      'Cloudpeak Alpine Sky Island', 'Mystic Floating Shrine Isle', 'Crystal Deepslate Sky Island',
      'Sunlit Birch Floating Haven', 'Overgrown Ruin Sky Island', 'Celestial Cherry Sky Villa',
      'Nordic Pine Floating Outpost', 'Lantern Bridge Sky Sanctuary', 'Starfall Spire Sky Island',
    ],
    styles: ['oak_rustic', 'cherry_zen', 'spruce_alpine', 'bamboo_shrine', 'gothic_slate'],
    biomes: ['Mountains', 'Cherry Grove', 'Plains', 'Snowy', 'Mountains', 'Dark Forest', 'Forest', 'Jungle', 'Cherry Grove', 'Taiga', 'Plains', 'Mountains'],
    palettes: ['original', 'cherry_quartz', 'spruce_deepslate', 'bamboo_copper', 'crimson_blackstone'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Hard', 'Master'],
    descTemplate: (_n, bm) => `Gravity-defying floating rock island tailored for ${bm} skies, complete with cascading edge waterfall, dangling anchor chains, and hilltop home.`,
    paramGen: (i) => ({
      styleKey: ['oak_rustic', 'cherry_zen', 'spruce_alpine', 'bamboo_shrine', 'gothic_slate', 'mediterranean'][i % 6],
      w: 10 + (i % 4) * 1,
      variant: i,
    }),
  },

  // 3. Waterwheel River Mills (12)
  {
    archetype: 'waterwheel_mill',
    styleLabel: 'Waterwheel Mill',
    category: 'medieval',
    count: 12,
    names: [
      'Oakbrook Rustic Waterwheel Mill', 'Nordic Deepslate River Mill', 'Cherry Creek Tea Water Mill',
      'Stonebridge Sawmill & Aqueduct', 'Timberframe Grain Water Mill', 'Mossy Valley Flour Mill House',
      'Copper-Roof Canal Water Mill', 'Alpine Snowmelt Timber Mill', 'Tudor Cobble Millhouse Estate',
      'Bamboo Zen Stream Water Mill', 'Highland Forge Waterwheel Hall', 'Old-World Bakery River Mill',
    ],
    styles: ['oak_rustic', 'spruce_alpine', 'cherry_zen', 'bamboo_shrine', 'venice_pastel'],
    biomes: ['Plains', 'Taiga', 'Cherry Grove', 'Forest', 'Plains', 'Forest', 'Ocean', 'Snowy', 'Plains', 'Jungle', 'Mountains', 'Forest'],
    palettes: ['original', 'spruce_deepslate', 'cherry_quartz', 'darkoak_bricks', 'bamboo_copper'],
    sizes: ['Large', 'Medium'],
    difficulties: ['Medium', 'Hard'],
    descTemplate: (_n, bm) => `Classic ${bm} riverside mill house featuring a massive sculpted vertical wooden waterwheel fed by an elevated aqueduct flume.`,
    paramGen: (i) => ({
      styleKey: ['oak_rustic', 'spruce_alpine', 'cherry_zen', 'bamboo_shrine', 'venice_pastel', 'gothic_slate'][i % 6],
      w: 8 + (i % 4),
      d: 7 + (i % 3),
      variant: i,
    }),
  },

  // 4. Fantasy Windmill Farmhouses (12)
  {
    archetype: 'windmill_farmhouse',
    styleLabel: 'Windmill',
    category: 'farms',
    count: 12,
    names: [
      'Golden Plains Windmill House', 'Alpine Timber Sail Windmill', 'Dutch Meadow Grain Windmill',
      'Cherry Hilltop Breeze Windmill', 'Sandstone Desert Wind Tower', 'Tudor Stone-Base Windmill',
      'Harvest Valley Giant Windmill', 'Nordic Spruce Cliff Windmill', 'Coastal Brick Harbor Windmill',
      'Savanna Acacia Farm Windmill', 'Highland Crag Stone Windmill', 'Sunlit Birch Estate Windmill',
    ],
    styles: ['oak_rustic', 'spruce_alpine', 'cherry_zen', 'mediterranean', 'venice_pastel'],
    biomes: ['Plains', 'Taiga', 'Plains', 'Cherry Grove', 'Desert', 'Forest', 'Plains', 'Snowy', 'Ocean', 'Savanna', 'Mountains', 'Forest'],
    palettes: ['original', 'spruce_deepslate', 'oak_cobble', 'cherry_quartz', 'birch_sandstone', 'darkoak_bricks'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Medium', 'Hard'],
    descTemplate: (_n, bm) => `Tapered stone-and-timber ${bm} windmill farmhouse crowned by giant diagonal canvas sails and surrounding wheat rows.`,
    paramGen: (i) => ({
      styleKey: ['oak_rustic', 'spruce_alpine', 'cherry_zen', 'mediterranean', 'venice_pastel', 'adobe_pueblo'][i % 6],
      w: 9 + (i % 3),
      towerH: 11 + (i % 4),
      variant: i,
    }),
  },

  // 5. Underwater Glass-Dome Atlantean Bases (12)
  {
    archetype: 'underwater_glass_dome',
    styleLabel: 'Underwater Dome',
    category: 'starter',
    count: 12,
    names: [
      'Atlantean Prismarine Glass Dome', 'Coral Reef Sea-Lantern Dome', 'Deep Ocean Conduit Sanctuary',
      'Quartz & Copper Ocean Habitat', 'Arctic Sub-Sea Glass Dome', 'Emerald Lagoon Glass Bubble',
      'Nautilus Deep-Sea Observatory', 'Sunken Temple Glass Dome Base', 'Abyssal Deepslate Ocean Pod',
      'Tropical Reef Starter Glass Dome', 'Pearl Bay Underwater Villa', 'Poseidon Core Sea-Floor Dome',
    ],
    styles: ['atlantean', 'gothic_slate', 'ice_glacier', 'mediterranean'],
    biomes: ['Ocean', 'Ocean', 'Ocean', 'Ocean', 'Snowy', 'Ocean', 'Ocean', 'Ocean', 'Ocean', 'Ocean', 'Ocean', 'Ocean'],
    palettes: ['original', 'bamboo_copper', 'cherry_quartz', 'spruce_deepslate'],
    sizes: ['Medium', 'Large'],
    difficulties: ['Medium', 'Hard'],
    descTemplate: () => `Submersible ocean-floor glass dome base with structural ribs, front airlock tunnel, glowing sea-lantern core, and lush indoor habitat.`,
    paramGen: (i) => ({
      styleKey: ['atlantean', 'mediterranean', 'gothic_slate', 'ice_glacier'][i % 4],
      w: 10 + (i % 4),
      variant: i,
    }),
  },

  // 6. Japanese Ryokan & Onsen Hot-Spring Estates (14)
  {
    archetype: 'japanese_ryokan_onsen',
    styleLabel: 'Ryokan Onsen',
    category: 'medieval',
    count: 14,
    names: [
      'Kyoto Sakura Onsen Ryokan', 'Bamboo Mist Hot-Spring Estate', 'Crimson Torii Courtyard Inn',
      'Snowy Mountain Onsen Ryokan', 'Zen Garden Shoji Water Villa', 'Imperial Maple Ryokan Manor',
      'Moonlit Koi Pond Japanese Inn', 'Highland Cedar Bathhouse Estate', 'Blossom Valley Tea Ryokan',
      'Obsidian Slate Modern Ryokan', 'Golden Bamboo Pavilion Estate', 'Forest Spring Shogun Ryokan',
      'Misty Valley Twin-Wing Ryokan', 'Lotus Courtyard Japanese Villa',
    ],
    styles: ['cherry_zen', 'bamboo_shrine', 'spruce_alpine', 'gothic_slate'],
    biomes: ['Cherry Grove', 'Jungle', 'Forest', 'Snowy', 'Cherry Grove', 'Mountains', 'Cherry Grove', 'Taiga', 'Cherry Grove', 'Mountains', 'Jungle', 'Forest', 'Taiga', 'Plains'],
    palettes: ['original', 'cherry_quartz', 'bamboo_copper', 'crimson_blackstone', 'spruce_deepslate'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Hard', 'Master'],
    descTemplate: (_n, bm) => `Sweeping U-shaped ${bm} Japanese ryokan framing a steaming outdoor hot-spring onsen pool, red torii entry gate, and shoji glass screens.`,
    paramGen: (i) => ({
      styleKey: ['cherry_zen', 'bamboo_shrine', 'spruce_alpine', 'gothic_slate'][i % 4],
      w: 14 + (i % 4),
      d: 10 + (i % 3),
      variant: i,
    }),
  },

  // 7. Luxury Alpine Ski Chalets (14)
  {
    archetype: 'alpine_ski_chalet',
    styleLabel: 'Alpine Chalet',
    category: 'modern',
    count: 14,
    names: [
      'Zermatt White & Spruce Ski Chalet', 'Aspen Two-Tone Timber Chalet', 'Glacier Peak Glass A-Gable Lodge',
      'Nordic Deepslate Mountain Chalet', 'Frostpine Luxury Two-Floor Chalet', 'Matterhorn Hearth & Balcony Villa',
      'Emerald Slope Timber Chalet', 'Evergreen Ridge Grand Ski Lodge', 'Alpenrose White & Slate Chalet',
      'Timberwolf Double-Height Chalet', 'Snowfall Panorama Timber Estate', 'Highland Birch & Stone Chalet',
      'Summit Hearth Two-Color Chalet', 'Valhalla Pine Mountain Chalet',
    ],
    styles: ['spruce_alpine', 'gothic_slate', 'oak_rustic', 'ice_glacier'],
    biomes: ['Snowy', 'Taiga', 'Mountains', 'Snowy', 'Taiga', 'Mountains', 'Forest', 'Snowy', 'Mountains', 'Taiga', 'Snowy', 'Forest', 'Mountains', 'Taiga'],
    palettes: ['original', 'spruce_deepslate', 'darkoak_bricks', 'oak_cobble'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Hard', 'Master'],
    descTemplate: (_n, bm) => `Grand 2-story ${bm} luxury ski chalet with deep overhanging eaves, double-height triangular glass gable, cantilevered timber balcony, and tall stone chimney.`,
    paramGen: (i) => ({
      styleKey: ['spruce_alpine', 'gothic_slate', 'oak_rustic', 'ice_glacier'][i % 4],
      w: 13 + (i % 4),
      d: 10 + (i % 3),
      variant: i,
    }),
  },

  // 8. Mediterranean Coastal Terracotta Villas (14)
  {
    archetype: 'mediterranean_villa',
    styleLabel: 'Mediterranean',
    category: 'modern',
    count: 14,
    names: [
      'Santorini White & Terracotta Villa', 'Amalfi Cliffside Archway Estate', 'Tuscan Sunlit Courtyard Villa',
      'Azure Coast Plunge-Pool Villa', 'Ibiza Whitewashed Tower Mansion', 'Riviera Sandstone Loggia Villa',
      'Palma Two-Color Coastal Estate', 'Cyprus Arched Terrace Mansion', 'Capri Limestone & Copper Villa',
      'Seville Terracotta Plunge Villa', 'Aegean Breeze Poolside Estate', 'Provence Cream & Clay Manor',
      'Corsica Bell-Tower Villa', 'Mallorca Sun-Deck Estate',
    ],
    styles: ['mediterranean', 'venice_pastel', 'adobe_pueblo', 'atlantean'],
    biomes: ['Ocean', 'Desert', 'Plains', 'Ocean', 'Ocean', 'Savanna', 'Ocean', 'Desert', 'Ocean', 'Savanna', 'Ocean', 'Plains', 'Ocean', 'Desert'],
    palettes: ['original', 'birch_sandstone', 'cherry_quartz', 'bamboo_copper'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Hard', 'Master'],
    descTemplate: (_n, bm) => `Sun-drenched ${bm} Mediterranean courtyard villa uniting crisp white walls, warm terracotta hip roofs, arched loggia columns, and a turquoise plunge pool.`,
    paramGen: (i) => ({
      styleKey: ['mediterranean', 'venice_pastel', 'adobe_pueblo', 'atlantean'][i % 4],
      w: 14 + (i % 4),
      d: 10 + (i % 3),
      variant: i,
    }),
  },

  // 9. Wizard & Astronomer Observatory Spires (12)
  {
    archetype: 'wizard_observatory',
    styleLabel: 'Observatory',
    category: 'cottages',
    count: 12,
    names: [
      'Copper-Dome Astronomer Spire', 'Starlight Wizard Observatory', 'Amethyst Arcane Telescope Tower',
      'Clockwork Brass Sky Observatory', 'Highland Mage Library Spire', 'Sakura Stargazer Dome Tower',
      'Obsidian Eclipse Observatory', 'Emerald Sage Cantilever Tower', 'Ivory Citadel Star Dome',
      'Frostpeak Celestial Observatory', 'Alchemist Copper Cupola Spire', 'Arcane Zenith Telescope Keep',
    ],
    styles: ['gothic_slate', 'atlantean', 'oak_rustic', 'cherry_zen', 'gothic_noir'],
    biomes: ['Mountains', 'Taiga', 'Lush Caves', 'Plains', 'Forest', 'Cherry Grove', 'Mountains', 'Forest', 'Plains', 'Snowy', 'Dark Forest', 'Mountains'],
    palettes: ['original', 'spruce_deepslate', 'bamboo_copper', 'cherry_quartz', 'crimson_blackstone'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Hard', 'Master'],
    descTemplate: (_n, bm) => `Multi-tier ${bm} wizard observatory spire with cantilevered enchanting study, oxidized copper cupola dome, and skyward brass telescope.`,
    paramGen: (i) => ({
      styleKey: ['gothic_slate', 'atlantean', 'oak_rustic', 'cherry_zen', 'gothic_noir', 'spruce_alpine'][i % 6],
      w: 9 + (i % 3),
      variant: i,
    }),
  },

  // 10. Sculpted Skull & Dragon-Mouth Cave Fortresses (14)
  {
    archetype: 'skull_dragon_cave',
    styleLabel: 'Cave Fortress',
    category: 'underground',
    count: 14,
    names: [
      'Ancient Skull-Mouth Cave Base', 'Nether Lava-Eye Skull Fortress', 'Deepslate Titan Cave Sanctum',
      'Emerald Moat Skull Cavern', 'Obsidian Dragon-Jaw Mountain Base', 'Canyon Bone-Arch Cave Keep',
      'Soul-Fire Eyed Cliff Cavern', 'Frostskull Mountain Stronghold', 'Crimson Magma Skull Lair',
      'Mossy Relic Skull Cave House', 'Dreadspire Jaw-Bridge Cavern', 'Gilded Obsidian Monolith Cave',
      'Sunken Relic Skull Sanctuary', 'Ironjaw Cliffside Cave Base',
    ],
    styles: ['gothic_slate', 'gothic_noir', 'spruce_alpine', 'oak_rustic'],
    biomes: ['Mountains', 'Nether', 'Mountains', 'Dark Forest', 'Nether', 'Badlands', 'Mountains', 'Snowy', 'Nether', 'Jungle', 'Mountains', 'Nether', 'Swamp', 'Mountains'],
    palettes: ['original', 'crimson_blackstone', 'spruce_deepslate', 'darkoak_bricks'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Hard', 'Master'],
    descTemplate: (_n, bm) => `Dramatic sculpted ${bm} skull-faced mountain cavern featuring glowing recessed eye sockets, open jaw entrance bridge, and furnished interior hall.`,
    paramGen: (i) => ({
      styleKey: ['gothic_slate', 'gothic_noir', 'spruce_alpine', 'oak_rustic'][i % 4],
      w: 14 + (i % 4),
      d: 10 + (i % 3),
      variant: i,
    }),
  },

  // 11. Waterfall Grotto Cliff Mansions (14)
  {
    archetype: 'waterfall_grotto_mansion',
    styleLabel: 'Waterfall Cave',
    category: 'underground',
    count: 14,
    names: [
      'Twin-Gallery Waterfall Cliff Mansion', 'Emerald Curtain Waterfall Cave', 'Nordic Gorge Glass Waterfall Base',
      'Sakura Cascade Cliffside Cavern', 'Jungle Plunge Waterfall Sanctuary', 'Quartz Lagoon Waterfall Cave Home',
      'Misty Canyon Split-Waterfall Base', 'Alpine Cascade Double-Floor Cave', 'Spruce Deck Waterfall Grotto',
      'Obsidian Cliff Waterfall Villa', 'Azalea Lagoon Curtain-Fall Base', 'Highland Twin-Bay Waterfall Home',
      'Cedar Bridge Waterfall Cavern', 'Crystal Fall Cliffside Mansion',
    ],
    styles: ['oak_rustic', 'spruce_alpine', 'cherry_zen', 'gothic_slate', 'mediterranean'],
    biomes: ['Mountains', 'Jungle', 'Taiga', 'Cherry Grove', 'Jungle', 'Mountains', 'Badlands', 'Snowy', 'Taiga', 'Mountains', 'Lush Caves', 'Mountains', 'Forest', 'Lush Caves'],
    palettes: ['original', 'spruce_deepslate', 'cherry_quartz', 'bamboo_copper'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Hard', 'Master'],
    descTemplate: (_n, bm) => `Disruptive-style ${bm} mountain cliff cave mansion split by a dramatic curtain waterfall plunging past two stories of panoramic glass galleries.`,
    paramGen: (i) => ({
      styleKey: ['oak_rustic', 'spruce_alpine', 'cherry_zen', 'gothic_slate', 'mediterranean'][i % 5],
      w: 14 + (i % 4),
      d: 10 + (i % 3),
      variant: i,
    }),
  },

  // 12. Tundra Ice-Spire Crystal Cave Bases (12)
  {
    archetype: 'ice_spire_cave',
    styleLabel: 'Ice Cave',
    category: 'underground',
    count: 12,
    names: [
      'Glacier Spire Warm Timber Cave', 'Frostbite Crystal Cavern House', 'Arctic Blue-Ice Hearth Refuge',
      'Aurora Tundra Ice-Peak Cave', 'Nordic Snowdrift Crystal Base', 'Permafrost Amber-Glass Cave',
      'Polar Spire Cliffside Hideout', 'Wintercrown Ice-Arch Sanctuary', 'Sub-Zero Spruce & Ice Cavern',
      'Icicle Ridge Lantern Cave Home', 'Frozen Summit Glacier Lodge', 'Boreal Crystal Cave Outpost',
    ],
    styles: ['ice_glacier', 'spruce_alpine'],
    biomes: ['Snowy', 'Snowy', 'Snowy', 'Snowy', 'Snowy', 'Snowy', 'Snowy', 'Mountains', 'Snowy', 'Snowy', 'Mountains', 'Snowy'],
    palettes: ['original', 'spruce_deepslate', 'cherry_quartz'],
    sizes: ['Large', 'Medium'],
    difficulties: ['Medium', 'Hard'],
    descTemplate: () => `Carved directly inside jagged translucent cyan-ice spires with glowing warm amber windows and cozy spruce hearth interiors.`,
    paramGen: (i) => ({
      styleKey: i % 2 === 0 ? 'ice_glacier' : 'spruce_alpine',
      w: 12 + (i % 4),
      d: 9 + (i % 3),
      variant: i,
    }),
  },

  // 13. Bamboo Cliffside Hanging Temple Shrines (12)
  {
    archetype: 'bamboo_cliff_shrine',
    styleLabel: 'Cliff Shrine',
    category: 'medieval',
    count: 12,
    names: [
      'Misty Mountain Hanging Temple', 'Crimson Pillar Cliffside Shrine', 'Bamboo Overlook Sky Monastery',
      'Sakura Precipice Hanging Pagoda', 'Jade Cliff Stilted Sanctuary', 'Golden Eave Ravine Shrine',
      'Cloudstep Asian Cliff Temple', 'Waterfall Ledge Bamboo Shrine', 'Dragon-Ridge Hanging Pavilion',
      'Lotus Cliff Cantilever Temple', 'Taiga Crag Crimson Shrine', 'Sun-Gate Hanging Cliff Monastery',
    ],
    styles: ['bamboo_shrine', 'cherry_zen', 'gothic_noir'],
    biomes: ['Mountains', 'Cherry Grove', 'Jungle', 'Cherry Grove', 'Jungle', 'Mountains', 'Mountains', 'Jungle', 'Mountains', 'Cherry Grove', 'Taiga', 'Mountains'],
    palettes: ['original', 'bamboo_copper', 'cherry_quartz', 'crimson_blackstone'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Hard', 'Master'],
    descTemplate: (_n, bm) => `Dramatic ${bm} cantilevered hanging temple anchored to a sheer rock face by tall crimson stilts, flared eaves, and glowing porch lanterns.`,
    paramGen: (i) => ({
      styleKey: ['bamboo_shrine', 'cherry_zen', 'gothic_noir'][i % 3],
      w: 10 + (i % 4),
      variant: i,
    }),
  },

  // 14. Venice Waterfront Canal Townhouses (12)
  {
    archetype: 'venice_canal_house',
    styleLabel: 'Canal House',
    category: 'medieval',
    count: 12,
    names: [
      'Venetian Terracotta Canal House', 'Amsterdam Stepped-Gable Canal Home', 'Gondola Pier Pastel Townhouse',
      'Bruges Brick Waterfront Residence', 'Harbor Archway Canal Bakery', 'Quartz Quay Narrow Canal Villa',
      'Copper-Roof Canal Merchant House', 'Lantern Dock 3-Story Canal Home', 'Tudor Canal-Side Apothecary',
      'Sakura Canal Tea Townhouse', 'Nordic Fjord Canal Wharf House', 'Grand Canal Corner Palazzo',
    ],
    styles: ['venice_pastel', 'mediterranean', 'oak_rustic', 'cherry_zen', 'spruce_alpine'],
    biomes: ['Ocean', 'Plains', 'Ocean', 'Plains', 'Ocean', 'Ocean', 'Ocean', 'Plains', 'Forest', 'Cherry Grove', 'Taiga', 'Ocean'],
    palettes: ['original', 'darkoak_bricks', 'birch_sandstone', 'cherry_quartz', 'spruce_deepslate'],
    sizes: ['Medium', 'Large'],
    difficulties: ['Medium', 'Hard'],
    descTemplate: () => `Tall three-story European waterfront townhouse with stepped front gable, stone canal quay, wooden mooring pier, and wrought-iron lantern posts.`,
    paramGen: (i) => ({
      styleKey: ['venice_pastel', 'mediterranean', 'oak_rustic', 'cherry_zen', 'spruce_alpine'][i % 5],
      w: 8 + (i % 4),
      d: 9 + (i % 3),
      variant: i,
    }),
  },

  // 15. Gothic Twin-Spire 2-Color Grand Mansions (14)
  {
    archetype: 'gothic_twin_spire_mansion',
    styleLabel: '2-Color Mansion',
    category: 'modern',
    count: 14,
    names: [
      'Obsidian & Quartz Twin-Spire Mansion', 'Victorian White & Slate Manor', 'Moonstone Gothic 2-Color Estate',
      'Blackstone & Gold Citadel Mansion', 'Ravenwood Twin-Tower Manor', 'Ivory & Charcoal Cathedral Mansion',
      'Frostspire Gothic Alpine Estate', 'Crimson & Noir Vampire Mansion', 'Silvergate Twin-Clock Mansion',
      'Highland Slate Neo-Gothic Villa', 'Sapphire Lancet 2-Story Manor', 'Crownpoint Iron-Gate Mansion',
      'Twilight Quartz & Basalt Estate', 'Royal Bell-Spire Grand Mansion',
    ],
    styles: ['gothic_slate', 'gothic_noir', 'spruce_alpine', 'cherry_zen'],
    biomes: ['Dark Forest', 'Plains', 'Mountains', 'Nether', 'Dark Forest', 'Plains', 'Snowy', 'Dark Forest', 'Forest', 'Mountains', 'Taiga', 'Plains', 'Mountains', 'Plains'],
    palettes: ['original', 'spruce_deepslate', 'crimson_blackstone', 'darkoak_bricks', 'cherry_quartz'],
    sizes: ['Monumental', 'Large'],
    difficulties: ['Master', 'Hard'],
    descTemplate: (_n, bm) => `Monumental 2-story two-color ${bm} neo-gothic mansion framed by twin pointed clock spires, tall lancet stained glass, and an iron-gated courtyard.`,
    paramGen: (i) => ({
      styleKey: ['gothic_slate', 'gothic_noir', 'spruce_alpine', 'cherry_zen'][i % 4],
      w: 16 + (i % 3) * 2,
      d: 10 + (i % 3),
      variant: i,
    }),
  },

  // 16. Courtyard Hacienda & Adobe Pueblo 2-Floor Mansions (16)
  {
    archetype: 'courtyard_hacienda_pueblo',
    styleLabel: '2-Color Mansion',
    category: 'modern',
    count: 16,
    names: [
      'Santa Fe Two-Color Adobe Mansion', 'Desert Oasis Courtyard Hacienda', 'Terracotta & Cream Pueblo Estate',
      'Red-Mesa Stepped Courtyard Villa', 'Golden Sandstone Viga Mansion', 'Savanna Sun-Patio Hacienda',
      'Saffron & White Modern Hacienda', 'Canyon Rim 2-Floor Pueblo Manor', 'Mirage Fountain Courtyard Estate',
      'Palm-Court Two-Tone Hacienda', 'Sedona Terracotta Roof Mansion', 'Oasis Archway Desert Mansion',
      'Warm Ivory & Clay Courtyard Villa', 'Dune-Crest Two-Story Hacienda', 'Solstice Patio Pueblo Estate',
      'Baja White & Sandstone Mansion',
    ],
    styles: ['adobe_pueblo', 'mediterranean', 'venice_pastel', 'oak_rustic'],
    biomes: ['Desert', 'Desert', 'Badlands', 'Badlands', 'Desert', 'Savanna', 'Desert', 'Badlands', 'Desert', 'Savanna', 'Badlands', 'Desert', 'Plains', 'Desert', 'Savanna', 'Ocean'],
    palettes: ['original', 'birch_sandstone', 'bamboo_copper', 'oak_cobble'],
    sizes: ['Large', 'Monumental'],
    difficulties: ['Hard', 'Master'],
    descTemplate: (_n, bm) => `Sprawling 2-floor two-tone ${bm} courtyard hacienda mansion with exposed timber roof beams, central tiled fountain patio, and arched entry wall.`,
    paramGen: (i) => ({
      styleKey: ['adobe_pueblo', 'mediterranean', 'venice_pastel', 'oak_rustic'][i % 4],
      w: 15 + (i % 4),
      d: 11 + (i % 3),
      variant: i,
    }),
  },
];

export function buildExpansionBlueprints(startIndex = 151): BlueprintMeta[] {
  const list: BlueprintMeta[] = [];
  let idx = startIndex;

  for (const spec of EXPANSION_SPECS) {
    // Strict 1-of-1 invariant: emit only flagship variant 0 per unique archetype
    for (let i = 0; i < 1; i++) {
      const name = spec.names[i] || `${spec.styleLabel} Design #${i + 1}`;
      const biome = spec.biomes[i % spec.biomes.length];
      const difficulty = spec.difficulties[i % spec.difficulties.length];
      const size = spec.sizes[i % spec.sizes.length];
      const defaultPaletteId = spec.palettes[i % spec.palettes.length];
      const params = spec.paramGen(i);

      list.push({
        id: `exp-${spec.archetype}-${String(i + 1).padStart(2, '0')}`,
        index: idx,
        name,
        category: spec.category,
        archetype: spec.archetype,
        style: spec.styleLabel,
        biome,
        difficulty,
        size,
        primaryMaterial: spec.styleLabel,
        defaultPaletteId,
        description: spec.descTemplate(name, biome),
        tags: [spec.styleLabel, biome, size, difficulty, 'YouTube Inspired'],
        seed: idx * 9157 + 4242,
        params,
        toolTip:
          difficulty === 'Master'
            ? 'Netherite/Diamond Efficiency V, Silk Touch & Scaffolding'
            : difficulty === 'Hard'
            ? 'Diamond Pickaxe & Axe w/ Efficiency III, Silk Touch for glass'
            : 'Iron/Diamond Tools & Scaffolding recommended',
        placementTip: `Pairs seamlessly with the ${biome} 3D Surrounding Environment; use the Environment switcher in the 3D Studio to preview terrain contexts.`,
      });
      idx++;
    }
  }

  return list;
}
