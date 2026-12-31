import { BlueprintMeta, BiomeType, BuildSize, CategoryId, Difficulty } from '../types';

interface Pack1ArchetypeSpec {
  archetype: string;
  styleLabel: string;
  category: CategoryId;
  names: [string, string, string, string, string, string];
  biomes: [BiomeType, BiomeType, BiomeType, BiomeType, BiomeType, BiomeType];
  palettes: [string, string, string, string, string, string];
  sizes: [BuildSize, BuildSize, BuildSize, BuildSize, BuildSize, BuildSize];
  difficulties: [Difficulty, Difficulty, Difficulty, Difficulty, Difficulty, Difficulty];
  primaryMaterials: [string, string, string, string, string, string];
  descriptions: [string, string, string, string, string, string];
  recommendedEnvs: [string, string, string, string, string, string];
  paramGen: (variant: number) => Record<string, number | string | boolean>;
}

const PACK1_SPECS: Pack1ArchetypeSpec[] = [
  // 1. Diagonal Witch Cottage (6)
  {
    archetype: 'diagonal_witch_cottage',
    styleLabel: 'Witch Cottage',
    category: 'cottages',
    names: [
      'Briarwood Crooked Witch Cottage',
      'Moonlit Amethyst Arcane Cottage',
      'Moss-Veil Bog Herbalist Cottage',
      'Crimson Hex-Spire Forest Cottage',
      'Thornhollow Alchemist Brew-House',
      'Twilight Willow Coven Sanctuary',
    ],
    biomes: ['Swamp', 'Dark Forest', 'Swamp', 'Dark Forest', 'Taiga', 'Swamp'],
    palettes: ['original', 'spruce_deepslate', 'darkoak_bricks', 'crimson_blackstone', 'spruce_deepslate', 'bamboo_copper'],
    sizes: ['Large', 'Large', 'Large', 'Large', 'Medium', 'Monumental'],
    difficulties: ['Hard', 'Master', 'Hard', 'Master', 'Hard', 'Master'],
    primaryMaterials: [
      'Dark Oak & Deepslate',
      'Spruce & Amethyst',
      'Mud Bricks & Copper',
      'Crimson & Blackstone',
      'Tuff & Spruce',
      'Warped Timber & Slate',
    ],
    descriptions: [
      'Steep curved witch-gable cottage with flared bell-cast eaves, jettied half-timbered alchemy attic, crooked smoking stone chimney, and cauldron porch.',
      'Mirrored arcane witch sanctuary crowned with an amethyst-ribbed swoop roof, cyan soul-lantern overhangs, bay brewing alcove, and spellbook loft.',
      'Bog-edge herbalist cottage resting on mossy stilts with oxidized copper ridge trim, dual gable dormers, hanging herb drying deck, and crooked hearth.',
      'Dramatic dark-forest hex cottage fusing a steep crimson-trimmed swoop gable with a crooked conical witch-hat turret and blackstone alchemy cellar.',
      'Compact steep-pitched taiga brew-house with twin overhanging bay windows, crooked brick chimney stack, barrel porch, and rear apothecary garden.',
      'Grand 2.5-story twilight witch manor boasting sweeping warped-plank curves, twin crooked chimneys, cantilevered potion deck, and enchanting attic.',
    ],
    recommendedEnvs: ['swamp_bayou', 'dark_forest_glade', 'swamp_bayou', 'dark_forest_glade', 'taiga_ridge', 'swamp_bayou'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['witch_swamp', 'witch_amethyst', 'witch_copper', 'witch_crimson', 'witch_tuff', 'witch_warped'][v],
      hw: [5, 6, 5, 5, 4, 6][v],
      hd: [5, 5, 6, 5, 5, 6][v],
      mirror: v % 2 === 1 ? -1 : 1,
      hasTurret: v === 3 || v === 5,
      dormers: v === 2 || v === 5 ? 2 : 1,
      roofLift: [4, 5, 4, 6, 4, 5][v],
    }),
  },

  // 2. Botanical Glasshouse Cottage (6)
  {
    archetype: 'botanical_glasshouse_cottage',
    styleLabel: 'Glasshouse Cottage',
    category: 'cottages',
    names: [
      'Fernhollow Arched Glasshouse Cottage',
      'Sakura Domed Conservatory Cottage',
      'Verdigris Copper Atrium Cottage',
      'Lush Azalea Hanging-Moss Villa',
      'Sunlit Birch Apiary Glasshouse',
      'Dewdrop Botanical Manor & Rotunda',
    ],
    biomes: ['Forest', 'Cherry Grove', 'Plains', 'Jungle', 'Forest', 'Plains'],
    palettes: ['original', 'cherry_quartz', 'bamboo_copper', 'oak_cobble', 'birch_sandstone', 'original'],
    sizes: ['Large', 'Large', 'Large', 'Large', 'Medium', 'Monumental'],
    difficulties: ['Hard', 'Hard', 'Master', 'Hard', 'Medium', 'Master'],
    primaryMaterials: [
      'Oak & Mossy Cobble',
      'Cherry & Quartz',
      'Copper & Sandstone',
      'Bamboo & Tuff',
      'Birch & Amber Glass',
      'Stone Bricks & Copper',
    ],
    descriptions: [
      'Asymmetrical stone-and-plaster cottage fused seamlessly with a barrel-vaulted glass conservatory, raised azalea planter beds, and hanging moss vines.',
      'Pastel cherry-wood cottage joined to a hemispherical glass dome conservatory sheltering an indoor sakura tree, stone fountain, and blossom loft.',
      'Patina copper-ribbed botanical residence uniting a gabled timber home with a twin-bay arched atrium, potting turret, and irrigated flower troughs.',
      'Two-story vertical jungle conservatory cottage dripping with hanging azalea chandeliers, indoor mossy waterfall wall, and bamboo viewing gallery.',
      'Warm birch-and-sandstone apiary cottage featuring a south-facing lean-to amber glasshouse, sunlit seed attic, and flowering herb patio.',
      'Monumental storybook botanical manor anchoring a full circular domed glass rotunda, cobbled garden arbor, and vaulted timber library.',
    ],
    recommendedEnvs: ['oak_forest_clearing', 'cherry_blossom_hill', 'plains_meadow', 'jungle_canopy', 'wildflower_valley', 'estate_gardens'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['glass_fern', 'glass_sakura', 'glass_copper', 'glass_azalea', 'glass_birch', 'glass_rotunda'][v],
      hw: [5, 5, 6, 5, 4, 6][v],
      hd: [5, 5, 5, 6, 4, 6][v],
      domeMode: v === 1 || v === 5,
      mirror: v === 1 || v === 3 ? -1 : 1,
      greenW: [6, 7, 7, 6, 5, 8][v],
      greenH: [5, 6, 6, 7, 4, 7][v],
    }),
  },

  // 3. Hobbit Clover Burrow (6)
  {
    archetype: 'hobbit_clover_burrow',
    styleLabel: 'Hobbit Burrow',
    category: 'cottages',
    names: [
      'Greenhill Clover-Leaf Hobbit Burrow',
      'Shirebrook Mill-Garden Hobbit Home',
      'Blossom-Crest Sakura Hobbit Burrow',
      'Bramblewood Twin-Tier Hill Burrow',
      'Sunmeadow Golden Wheat Hobbit Hall',
      'Frostmoss Highland Turf Burrow',
    ],
    biomes: ['Plains', 'Forest', 'Cherry Grove', 'Dark Forest', 'Plains', 'Taiga'],
    palettes: ['original', 'oak_cobble', 'cherry_quartz', 'darkoak_bricks', 'birch_sandstone', 'spruce_deepslate'],
    sizes: ['Large', 'Large', 'Large', 'Monumental', 'Medium', 'Large'],
    difficulties: ['Hard', 'Hard', 'Hard', 'Master', 'Medium', 'Master'],
    primaryMaterials: [
      'Oak & Emerald Turf',
      'Spruce & Cobblestone',
      'Cherry & Moss Turf',
      'Dark Oak & Stone',
      'Birch & Hay Turf',
      'Spruce & Deepslate',
    ],
    descriptions: [
      'Multi-chamber hillside hobbit burrow boasting three circular timber portals, a sculpted clover-leaf turf roof, stone retaining walls, and brick chimney.',
      'Riverside hobbit hall with three arched oak entries opening onto a timber garden deck, babbling brook footbridge, and flower-bordered turf mound.',
      'Cherry-framed hillside burrow crowned by a full blooming sakura tree rooted into the mossy dome, glowing porch lanterns, and round shoji windows.',
      'Sprawling two-tier terraced hillside hobbit manor featuring lower triple portals, an upper attic circular door, spiral interior stair, and stone patio.',
      'Warm birch-and-sandstone meadow burrow topped with golden terraced wheat rows, sunlit amber round windows, and an arched harvest cellar.',
      'Snow-dusted highland taiga burrow carved into a mossy slate knoll with heavy spruce portal rings, pine-crowned hillcrest, and tall hearth stack.',
    ],
    recommendedEnvs: ['plains_meadow', 'oak_forest_clearing', 'cherry_blossom_hill', 'dark_forest_glade', 'farmland_valley', 'taiga_ridge'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['hobbit_green', 'hobbit_brook', 'hobbit_sakura', 'hobbit_twintier', 'hobbit_wheat', 'hobbit_frost'][v],
      spanX: [10, 11, 10, 12, 9, 11][v],
      depthZ: [7, 8, 7, 9, 6, 8][v],
      twoTier: v === 3,
      hasBrook: v === 1,
      roofCrop: v === 4,
      mirror: v % 2 === 1 ? -1 : 1,
    }),
  },

  // 4. Mushroom Canopy Cottage (6)
  {
    archetype: 'mushroom_canopy_cottage',
    styleLabel: 'Mushroom Manor',
    category: 'cottages',
    names: [
      'Crimson-Cap Giant Toadstool Manor',
      'Porcini Woodland Twin-Cap Cottage',
      'Feywood Glowing Shroomlight Spire',
      'Sakura Fairy-Ring Toadstool Villa',
      'Amethyst Mycelium Enchanted Manor',
      'Amber-Gill Harvest Toadstool House',
    ],
    biomes: ['Dark Forest', 'Forest', 'Swamp', 'Cherry Grove', 'Lush Caves', 'Taiga'],
    palettes: ['original', 'oak_cobble', 'crimson_blackstone', 'cherry_quartz', 'crimson_blackstone', 'spruce_deepslate'],
    sizes: ['Large', 'Large', 'Monumental', 'Large', 'Large', 'Medium'],
    difficulties: ['Hard', 'Hard', 'Master', 'Hard', 'Master', 'Medium'],
    primaryMaterials: [
      'Red Mushroom & Stem',
      'Brown Mushroom & Oak',
      'Red Cap & Shroomlight',
      'Cherry & Red Cap',
      'Crimson & Amethyst',
      'Brown Cap & Spruce',
    ],
    descriptions: [
      'Organic giant sculpted red toadstool manor with buttressed hollow stem, vaulted cap bedroom, wrapping spiral timber stair, and fairy bridge to a satellite cap.',
      'Broad layered brown porcini cottage wrapped in a circular oak balcony deck, overhanging moss gills, loft dormer windows, and mossy stone porch.',
      'Monumental triple-tiered fairy mushroom spire illuminated by dangling shroomlight spores on chains, spiral wrap staircase, and elevated potion bridge.',
      'Whimsical blossom-rimmed red mushroom villa encircled by a glowing fairy ring, lily-pad reflecting pool, cherry balcony railings, and cozy loft.',
      'Bioluminescent subterranean mushroom manor featuring crimson caps lined with glowing amethyst crystal gills, cyan soul lanterns, and arcane study.',
      'Cozy mossy boulder-rooted brown toadstool house tailored for woodland survival with warm spruce dormer loft, barrel porch, and herb garden.',
    ],
    recommendedEnvs: ['dark_forest_glade', 'oak_forest_clearing', 'swamp_bayou', 'cherry_blossom_hill', 'lush_cavern', 'taiga_ridge'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['shroom_red', 'shroom_brown', 'shroom_spire', 'shroom_sakura', 'shroom_amethyst', 'shroom_harvest'][v],
      capR: [7, 8, 7, 6, 7, 6][v],
      stemH: [7, 6, 9, 7, 8, 6][v],
      tripleTier: v === 2,
      mirror: v % 2 === 1 ? -1 : 1,
      capBlock: v === 1 || v === 5 ? 'mushroom_brown' : v === 4 ? 'crimson_planks' : 'mushroom_red',
      spotBlock: v === 4 ? 'amethyst_block' : v === 1 || v === 5 ? 'diorite' : 'white_concrete',
    }),
  },

  // 5. Lakeside Stilt Boathouse (6)
  {
    archetype: 'lakeside_stilt_boathouse',
    styleLabel: 'Stilt Boathouse',
    category: 'starter',
    names: [
      'Pinehaven Pier & Slipway Boathouse',
      'Willowbay Dual-Slip Fishing Lodge',
      'Harborlight Copper-Roof Boathouse',
      'Sakura Lakefront Tea Boathouse',
      'Birchwater Compact Angler Boathouse',
      'Fjordcrest Timber Wharf & Hoist House',
    ],
    biomes: ['Taiga', 'Swamp', 'Ocean', 'Cherry Grove', 'Plains', 'Snowy'],
    palettes: ['spruce_deepslate', 'darkoak_bricks', 'bamboo_copper', 'cherry_quartz', 'birch_sandstone', 'spruce_deepslate'],
    sizes: ['Large', 'Large', 'Large', 'Large', 'Medium', 'Monumental'],
    difficulties: ['Hard', 'Master', 'Hard', 'Hard', 'Medium', 'Master'],
    primaryMaterials: [
      'Spruce & Stone Bricks',
      'Dark Oak & Mossy Cobble',
      'Oak & Oxidized Copper',
      'Cherry & Deepslate',
      'Birch & Cobblestone',
      'Spruce & Deepslate',
    ],
    descriptions: [
      'Over-water timber boathouse on deep stone piers featuring an arched covered boat slipway, projecting chain hoist crane, dock lantern arch, and bunk loft.',
      'Expansive swamp fishing lodge spanning a twin-bay boat slipway with mossy stone pilings, cantilevered net-drying bridge, and lantern-lit pier arch.',
      'Coastal patina-copper gabled boathouse raised over ocean swells with a glowing sea-lantern cupola, cargo hoist boom, and barrel warehouse deck.',
      'Graceful cherry-wood lakefront boathouse combining upturned pagoda eaves, a blossom-framed boat arch, lily-pad mooring slip, and lakeside tatami loft.',
      'Practical survival starter boathouse perched on neat cobblestone stilts with covered skiff bay, fishing pier arch, crafting hearth, and loft bed.',
      'Monumental 2.5-story Nordic waterfront wharf boathouse boasting a heavy timber cantilevered crane tower, dual piers, snow-dusted eaves, and tavern loft.',
    ],
    recommendedEnvs: ['mountain_lake', 'swamp_bayou', 'coastal_bay', 'cherry_blossom_hill', 'plains_meadow', 'frozen_glacier'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['boat_pine', 'boat_willow', 'boat_copper', 'boat_sakura', 'boat_birch', 'boat_fjord'][v],
      hw: [6, 7, 6, 6, 5, 7][v],
      hd: [6, 7, 6, 6, 5, 7][v],
      dualSlip: v === 1 || v === 5,
      pagoda: v === 3,
      cupola: v === 2 || v === 5,
      mirror: v % 2 === 1 ? -1 : 1,
    }),
  },

  // 6. Elven Treetop Spire (6)
  {
    archetype: 'elven_treetop_spire',
    styleLabel: 'Elven Spire',
    category: 'cottages',
    names: [
      'Silverleaf Curved Elven Spire',
      'Goldenbough Rivendell Pavilion',
      'Starlight Amethyst Elven Sanctum',
      'Emerald Canopy Lattice Gazebo',
      'Frostveil Birch Elven Bell-Spire',
      'Sunpetal Meadow Elven Sanctuary',
    ],
    biomes: ['Forest', 'Cherry Grove', 'Dark Forest', 'Jungle', 'Snowy', 'Plains'],
    palettes: ['birch_sandstone', 'bamboo_copper', 'crimson_blackstone', 'bamboo_copper', 'spruce_deepslate', 'cherry_quartz'],
    sizes: ['Large', 'Large', 'Monumental', 'Large', 'Large', 'Medium'],
    difficulties: ['Master', 'Master', 'Master', 'Hard', 'Hard', 'Hard'],
    primaryMaterials: [
      'Birch & Quartz',
      'Oak & Oxidized Copper',
      'Spruce & Amethyst',
      'Bamboo & Prismarine',
      'Birch & Deepslate',
      'Sandstone & Quartz',
    ],
    descriptions: [
      'Graceful curving elven pavilion lifted on sweeping organic timber arches with upturned quartz petal roofs, wrap lattice balcony, and cyan crystal lanterns.',
      'Rivendell-inspired treetop sanctuary fusing oxidized copper flared petal eaves, gold trim ribs, overhanging cherry boughs, and a sunlit circular study.',
      'Soaring 3-tier arcane elven treetop spire crowned by an amethyst crystal finial, soul-lantern lattice balconies, sweeping dark buttresses, and library core.',
      'Lush jungle treetop gazebo pairing bamboo lattice balconies and prismarine upturned eaves with flowering azalea canopies and hanging sea-lantern vines.',
      'Slender winter elven bell-spire clad in crisp birch pillars and concave deepslate petal roofs glowing with hanging sea-lantern chimes.',
      'Airy golden-sandstone and quartz garden elven pavilion poised over a scalloped stone plinth with sweeping petal arches and crystal lantern chandelier.',
    ],
    recommendedEnvs: ['oak_forest_clearing', 'cherry_blossom_hill', 'dark_forest_glade', 'jungle_canopy', 'frozen_glacier', 'wildflower_valley'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['elven_silver', 'elven_gold', 'elven_star', 'elven_emerald', 'elven_frost', 'elven_sun'][v],
      radius: [6, 6, 7, 6, 5, 5][v],
      baseY: [6, 6, 8, 7, 6, 5][v],
      tiers: v === 2 ? 3 : 2,
      mirror: v % 2 === 1 ? -1 : 1,
    }),
  },

  // 7. Timber Bakery Shopfront (6)
  {
    archetype: 'timber_bakery_shopfront',
    styleLabel: 'Artisan Bakery',
    category: 'cottages',
    names: [
      'Hearthcrust Tudor Corner Bakery',
      'Honeywheat Cobble Village Bakery',
      'Frosthearth Alpine Pretzel Bakery',
      'Blossom Patisserie & Tea Bakery',
      'Copperkettle Grand Guild Bakery',
      'Bricklane Artisan Hearth & Millshop',
    ],
    biomes: ['Plains', 'Plains', 'Snowy', 'Cherry Grove', 'Forest', 'Taiga'],
    palettes: ['darkoak_bricks', 'oak_cobble', 'spruce_deepslate', 'cherry_quartz', 'bamboo_copper', 'darkoak_bricks'],
    sizes: ['Large', 'Medium', 'Large', 'Large', 'Monumental', 'Large'],
    difficulties: ['Hard', 'Medium', 'Hard', 'Hard', 'Master', 'Hard'],
    primaryMaterials: [
      'Bricks & Dark Oak',
      'Oak & Sandstone',
      'Spruce & Deepslate',
      'Cherry & Calcite',
      'Mud Bricks & Copper',
      'Terracotta & Dark Oak',
    ],
    descriptions: [
      '2.5-story half-timbered Tudor artisan bakery featuring a massive brick oven chimney, red-and-cream striped shop awning, jettied living floor, and café patio.',
      'Cozy cobbled village bakery with golden striped awning, warm bread-oven hearth, grain barrels, hay-loft hoist gable, and sunlit dining terrace.',
      'Alpine snow-gabled pretzel bakery sporting heavy spruce jetty corbels, cobalt-and-cream awning, double stone oven stack, and glowing window counters.',
      'Charming cherry-wood patisserie pairing a rose-and-white awning with upper balcony tea tables, floral window boxes, and brick bakehouse kitchen.',
      'Monumental corner guild bakery uniting a half-timbered shopfront, circular copper-domed flour turret, dual smoking ovens, and cobblestone seating plaza.',
      'Tall 3-story medieval town bakery with crow-stepped brick gable, overhanging attic hoist beam, terracotta shop canopy, and cozy baker apartment.',
    ],
    recommendedEnvs: ['village_square', 'plains_meadow', 'alpine_peaks', 'cherry_blossom_hill', 'village_square', 'taiga_ridge'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['bakery_tudor', 'bakery_honey', 'bakery_alpine', 'bakery_blossom', 'bakery_guild', 'bakery_bricklane'][v],
      hw: [6, 5, 6, 6, 7, 5][v],
      hd: [5, 5, 6, 5, 6, 6][v],
      hasTurret: v === 4,
      steppedGable: v === 5,
      mirror: v % 2 === 1 ? -1 : 1,
      awningA: ['red_terracotta', 'gold_block', 'cyan_terracotta', 'cherry_planks', 'copper_warm', 'terracotta'][v],
      awningB: 'white_concrete',
    }),
  },

  // 8. Cliffside Lantern Hermitage (6)
  {
    archetype: 'cliffside_lantern_hermitage',
    styleLabel: 'Cliff Hermitage',
    category: 'cottages',
    names: [
      'Mistfall Braced Cliff Hermitage',
      'Cloudstep Sakura Cliff Sanctuary',
      'Ironcrag Alpine Monk Hermitage',
      'Redrock Canyon Timber Hermitage',
      'Mossledge Lush Cave Hermitage',
      'Lanternveil Pine Gorge Retreat',
    ],
    biomes: ['Mountains', 'Cherry Grove', 'Snowy', 'Badlands', 'Lush Caves', 'Taiga'],
    palettes: ['spruce_deepslate', 'cherry_quartz', 'spruce_deepslate', 'birch_sandstone', 'oak_cobble', 'darkoak_bricks'],
    sizes: ['Large', 'Large', 'Monumental', 'Large', 'Large', 'Medium'],
    difficulties: ['Master', 'Master', 'Master', 'Hard', 'Hard', 'Hard'],
    primaryMaterials: [
      'Spruce & Tuff Bricks',
      'Cherry & Stone',
      'Dark Oak & Deepslate',
      'Acacia & Red Sandstone',
      'Oak & Mossy Cobble',
      'Spruce & Cobblestone',
    ],
    descriptions: [
      'Vertical cliff-clinging timber hermitage braced by deep diagonal stone-and-spruce struts, cantilevered lantern decks, and a plunging waterfall cistern.',
      'Mirrored cherry-wood cliff sanctuary featuring flared pagoda eaves tucked into a rock face, hanging lantern chains, cliff-top sakura tree, and basin.',
      'Monumental snow-dusted cliffside monk hermitage rising three cantilevered stories above a sheer deepslate crag with an icy cascade and bell roof.',
      'Sun-baked mesa canyon hermitage anchored to red sandstone ledges by bold timber struts, terracotta sun-decks, and a shaded cliff oasis cistern.',
      'Overgrown mossy cliff hermitage framed by flowering azalea canopies, twin plunge waterfalls, hanging root lanterns, and cozy stone-walled study.',
      'Compact survival-friendly pine gorge retreat clinging to a rocky escarpment with steep timber gable, braced ladder gallery, and lantern overlook.',
    ],
    recommendedEnvs: ['alpine_peaks', 'cherry_blossom_hill', 'frozen_glacier', 'red_mesa', 'lush_cavern', 'taiga_ridge'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['cliff_mist', 'cliff_sakura', 'cliff_iron', 'cliff_redrock', 'cliff_moss', 'cliff_pine'][v],
      tiers: v === 2 ? 3 : 2,
      hw: [5, 5, 6, 5, 5, 4][v],
      pagoda: v === 1,
      mirror: v % 2 === 1 ? -1 : 1,
      cliffMat: ['stone', 'andesite', 'deepslate_bricks', 'red_sandstone', 'mossy_cobblestone', 'cobblestone'][v],
    }),
  },

  // 9. Storybook Windmill Cottage (6)
  {
    archetype: 'storybook_windmill_cottage',
    styleLabel: 'Windmill Cottage',
    category: 'cottages',
    names: [
      'Meadowbreeze Storybook Windmill Cottage',
      'Goldenwheat Thatch Windmill Homestead',
      'Highland Slate Windmill & Millrace',
      'Blossom-Ridge Sakura Windmill Cottage',
      'Redbrick Dutch Miller Cottage',
      'Sunmill Terracotta Breeze Cottage',
    ],
    biomes: ['Plains', 'Plains', 'Taiga', 'Cherry Grove', 'Forest', 'Savanna'],
    palettes: ['original', 'oak_cobble', 'spruce_deepslate', 'cherry_quartz', 'darkoak_bricks', 'birch_sandstone'],
    sizes: ['Monumental', 'Large', 'Monumental', 'Large', 'Large', 'Large'],
    difficulties: ['Master', 'Hard', 'Master', 'Hard', 'Master', 'Hard'],
    primaryMaterials: [
      'Oak & White Concrete',
      'Hay Bale & Sandstone',
      'Spruce & Deepslate',
      'Cherry & Calcite',
      'Bricks & Dark Oak',
      'Acacia & Sandstone',
    ],
    descriptions: [
      'Fairy-tale half-timbered cottage fused with a tapered windmill tower, four angled cloth-and-lattice blades, stone water-wheel trough, and grain loft.',
      'Golden hay-thatched miller homestead pairing a warm sandstone windmill cylinder with diagonal sail blades, wooden millrace, and fenced wheat beds.',
      'Dramatic Nordic deepslate-and-spruce windmill manor boasting a tall copper-capped rotor tower, deep stone waterwheel canal, and steep gabled home.',
      'Pastel cherry-wood storybook windmill cottage featuring cream lattice sails, blossom-draped millstream trough, and vaulted miller living quarters.',
      'Brick-towered Dutch miller cottage combining a steep gambrel roof wing, sweeping diagonal cloth sails, cobbled flour yard, and glowing lantern eaves.',
      'Mediterranean terracotta-roofed breeze cottage joined to a sunlit sandstone windmill tower, irrigation water trough, and shaded timber porch.',
    ],
    recommendedEnvs: ['farmland_valley', 'plains_meadow', 'taiga_ridge', 'cherry_blossom_hill', 'oak_forest_clearing', 'savanna_plateau'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['mill_meadow', 'mill_wheat', 'mill_highland', 'mill_sakura', 'mill_dutch', 'mill_sun'][v],
      towerH: [15, 14, 17, 15, 16, 14][v],
      sailLen: [7, 6, 8, 7, 7, 6][v],
      gambrel: v === 4,
      hayRoof: v === 1,
      mirror: v % 2 === 1 ? -1 : 1,
    }),
  },

  // 10. Moss Ruin Overgrown Manor (6)
  {
    archetype: 'moss_ruin_overgrown_manor',
    styleLabel: 'Overgrown Manor',
    category: 'cottages',
    names: [
      'Briarstone Reclaimed Ruin Manor',
      'Verdigris Abbey Skylight Manor',
      'Rootbound Jungle Temple Cottage',
      'Frostcrag Ruined Keep Homestead',
      'Sunruin Sandstone Cloister Home',
      'Blossom-Ruin Sanctuary Manor',
    ],
    biomes: ['Forest', 'Swamp', 'Jungle', 'Taiga', 'Savanna', 'Cherry Grove'],
    palettes: ['oak_cobble', 'bamboo_copper', 'bamboo_copper', 'spruce_deepslate', 'birch_sandstone', 'cherry_quartz'],
    sizes: ['Large', 'Monumental', 'Large', 'Large', 'Large', 'Large'],
    difficulties: ['Hard', 'Master', 'Hard', 'Master', 'Hard', 'Hard'],
    primaryMaterials: [
      'Mossy Cobble & Oak',
      'Stone Bricks & Copper',
      'Tuff Bricks & Bamboo',
      'Deepslate & Spruce',
      'Sandstone & Acacia',
      'Stone Bricks & Cherry',
    ],
    descriptions: [
      'Reclaimed mossy stone-brick ruin rebuilt into a warm multi-gable botanical manor with pitched glass ridge skylights, cascading vines, and arched gate.',
      'Monumental abbey ruin converted into a verdigris copper-roofed residence with towering broken stone arches, vaulted glass skylights, and mossy cloister.',
      'Ancient tuff-brick jungle ruin woven with fresh bamboo living chambers, dramatic glass roof panels, flowering azalea drapery, and jungle courtyard pond.',
      'Half-collapsed highland deepslate watch-ruin restored into a glowing spruce skylight manor with jagged crenellation remnants and roaring stone hearth.',
      'Weathered desert sandstone cloister ruin reclaimed with warm acacia carpentry, amber glass roof skylights, and a shaded oasis flower courtyard.',
      'Mossy medieval garden ruin softened with pink cherry timber infills, sunlit glass gable skylights, overhanging sakura branches, and cozy library loft.',
    ],
    recommendedEnvs: ['oak_forest_clearing', 'swamp_bayou', 'jungle_canopy', 'taiga_ridge', 'savanna_plateau', 'cherry_blossom_hill'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['ruin_briar', 'ruin_abbey', 'ruin_jungle', 'ruin_frost', 'ruin_sun', 'ruin_blossom'][v],
      hw: [6, 7, 6, 6, 6, 6][v],
      hd: [5, 6, 5, 6, 5, 5][v],
      hasArchGate: v === 0 || v === 1 || v === 4,
      mirror: v % 2 === 1 ? -1 : 1,
      glassMat: v === 4 ? 'amber_glass' : v === 1 ? 'cyan_glass' : 'glass_block',
    }),
  },

  // 11. Nordic Turf Longhouse Cottage (6)
  {
    archetype: 'nordic_turf_longhouse_cottage',
    styleLabel: 'Nordic Longhouse',
    category: 'cottages',
    names: [
      'Fjordheim Turf-Roof Viking Longhouse',
      'Frostfang Snow-Turf Jarl Hall',
      'Skaldwood Hearth & Mead Longhouse',
      'Ironfjord Deepslate-Plinth Longhouse',
      'Birchvale Highland Turf Cottage',
      'Runestone Twin-Gable Nordic Lodge',
    ],
    biomes: ['Taiga', 'Snowy', 'Forest', 'Mountains', 'Plains', 'Taiga'],
    palettes: ['spruce_deepslate', 'spruce_deepslate', 'oak_cobble', 'darkoak_bricks', 'birch_sandstone', 'spruce_deepslate'],
    sizes: ['Large', 'Monumental', 'Large', 'Large', 'Medium', 'Monumental'],
    difficulties: ['Hard', 'Master', 'Hard', 'Master', 'Medium', 'Master'],
    primaryMaterials: [
      'Spruce & Grass Turf',
      'Dark Oak & Snow Turf',
      'Oak & Moss Turf',
      'Deepslate & Spruce',
      'Birch & Grass Turf',
      'Spruce & Tuff Turf',
    ],
    descriptions: [
      'Steep Viking grass-and-moss turf longhouse anchored by carved timber dragon-prow gables, heavy stone plinth, central hearth smoke louver, and feast hall.',
      'Grand snow-dusted jarl longhouse with sweeping double-length turf slopes, twin carved gable prows, glowing hearth clerestory, and banner-lined hall.',
      'Woodland Norse timber longhouse featuring angled exterior log buttresses, lush wildflower turf roof, sheltered firewood porch, and long mead table.',
      'Fortified mountain longhouse raised on a battered cobbled-deepslate plinth with steep emerald turf eaves, iron-barred windows, and forged hearth.',
      'Compact survival highland turf cottage pairing warm birch walls with a low-sweeping wildflower grass roof, carved gable horns, and cozy hearth loft.',
      'Cross-gabled Nordic turf lodge uniting four carved dragon-prow gables around a central vaulted hearth spire, runestone garden, and lantern path.',
    ],
    recommendedEnvs: ['taiga_ridge', 'frozen_glacier', 'oak_forest_clearing', 'alpine_peaks', 'plains_meadow', 'taiga_ridge'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['nordic_fjord', 'nordic_frost', 'nordic_skald', 'nordic_iron', 'nordic_birch', 'nordic_rune'][v],
      hw: [8, 10, 8, 9, 6, 8][v],
      hd: [5, 5, 5, 5, 4, 5][v],
      crossWing: v === 5,
      snowTop: v === 1,
      mirror: v % 2 === 1 ? -1 : 1,
    }),
  },

  // 12. Cherry Teahouse Cottage (6)
  {
    archetype: 'cherry_teahouse_cottage',
    styleLabel: 'Cherry Teahouse',
    category: 'cottages',
    names: [
      'Hanami Moon-Bridge Cherry Teahouse',
      'Kyoto Mist Twin-Tier Tea Pavilion',
      'Bamboo-Brook Zen Teahouse Cottage',
      'Moonlit Indigo Slate Tea Sanctuary',
      'Springpetal Compact Garden Teahouse',
      'Snowblossom Winter Onsen Teahouse',
    ],
    biomes: ['Cherry Grove', 'Cherry Grove', 'Jungle', 'Forest', 'Cherry Grove', 'Snowy'],
    palettes: ['cherry_quartz', 'cherry_quartz', 'bamboo_copper', 'spruce_deepslate', 'cherry_quartz', 'cherry_quartz'],
    sizes: ['Large', 'Monumental', 'Large', 'Large', 'Medium', 'Large'],
    difficulties: ['Hard', 'Master', 'Hard', 'Master', 'Medium', 'Master'],
    primaryMaterials: [
      'Cherry & Deepslate',
      'White Plaster & Crimson',
      'Bamboo & Copper',
      'Dark Oak & Slate',
      'Cherry & Birch',
      'Cherry & Snow Quartz',
    ],
    descriptions: [
      'Curved-eave sakura teahouse poised over a sunken lily-pad koi pond with stone stepping paths, arched crimson lacquer moon-bridge, and tatami room.',
      'Monumental two-tier Kyoto tea pavilion encircled by a reflecting koi basin, flared crimson-trimmed pagoda eaves, twin stepping stones, and zen lanterns.',
      'Serene bamboo-and-copper teahouse cottage hovering above an emerald pond with arched bamboo moon-bridge, shoji screens, and overhanging azalea boughs.',
      'Evening dark-oak and indigo-slate tea sanctuary illuminated by cyan soul lanterns mirroring across a wide sunken koi basin and curved lacquer bridge.',
      'Intimate survival-ready sakura garden teahouse pairing flared cherry eaves with a cozy sunken koi pool, stepping stones, and bonsai blossom tree.',
      'Snow-rimmed winter onsen teahouse overlooking a steaming campfire-lit hot-spring koi pond crossed by a vivid crimson arched moon-bridge.',
    ],
    recommendedEnvs: ['cherry_blossom_hill', 'cherry_blossom_hill', 'jungle_canopy', 'oak_forest_clearing', 'cherry_blossom_hill', 'frozen_glacier'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['tea_hanami', 'tea_kyoto', 'tea_bamboo', 'tea_moonlit', 'tea_spring', 'tea_onsen'][v],
      hw: [6, 7, 6, 6, 5, 6][v],
      hd: [5, 5, 5, 5, 4, 5][v],
      twoTier: v === 1,
      steamingPond: v === 5,
      mirror: v % 2 === 1 ? -1 : 1,
    }),
  },

  // 13. Twin Gable River Cottage (6 — Contiguous)
  {
    archetype: 'twin_gable_river_cottage',
    styleLabel: 'River Twin-Cottage',
    category: 'contiguous',
    names: [
      'Brookspan Covered-Bridge Twin Cottage',
      'Millbrook Alpine Twin River Chalets',
      'Sakura Creek Pagoda-Bridge Twin Homes',
      'Cobbleford Tudor Brick Twin Cottages',
      'Copperbrook Artisan Twin River Cottages',
      'Willowmere Moss-Stone Twin Sanctuaries',
    ],
    biomes: ['Plains', 'Taiga', 'Cherry Grove', 'Forest', 'Plains', 'Swamp'],
    palettes: ['original', 'spruce_deepslate', 'cherry_quartz', 'darkoak_bricks', 'bamboo_copper', 'darkoak_bricks'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Hard', 'Master', 'Master', 'Hard', 'Hard', 'Master'],
    primaryMaterials: [
      'Oak & Stone Bricks',
      'Spruce & Deepslate',
      'Cherry & Calcite',
      'Bricks & Dark Oak',
      'Mud Bricks & Copper',
      'Mossy Cobble & Dark Oak',
    ],
    descriptions: [
      'Contiguous twin-gable cottages framing a winding lily-pad brook, seamlessly joined at floor two by an arched stone covered footbridge and lantern dock.',
      'Steep snow-trimmed alpine twin chalets perched on rocky opposite banks, united overhead by a warm enclosed spruce bridge gallery with mountain views.',
      'Pastel sakura twin river cottages connected across a flowing blossom creek by a flared pagoda-roofed covered footbridge and stone lanterns.',
      'Half-timbered brick-and-plaster Tudor twin cottages linked by a sturdy stone-arch covered gallery bridge with crow-stepped gable parapet and hearth.',
      'Patina copper-roofed artisan cottage and workshop twin spanning a clear brook via a windowed bridge breezeway and cobbled river quays.',
      'Overgrown storybook mossy-stone twin sanctuaries bridged across a misty willow stream by a lantern-draped covered viaduct and twin wooden piers.',
    ],
    recommendedEnvs: ['plains_meadow', 'mountain_lake', 'cherry_blossom_hill', 'oak_forest_clearing', 'village_square', 'swamp_bayou'],
    paramGen: (v) => ({
      variant: v,
      styleKey: ['river_brook', 'river_alpine', 'river_sakura', 'river_tudor', 'river_copper', 'river_willow'][v],
      riverHalfW: [3, 4, 3, 3, 3, 4][v],
      houseW: [6, 7, 6, 6, 5, 6][v],
      bridgeRoof: v === 2 ? 'pagoda' : 'gabled',
      steppedEnd: v === 3,
      mirror: v % 2 === 1 ? -1 : 1,
    }),
  },
];

export function buildPack1Blueprints(startIndex = 409): BlueprintMeta[] {
  const list: BlueprintMeta[] = [];
  let idx = startIndex;

  for (const spec of PACK1_SPECS) {
    const slugBase = spec.archetype.replace(/_/g, '-');
    // Strict 1-of-1 invariant: emit only flagship variant 0 per unique archetype
    for (let i = 0; i < 1; i++) {
      const name = spec.names[i];
      const biome = spec.biomes[i];
      const difficulty = spec.difficulties[i];
      const size = spec.sizes[i];
      const defaultPaletteId = spec.palettes[i];
      const primaryMaterial = spec.primaryMaterials[i];
      const description = spec.descriptions[i];
      const envHint = spec.recommendedEnvs[i];
      const params = { ...spec.paramGen(i), recommendedEnv: envHint };

      list.push({
        id: `tut1-${slugBase}-${String(i + 1).padStart(2, '0')}`,
        index: idx,
        name,
        category: spec.category,
        archetype: spec.archetype,
        style: spec.styleLabel,
        biome,
        difficulty,
        size,
        primaryMaterial,
        defaultPaletteId,
        description,
        tags: [
          spec.styleLabel,
          biome,
          primaryMaterial,
          size,
          difficulty,
          spec.category === 'contiguous' ? 'Contiguous Compound' : 'Tutorial Masterpiece',
        ],
        seed: idx * 131071 + 4091,
        params,
        toolTip:
          difficulty === 'Master'
            ? 'Netherite/Diamond Efficiency V, Silk Touch & Scaffolding'
            : difficulty === 'Hard'
            ? 'Diamond Pickaxe & Axe w/ Efficiency III, Silk Touch for glass'
            : 'Iron/Diamond Tools & Scaffolding recommended',
        placementTip:
          spec.category === 'contiguous'
            ? `Contiguous twin-bank build: align along a shallow ${biome} brook or carve a 6-block creek channel before starting Phase 1 (recommended scene: ${envHint}).`
            : `Best framed against ${biome} terrain (recommended scene: ${envHint}); clear a 3-block margin for overhangs, gardens, and lantern posts.`,
      });
      idx++;
    }
  }

  return list;
}
