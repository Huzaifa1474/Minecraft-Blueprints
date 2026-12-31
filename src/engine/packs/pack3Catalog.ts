import { BlueprintMeta, BiomeType, BuildSize, CategoryId, Difficulty } from '../types';

interface Pack3ArchetypeSpec {
  archetype: string;
  styleLabel: string;
  category: CategoryId;
  names: [string, string, string, string, string, string];
  biomes: [BiomeType, BiomeType, BiomeType, BiomeType, BiomeType, BiomeType];
  palettes: [string, string, string, string, string, string];
  sizes: [BuildSize, BuildSize, BuildSize, BuildSize, BuildSize, BuildSize];
  difficulties: [Difficulty, Difficulty, Difficulty, Difficulty, Difficulty, Difficulty];
  primaryMaterials: [string, string, string, string, string, string];
  recommendedEnvs: [string, string, string, string, string, string];
  descriptions: [string, string, string, string, string, string];
}

const PACK3_SPECS: Pack3ArchetypeSpec[] = [
  // 1. GOTHIC CATHEDRAL NAVE (6)
  {
    archetype: 'gothic_cathedral_nave',
    styleLabel: 'Gothic Cathedral',
    category: 'medieval',
    names: [
      'Notre-Dame Twin-Spire Gothic Cathedral',
      'Cologne Dark-Basalt Flying-Buttress Minster',
      'Chartres Sandstone & Verdigris Rose Cathedral',
      'Crimson-Obsidian Shadow Gothic Basilica',
      'Frostspire Snow-Deepslate Alpine Cathedral',
      'Solaris White-Quartz Grand Abbey Nave',
    ],
    biomes: ['Plains', 'Mountains', 'Savanna', 'Dark Forest', 'Snowy', 'Plains'],
    palettes: ['original', 'spruce_deepslate', 'birch_sandstone', 'crimson_blackstone', 'spruce_deepslate', 'cherry_quartz'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Master', 'Master', 'Hard', 'Master'],
    primaryMaterials: [
      'Stone Bricks & Deepslate',
      'Basalt & Deepslate Tiles',
      'Sandstone & Oxidized Copper',
      'Blackstone & Crimson Slate',
      'Deepslate & Snow Stone',
      'Quartz & Amber Stained Glass',
    ],
    recommendedEnvs: ['royal_gardens', 'highland_crags', 'plains_meadow', 'dark_oak_glade', 'snowy_matterhorn', 'wildflower_valley'],
    descriptions: [
      'Monumental French Gothic cathedral featuring twin soaring bell spires, a glowing circular stained-glass rose window, arched flying buttresses, vaulted nave roof, and semicircular apse.',
      'Towering dark-stone Rhineland minster with four bays of flying buttresses, pinnacle needle spires, crossing fleche tower, and cyan lancet stained glass.',
      'Sun-warmed sandstone cathedral crowned with oxidized copper roofs, ornate amber rose-window tracery, flanked bell towers, and a grand colonnaded nave.',
      'Brooding dark-fantasy Gothic basilica uniting blackstone buttresses, crimson vaulted roofs, glowing amber rose glazing, and twin needle-sharp belfry spires.',
      'Snow-dusted highland stone cathedral anchored by sturdy deepslate flying buttresses, twin lantern bell towers, and warm candlelit stained-glass choir.',
      'Luminous smooth-quartz grand basilica boasting tall clerestory nave windows, circular sunlit rose facade, flying stone arches, and an ornate altar apse.',
    ],
  },

  // 2. CLOCKTOWER PLAZA ROW (6)
  {
    archetype: 'clocktower_plaza_row',
    styleLabel: 'Clocktower Plaza',
    category: 'contiguous',
    names: [
      'Prague Old-Town Copper Clocktower Plaza Row',
      'Bern Sandstone Archway Clocktower Market',
      'Tudor Half-Timber Guild Clocktower Square',
      'Bruges Crow-Stepped Brick Clocktower Row',
      'Alpine Snow-Eave Timber Clocktower Street',
      'Venetian Campanile Terracotta Plaza Row',
    ],
    biomes: ['Plains', 'Plains', 'Forest', 'Plains', 'Snowy', 'Ocean'],
    palettes: ['original', 'birch_sandstone', 'darkoak_bricks', 'darkoak_bricks', 'spruce_deepslate', 'birch_sandstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Hard', 'Master', 'Hard', 'Master'],
    primaryMaterials: [
      'Brick & Oxidized Copper',
      'Sandstone & Deepslate',
      'Dark Oak & Calcite',
      'Red Brick & Terracotta',
      'Spruce & Deepslate Tiles',
      'Terracotta & Quartz',
    ],
    recommendedEnvs: ['village_lane', 'plains_meadow', 'oak_woodland', 'canal_waterways', 'snowy_matterhorn', 'ocean_cliffs'],
    descriptions: [
      'Contiguous 5-part European market streetscape anchored by a soaring central stone clocktower with four illuminated dials, arched street tunnel, copper spire, and market stalls.',
      'Sunlit sandstone medieval plaza row pierced by a wide vaulted carriage tunnel beneath an ornate domed clocktower, flanked by wall-to-wall merchant houses.',
      'Wall-to-wall Tudor guild street featuring overhanging timber-framed bays, shuttered flower boxes, central bell-clock spire, and working redstone clockwork inside.',
      'Flemish crow-stepped brick townhouse row linked seamlessly across a tall stone belfry gatehouse with arched pedestrian passage and lantern-lit plaza stalls.',
      'Snow-trimmed alpine town square uniting steep spruce-and-slate gable houses with a sturdy central stone clocktower, arched tunnel, and smoking chimneys.',
      'Warm Mediterranean brick and terracotta piazza row rising around a slender Venetian-style campanile clocktower with copper cupola and arched arcade.',
    ],
  },

  // 3. COASTAL LIGHTHOUSE KEEPER (6)
  {
    archetype: 'coastal_lighthouse_keeper',
    styleLabel: 'Coastal Lighthouse',
    category: 'contiguous',
    names: [
      'Cape Cod Spiral-Striped Lighthouse & Keeper Cove',
      'Maine Granite Headland Lighthouse & Pier',
      'Nordic Black-and-White Fjord Beacon Complex',
      'Breton Sandstone Lighthouse & Covered Bridge',
      'Stormcrag Basalt Soul-Beacon Headland',
      'Cherry-Coast Quartz Lighthouse & Tea Cottage',
    ],
    biomes: ['Ocean', 'Ocean', 'Taiga', 'Ocean', 'Mountains', 'Cherry Grove'],
    palettes: ['original', 'oak_cobble', 'spruce_deepslate', 'birch_sandstone', 'crimson_blackstone', 'cherry_quartz'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental', 'Large'],
    difficulties: ['Hard', 'Hard', 'Master', 'Hard', 'Master', 'Hard'],
    primaryMaterials: [
      'Red Terracotta & White Concrete',
      'Stone Bricks & Copper',
      'Deepslate & White Concrete',
      'Sandstone & Brick',
      'Basalt & Soul Lanterns',
      'Quartz & Cherry Planks',
    ],
    recommendedEnvs: ['ocean_cliffs', 'ocean_cliffs', 'frozen_glacier', 'coral_lagoon', 'highland_crags', 'lakeside_shore'],
    descriptions: [
      'Iconic spiral-striped red-and-white coastal lighthouse rising from a rocky sea headland, linked by a covered timber bridge to a cozy keeper cottage and wooden mooring pier.',
      'Weathered stone-brick Atlantic beacon with copper lantern dome, stone-arch cove bridge, shingled keeper lodge, and timber dock lined with cargo barrels.',
      'High-contrast Nordic black-and-white banded lighthouse overlooking icy fjord waters, connected via an enclosed timber gallery walkway to an alpine keeper cabin.',
      'Sunlit limestone headland lighthouse featuring warm terracotta roofs, an arched stone bridge across the cove, keeper house, and pier crane bollards.',
      'Dramatic dark-basalt storm lighthouse glowing with a cyan soul-lantern beacon, joined over jagged sea rocks by a fortified bridge to a stone watch cottage.',
      'Pastel cherry-and-quartz seaside lighthouse complex pairing a glazed blossom lantern dome with a covered walkway to a shoreline keeper pavilion and skiff dock.',
    ],
  },

  // 4. MEDIEVAL HARBOR WHARF ROW (6)
  {
    archetype: 'medieval_harbor_wharf_row',
    styleLabel: 'Harbor Wharf',
    category: 'contiguous',
    names: [
      'Hanseatic Waterfront Warehouse, Crane & Tavern',
      'Bergen Nordic Red-Timber Wharf & Hoist Row',
      'Stormwind Stone-Quay Cargo Harbor Row',
      'Venetian Sandstone Customs Wharf & Crane',
      'Pirate Cove Weathered Timber Dockside Row',
      'Frostfjord Snowy Jetty Warehouse & Inn',
    ],
    biomes: ['Ocean', 'Taiga', 'Plains', 'Ocean', 'Swamp', 'Snowy'],
    palettes: ['darkoak_bricks', 'original', 'oak_cobble', 'birch_sandstone', 'spruce_deepslate', 'spruce_deepslate'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Hard', 'Hard', 'Master', 'Hard', 'Hard', 'Master'],
    primaryMaterials: [
      'Bricks & Dark Oak',
      'Red Terracotta & Spruce',
      'Stone Bricks & Oak',
      'Sandstone & Copper',
      'Spruce & Tuff Bricks',
      'Deepslate & Snow Spruce',
    ],
    recommendedEnvs: ['canal_waterways', 'lakeside_shore', 'river_bend', 'coral_lagoon', 'swamp_bayou', 'frozen_glacier'],
    descriptions: [
      'Contiguous 3-building medieval waterfront complex uniting a tall brick warehouse, projecting timber cargo crane hoist tower, and lantern-lit harbor tavern on wooden jetty pilings.',
      'Colorful Nordic fjord wharf packing steep-gabled spruce warehouses, an overhanging swinging crane boom, and a cozy waterfront tavern shoulder-to-shoulder along the pier.',
      'Fortified medieval stone-and-timber port quay featuring a gambrel storage hall, chain-rigged cargo crane suspending freight crates, and a 2-story sailors inn.',
      'Mediterranean sandstone customs house, vaulted dockside warehouse, and copper-roofed harbor crane overlooking turquoise canal waters and mooring bollards.',
      'Rugged smugglers wharf on heavy dark-oak pilings combining a crooked warehouse loft, heavy hoist jib, and bustling waterfront tavern with dockside skiff.',
      'Snow-draped northern trading wharf built over icy harbor currents with steep slate roofs, steaming tavern chimney, and crane unloading winter cargo.',
    ],
  },

  // 5. GALLEON WARSHIP DOCKED (6)
  {
    archetype: 'galleon_warship_docked',
    styleLabel: 'Galleon Ship',
    category: 'decor',
    names: [
      'Black-Flag Crimson Pirate War Galleon',
      'Royal Armada Gold-Trimmed Flagship Galleon',
      'East-Indies Grand Merchant Carrack',
      'Emerald-Copper Explorer Frigate Galleon',
      'Phantom Cursed Soul-Lantern Ghost Galleon',
      'Crimson-Lotus Eastern Treasure Junk-Galleon',
    ],
    biomes: ['Ocean', 'Ocean', 'Ocean', 'Ocean', 'Swamp', 'Cherry Grove'],
    palettes: ['darkoak_bricks', 'original', 'birch_sandstone', 'bamboo_copper', 'crimson_blackstone', 'cherry_quartz'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Hard', 'Hard', 'Master', 'Master'],
    primaryMaterials: [
      'Dark Oak & Red Sailcloth',
      'Spruce, Gold & Cream Sails',
      'Oak & White Sailcloth',
      'Spruce & Oxidized Copper',
      'Blackstone & Soul Lanterns',
      'Mangrove, Bamboo & Crimson',
    ],
    recommendedEnvs: ['ocean_cliffs', 'coral_lagoon', 'lakeside_shore', 'ocean_cliffs', 'swamp_bayou', 'sakura_grove'],
    descriptions: [
      'Full 3D curved-hull pirate warship moored to a stone pier with three billowing striped sails, broadside gunports, crow nest lookout, bowsprit, and ornate lantern stern castle.',
      'Three-masted royal navy flagship showcasing curved dark-spruce planking, gilded stern gallery windows, towering cream sails, cannon deck, and captain quarters.',
      'Wide-bellied merchant galleon docked beside a cargo pier with billowing white sails, deck hatches, cargo barrels below decks, and detailed wooden mast rigging.',
      'Sleek copper-trimmed expedition frigate combining curved birch-and-spruce hull lines, teal-accented sails, rear observatory cabin, and hanging deck lanterns.',
      'Eerie spectral warship framed in blackstone and dark timber with tattered cyan-lit rigging, glowing soul-lantern stern cabin, and looming dark-trimmed sails.',
      'Ornate eastern treasure ship with high curved stern, ribbed crimson-and-gold batten sails, red-lacquer railings, and lantern-draped mooring jetty.',
    ],
  },

  // 6. ARCANE ACADEMY BRIDGE TOWERS (6)
  {
    archetype: 'arcane_academy_bridge_towers',
    styleLabel: 'Arcane Academy',
    category: 'contiguous',
    names: [
      'Astral Amethyst Triad Wizard Academy',
      'Verdigris Copper Alchemist Bridge Spires',
      'Frost-Quartz Celestial Observatory College',
      'Obsidian Warlock Twin-Bridge Citadel',
      'Sakura Blossom Enchanter Sky-Bridge Spires',
      'Sun-Mage Sandstone Arcane Bridge Academy',
    ],
    biomes: ['Dark Forest', 'Mountains', 'Snowy', 'Nether', 'Cherry Grove', 'Desert'],
    palettes: ['spruce_deepslate', 'bamboo_copper', 'cherry_quartz', 'crimson_blackstone', 'cherry_quartz', 'birch_sandstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Master', 'Master', 'Hard', 'Hard'],
    primaryMaterials: [
      'Deepslate & Amethyst',
      'Stone Bricks & Copper',
      'Quartz & Cyan Glass',
      'Blackstone & Obsidian',
      'Cherry, Calcite & Amethyst',
      'Sandstone & Gold',
    ],
    recommendedEnvs: ['amethyst_hollow', 'sky_islands', 'frozen_glacier', 'nether_wastes', 'sakura_grove', 'desert_oasis'],
    descriptions: [
      'Three interlocking wizard academy spires of staggered heights linked by elevated parabolic stone sky-arches, conical slate roofs, floating crystal beacons, and an enchanting hall.',
      'Alchemical college uniting three copper-crowned stone towers across double-tiered vaulted skybridges with glowing potion laboratories and hanging soul lanterns.',
      'Luminous winter astronomy academy joining three slender quartz-and-deepslate observatory towers with glazed sky-walkways and suspended cyan crystal rings.',
      'Dramatic blackstone-and-crimson arcane fortress suspending high gothic stone bridges between three needle-spired dark magic towers.',
      'Enchanting spring wizard college pairing three cherry-roofed plaster towers with lantern-lit sky-arches over a blooming arcane fountain courtyard.',
      'Sunlit desert mage academy featuring sandstone octagonal spires, golden finials, shaded sky-arches, and amber-glazed library chambers.',
    ],
  },

  // 7. DWARVEN MOUNTAIN GATEHOUSE (6)
  {
    archetype: 'dwarven_mountain_gatehouse',
    styleLabel: 'Dwarven Gatehouse',
    category: 'medieval',
    names: [
      'Erebor Basalt & Gold Colossal Mountain Gate',
      'Khazad-Dum Deepslate Pillar-Statue Gatehouse',
      'Ironhills Granite & Forged-Iron Cliff Vault',
      'Magma-Core Blackstone Lava-Fall Forge Gate',
      'Frostpeak Snow-Capped Tuff Citadel Gate',
      'Red-Mesa Carved Canyon Dwarven Gatehouse',
    ],
    biomes: ['Mountains', 'Mountains', 'Mountains', 'Nether', 'Snowy', 'Badlands'],
    palettes: ['spruce_deepslate', 'spruce_deepslate', 'oak_cobble', 'crimson_blackstone', 'spruce_deepslate', 'birch_sandstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Hard', 'Master', 'Hard', 'Hard'],
    primaryMaterials: [
      'Basalt, Deepslate & Gold',
      'Deepslate Bricks & Copper',
      'Granite, Stone & Iron',
      'Blackstone, Lava & Gold',
      'Tuff Bricks & Snow',
      'Red Sandstone & Gold',
    ],
    recommendedEnvs: ['alpine_peaks', 'highland_crags', 'waterfall_gorge', 'volcanic_caldera', 'snowy_matterhorn', 'badlands_mesas'],
    descriptions: [
      'Monumental carved basalt-and-gold dwarven mountain facade featuring two colossal flanked guardian pillar-statues, stepped chevron archway, blazing braziers, and vaulted forge hall.',
      'Deeply recessed deepslate cliff gatehouse guarded by towering sculpted dwarven kings, geometric copper friezes, cascading flank waterfalls, and ceremonial bridge.',
      'Heavy fortified granite mountain entrance framed by iron-clad pilasters, portcullis teeth, twin forge braziers, and an interior pillared anvil chamber.',
      'Volcanic blackstone fortress portal illuminated by twin molten lava-falls pouring beside colossal obsidian guardian statues and gold-inlaid lintels.',
      'High-altitude snow-draped tuff-brick dwarven gate cut straight into an alpine cliff face with glowing soul-lantern braziers and stepped causeway.',
      'Sun-carved red sandstone canyon vault featuring stepped geometric reliefs, golden dwarven sentinel pillars, and a grand shaded hall within the mesa.',
    ],
  },

  // 8. JAPANESE PAGODA TEMPLE COMPLEX (6)
  {
    archetype: 'japanese_pagoda_temple_complex',
    styleLabel: 'Pagoda Complex',
    category: 'contiguous',
    names: [
      'Kyoto Five-Story Pagoda, Bell Pavilion & Torii',
      'Kinkaku-ji Golden Pagoda & Koi Corridor Complex',
      'Sakura Blossom Mountain Pagoda Shrine Precinct',
      'Bamboo & Patina Copper Zen Pagoda Sanctuary',
      'Snowy Cedar Five-Tier Pagoda & Tea Bridge',
      'Moonlight Blackstone & Crimson Pagoda Temple',
    ],
    biomes: ['Cherry Grove', 'Forest', 'Cherry Grove', 'Jungle', 'Snowy', 'Dark Forest'],
    palettes: ['original', 'birch_sandstone', 'cherry_quartz', 'bamboo_copper', 'spruce_deepslate', 'crimson_blackstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Master', 'Hard', 'Master', 'Master'],
    primaryMaterials: [
      'Crimson, White Plaster & Slate',
      'Gold, Oak & Deepslate',
      'Cherry, Quartz & Crimson',
      'Bamboo & Oxidized Copper',
      'Spruce, Snow & Deepslate',
      'Blackstone & Crimson Stem',
    ],
    recommendedEnvs: ['sakura_grove', 'autumn_woods', 'sakura_grove', 'emerald_terraces', 'snowy_matterhorn', 'dark_oak_glade'],
    descriptions: [
      'Contiguous traditional Japanese temple precinct uniting a soaring 5-story flared-eave pagoda, covered crimson corridor, hanging-bell pavilion, monumental torii stair, and koi pond.',
      'Gilded golden pagoda temple complex reflected across a lily-pad koi basin, connected by a roofed gallery walkway to an ornate bronze-bell belfry.',
      'Cherry-blossom pilgrimage complex climbing a stone staircase beneath a vermilion torii gate into a white-plaster 5-tier pagoda and covered garden cloister.',
      'Tranquil bamboo-and-verdigris copper pagoda compound pairing sweeping upturned copper eaves with a stepped water garden and meditation pavilion.',
      'Snow-blanketed cedar temple complex glowing with warm shoji windows, steep dark-slate pagoda tiers, crimson bridge corridor, and frosted garden pines.',
      'Dramatic nocturnal temple sanctuary crafted from dark blackstone and deep crimson pillars, lit by cyan soul lanterns beside a tranquil mirror pond.',
    ],
  },

  // 9. ROMAN AQUEDUCT BRIDGE TOWN (6)
  {
    archetype: 'roman_aqueduct_bridge_town',
    styleLabel: 'Aqueduct Town',
    category: 'contiguous',
    names: [
      'Pont du Gard Aqueduct & Bridge-House Hamlet',
      'Tuscan Brick Double-Tier Aqueduct Village',
      'Alpine Stone-Arch Aqueduct & Timber Crossing',
      'Imperial Marble Aqueduct & Cascade Fountain Town',
      'Mossy Valley Ancient Aqueduct Bridge Row',
      'Copper-Conduit Steampunk Aqueduct Bridge Town',
    ],
    biomes: ['Plains', 'Savanna', 'Mountains', 'Plains', 'Forest', 'Taiga'],
    palettes: ['birch_sandstone', 'darkoak_bricks', 'spruce_deepslate', 'cherry_quartz', 'oak_cobble', 'bamboo_copper'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Master', 'Hard', 'Master'],
    primaryMaterials: [
      'Sandstone & Terracotta',
      'Bricks & White Plaster',
      'Stone Bricks & Spruce',
      'Quartz & Red Terracotta',
      'Mossy Cobble & Oak',
      'Tuff Bricks & Copper',
    ],
    recommendedEnvs: ['river_bend', 'sunflower_hills', 'waterfall_gorge', 'royal_gardens', 'oak_woodland', 'highland_crags'],
    descriptions: [
      'Double-tiered arched Roman sandstone aqueduct carrying a flowing water channel high above a river, supporting contiguous inhabited bridge-houses and a cascading plaza fountain spout.',
      'Warm Italian brick viaduct spanning a sunlit valley with clustered terracotta-roofed shops perched directly atop the lower arch deck and pouring water cistern.',
      'Mountain-gorge stone-brick aqueduct crossing reinforced with heavy buttresses, housing three alpine timber bridge dwellings beneath the elevated water flume.',
      'Grand white-quartz imperial aqueduct featuring slender double-stacked colonnade arches, noble bridge townhouses, and a monumental splashing fountain basin.',
      'Weathered mossy-stone medieval aqueduct reclaimed by cozy half-timbered bridge cottages, overhanging flower planters, and lantern-lit river arches.',
      'Industrial tuff-and-copper tiered waterworks viaduct combining riveted copper water channels with contiguous workshop bridge-houses and glowing brass lamps.',
    ],
  },

  // 10. COLOSSEUM ARENA PAVILION (6)
  {
    archetype: 'colosseum_arena_pavilion',
    styleLabel: 'Colosseum Arena',
    category: 'decor',
    names: [
      'Flavian Grand Sandstone Colosseum Amphitheater',
      'Imperial Marble Three-Tier Gladiator Arena',
      'Naumachia Flooded Naval Battle Colosseum',
      'Obsidian & Basalt Shadow-Pit Grand Arena',
      'Overgrown Ancient Ruined Stone Amphitheater',
      'Red-Sandstone Desert Sun-Velarium Colosseum',
    ],
    biomes: ['Plains', 'Plains', 'Ocean', 'Nether', 'Forest', 'Desert'],
    palettes: ['birch_sandstone', 'cherry_quartz', 'birch_sandstone', 'crimson_blackstone', 'oak_cobble', 'birch_sandstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Master', 'Master', 'Hard', 'Master'],
    primaryMaterials: [
      'Sandstone & Quartz',
      'Quartz & Red Terracotta',
      'Sandstone & Water Basin',
      'Blackstone & Lava Braziers',
      'Mossy Stone Bricks',
      'Red Sandstone & Gold',
    ],
    recommendedEnvs: ['plains_meadow', 'royal_gardens', 'coral_lagoon', 'volcanic_caldera', 'oak_woodland', 'sahara_dunes'],
    descriptions: [
      'Multi-tier elliptical arched stone Roman amphitheater featuring stacked colonnade arcades, tiered cavea seating bowl, golden sandy arena floor, velarium awning masts, and imperial royal box.',
      'Three-story white-marble imperial colosseum crowned with crimson velarium canopies, engaged quartz columns, triumphal banners, and vaulted gladiator entry gates.',
      'Monumental elliptical Roman arena flooded with turquoise water for mock naval battles, encircled by three arched seating tiers and a gilded emperor viewing pavilion.',
      'Formidable dark-basalt and blackstone combat colosseum ringed with blazing lava braziers, spiked outer parapet, and subterranean fighter ready-rooms.',
      'Atmospheric ancient stone amphitheater featuring a dramatically stepped ruined outer rim, mossy archways, wild vines, and preserved royal seating gallery.',
      'Sun-baked red sandstone canyon colosseum shaded by gold-and-cream awning sails above a tiered sandstone bowl and ceremonial sandstone arena.',
    ],
  },

  // 11. STEAMPUNK AIRSHIP DOCK TOWER (6)
  {
    archetype: 'steampunk_airship_dock_tower',
    styleLabel: 'Steampunk Airship',
    category: 'decor',
    names: [
      'Brass-Copper Skyport Tower & Grand Dirigible',
      'Crimson-Iron Sky-Dreadnought Airship Dock',
      'Verdigris Explorer Zeppelin & Mooring Spire',
      'Royal Gold-Liner Airship & Clockwork Gantry',
      'Cloud-Quartz Passenger Airship Skyport',
      'Magma-Forge Blackstone Nether Dirigible Dock',
    ],
    biomes: ['Mountains', 'Badlands', 'Plains', 'Plains', 'Snowy', 'Nether'],
    palettes: ['bamboo_copper', 'darkoak_bricks', 'bamboo_copper', 'original', 'cherry_quartz', 'crimson_blackstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Master', 'Master', 'Hard', 'Master', 'Hard', 'Master'],
    primaryMaterials: [
      'Waxed Copper & Dark Oak',
      'Red Terracotta & Iron',
      'Oxidized Copper & Cream',
      'Gold, White Concrete & Spruce',
      'Quartz & Cyan Glass',
      'Blackstone, Crimson & Gold',
    ],
    recommendedEnvs: ['sky_islands', 'badlands_mesas', 'plains_meadow', 'royal_gardens', 'alpine_peaks', 'nether_wastes'],
    descriptions: [
      'Copper-and-dark-oak steampunk skyport tower with elevated boarding gantry moored to a massive 3D ellipsoidal dirigible balloon, suspended timber gondola, and side rotary propellers.',
      'Armored crimson-and-iron airship dreadnought tethered to a fortified brick-and-steel docking spire with smokestacks, mooring chains, and broadside engine pods.',
      'Patina verdigris-copper explorer zeppelin anchored beside a domed clockwork mooring tower, complete with tail stabilizer fins, cargo hold, and observation deck.',
      'Opulent royal sky-liner displaying cream-and-gold striped envelope ribbing, glazed luxury passenger gondola, and a grand cantilevered brass boarding bridge.',
      'Sleek white-quartz and cyan-glazed passenger dirigible moored at an alpine skyport beacon tower with glowing sea-lantern runway markers.',
      'Heavy industrial blackstone airship fueled by glowing magma furnaces, suspended by iron chains beside a towering crimson-trimmed Nether mooring mast.',
    ],
  },

  // 12. DESERT BAZAAR CARAVANSERAI (6)
  {
    archetype: 'desert_bazaar_caravanserai',
    styleLabel: 'Desert Bazaar',
    category: 'contiguous',
    names: [
      'Sahara Grand Walled Caravanserai & Oasis Souk',
      'Marrakech Red-Sandstone Archway Bazaar Square',
      'Persian Turquoise-Dome Windcatcher Caravanserai',
      'Mud-Brick Oasis Merchant Courtyard & Stalls',
      'Badlands Terracotta Canyon Caravan Fortress',
      'Sultan Ivory-Quartz Grand Palace Bazaar',
    ],
    biomes: ['Desert', 'Badlands', 'Desert', 'Desert', 'Badlands', 'Desert'],
    palettes: ['birch_sandstone', 'birch_sandstone', 'bamboo_copper', 'birch_sandstone', 'birch_sandstone', 'cherry_quartz'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental', 'Monumental'],
    difficulties: ['Hard', 'Hard', 'Master', 'Hard', 'Hard', 'Master'],
    primaryMaterials: [
      'Sandstone & Colorful Awnings',
      'Red Sandstone & Gold',
      'Sandstone & Prismarine Domes',
      'Mud Bricks & Terracotta',
      'Terracotta & Red Sandstone',
      'Quartz, Sandstone & Copper',
    ],
    recommendedEnvs: ['desert_oasis', 'badlands_mesas', 'sahara_dunes', 'desert_oasis', 'badlands_mesas', 'sahara_dunes'],
    descriptions: [
      'Contiguous walled sandstone desert caravanserai enclosing colorful cloth market stalls, two-story merchant arcades, a turquoise central oasis fountain, and four corner windcatcher towers.',
      'Warm red-sandstone Moroccan souk square anchored by a monumental horseshoe portal gate, gold-trimmed spice stalls, shaded colonnade galleries, and lantern alleys.',
      'Ornate Persian caravan square crowned with turquoise prismarine-and-copper domes, tall louvered badgir windcatchers, and a serene tiled fountain courtyard.',
      'Earthy mud-brick oasis trading compound uniting arched merchant lodges, pitched textile awnings, palm-shaded fountain basin, and caravan storage alcoves.',
      'Fortified canyon-clay caravanserai with stepped merlon battlements, vibrant market stalls, corner watch windcatchers, and central watering basin.',
      'Sun-bright ivory quartz and cut-sandstone sultanate bazaar boasting double-arched courtyard galleries, gilded fountain pavilion, and richly decorated merchant chambers.',
    ],
  },

  // 13. MONASTERY CLIFF CLOISTER (6)
  {
    archetype: 'monastery_cliff_cloister',
    styleLabel: 'Cliff Monastery',
    category: 'contiguous',
    names: [
      'Mont-Saint-Michel Fortified Cliff Abbey & Cloister',
      'Meteora Sandstone Pillar-Cliff Monastery',
      'Alpine Snowy Deepslate Highland Priory',
      'Mossy Celtic Crag Chapel & Herb Cloister',
      'Canyon-Mesa Red-Clay Terraced Monastery',
      'Crimson-Spruce Mountain Bell-Gable Abbey',
    ],
    biomes: ['Ocean', 'Mountains', 'Snowy', 'Forest', 'Badlands', 'Taiga'],
    palettes: ['original', 'birch_sandstone', 'spruce_deepslate', 'oak_cobble', 'birch_sandstone', 'darkoak_bricks'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Master', 'Hard', 'Hard', 'Master'],
    primaryMaterials: [
      'Stone Bricks & Deepslate',
      'Sandstone & Terracotta',
      'Deepslate & Snow Stone',
      'Mossy Cobble & Oak',
      'Red Sandstone & Mud Brick',
      'Stone Bricks & Dark Oak',
    ],
    recommendedEnvs: ['ocean_cliffs', 'highland_crags', 'snowy_matterhorn', 'emerald_terraces', 'badlands_mesas', 'alpine_peaks'],
    descriptions: [
      'Fortified mountainside abbey perched on a sculpted rocky crag, uniting a tall bell-gable stone chapel, covered 4-sided herb cloister quad, scriptorium wing, and stepped cliff approach.',
      'Dramatic Mediterranean sandstone monastery crowning a sheer rock pinnacle with terracotta roofs, arched cloister walkway, hanging bell gable, and switchback cliff stairs.',
      'Snow-draped alpine deepslate priory braced by heavy stone cliff buttresses, featuring a steep-roofed chapel spire, sheltered winter cloister, and warm dormitory wing.',
      'Overgrown mossy-cobble woodland abbey wrapping a blooming herb-and-fountain cloister courtyard beside a lancet-windowed stone chapel and library scriptorium.',
      'Sun-carved canyon cliff monastery blending mud-brick and red-sandstone battlements, shaded cloister arcades, terracotta bell pavilion, and terraced stone approach.',
      'Fortified highland timber-and-stone abbey anchored by a twin-bell gable chapel, covered spruce cloister gallery, and lantern-lit mountainside pilgrimage stair.',
    ],
  },
];

export function buildPack3Blueprints(startIndex = 565): BlueprintMeta[] {
  const list: BlueprintMeta[] = [];
  let idx = startIndex;

  for (const spec of PACK3_SPECS) {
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
      const recommendedEnv = spec.recommendedEnvs[i];

      list.push({
        id: `tut3-${slugBase}-${String(i + 1).padStart(2, '0')}`,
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
          spec.category === 'contiguous' ? 'Contiguous District' : 'Monumental Landmark',
        ],
        seed: idx * 131071 + 5653,
        params: {
          variant: i,
          recommendedEnv,
        },
        toolTip:
          difficulty === 'Master'
            ? 'Netherite/Diamond Efficiency V, Silk Touch, Feather Falling IV & ample Scaffolding'
            : 'Diamond Pickaxe & Axe w/ Efficiency III, Silk Touch for glazing & Scaffolding',
        placementTip:
          spec.category === 'contiguous'
            ? `Monumental contiguous landmark: clear a wide ${biome} footprint (recommended env: ${recommendedEnv}) and build strictly through Phases 1–6 to align arches, bridges & party walls.`
            : `Landmark showpiece best framed in ${biome} terrain (recommended env: ${recommendedEnv}); follow Phase 1 layout markers before raising vertical spires and curves.`,
      });
      idx++;
    }
  }

  return list;
}
