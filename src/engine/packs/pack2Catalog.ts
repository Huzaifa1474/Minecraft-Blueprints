import { BlueprintMeta, BiomeType, BuildSize, CategoryId, Difficulty } from '../types';

interface Pack2Spec {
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
  paramGen: (variant: number) => Record<string, number | string | boolean>;
}

const PACK2_SPECS: Pack2Spec[] = [
  // 1. FRENCH CHATEAU MANSARD (#487-#492)
  {
    archetype: 'french_chateau_mansard',
    styleLabel: 'French Château',
    category: 'medieval',
    names: [
      'Château de Chambord Mansard Estate',
      'Loire Limestone & Slate Twin-Turret Château',
      'Versailles Copper-Crest Mansard Palace',
      'Bordeaux Brick & Quartz Grand Château',
      'Fontainebleau Four-Turret Pavilion Château',
      'Noir Deepslate Twilight Mansard Château',
    ],
    biomes: ['Plains', 'Forest', 'Plains', 'Forest', 'Cherry Grove', 'Mountains'],
    palettes: ['original', 'birch_sandstone', 'bamboo_copper', 'darkoak_bricks', 'cherry_quartz', 'spruce_deepslate'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Hard', 'Master', 'Master'],
    primaryMaterials: [
      'Calcite & Deepslate',
      'Sandstone & Slate',
      'Quartz & Copper',
      'Brick & Quartz',
      'Calcite & Cherry',
      'Deepslate & Tuff',
    ],
    recommendedEnvs: [
      'royal_gardens',
      'wildflower_valley',
      'royal_gardens',
      'orchard_grove',
      'sakura_grove',
      'highland_crags',
    ],
    descriptions: [
      'Symmetrical Loire Valley French château featuring steep mansard slate roofs, dormer windows, twin cylindrical corner turrets, and a sweeping horseshoe double grand staircase.',
      'Warm sandstone château pairing a broad central pavilion with four corner candle-snuffer turrets, balustraded parterre terrace, and vaulted ballroom interior.',
      'Regal quartz-and-verdigris-copper château crowned by an octagonal roof lantern, projecting front pavilions, and a formal reflecting basin below twin stone stairs.',
      'Louis XIII brick-and-limestone manor château with stone quoins, tall mansard dormers, rear conservatory turrets, and grand chandelier salon.',
      'Blossom-framed four-turret château estate uniting sculpted limestone facades, twin flanking wings, gilded cresting, and manicured hedge parterres.',
      'Dramatic highland deepslate château with soaring double-tiered mansard spires, iron-barred balconies, arched carriage portico, and candlelit banquet hall.',
    ],
    paramGen: (v) => ({
      variant: v,
      bodyW: [18, 20, 18, 16, 22, 20][v],
      bodyD: [10, 11, 10, 10, 11, 12][v],
      turretMode: ['front', 'four', 'front_wide', 'rear', 'four', 'tall_front'][v],
      turretR: [3, 3, 3.5, 3, 3, 3.5][v],
      mansardH: [6, 7, 7, 6, 8, 8][v],
      cupola: v === 0 || v === 2 || v === 4 || v === 5,
      stairStyle: ['double_curve', 'grand_split', 'terrace_pool', 'double_curve', 'grand_split', 'bridge_entry'][v],
    }),
  },

  // 2. VICTORIAN GOTHIC MANOR (#493-#498)
  {
    archetype: 'victorian_gothic_manor',
    styleLabel: 'Victorian Gothic',
    category: 'medieval',
    names: [
      'Ravenwood Victorian Gothic Spire Manor',
      'Crimson Brick & Slate Queen Anne Mansion',
      'Misty Bayou Dark-Oak Gothic Estate',
      'Highgate Stone & Copper Clocktower Manor',
      'Silverpine Winter Gothic Gables Mansion',
      'Obsidian Lantern Midnight Gothic Manor',
    ],
    biomes: ['Dark Forest', 'Forest', 'Swamp', 'Mountains', 'Snowy', 'Dark Forest'],
    palettes: ['original', 'darkoak_bricks', 'spruce_deepslate', 'bamboo_copper', 'spruce_deepslate', 'crimson_blackstone'],
    sizes: ['Monumental', 'Large', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Hard', 'Master', 'Hard', 'Master'],
    primaryMaterials: [
      'Deepslate & Dark Oak',
      'Brick & Deepslate',
      'Dark Oak & Spruce',
      'Stone & Copper',
      'Deepslate & Calcite',
      'Blackstone & Crimson',
    ],
    recommendedEnvs: [
      'dark_oak_glade',
      'autumn_woods',
      'swamp_bayou',
      'highland_crags',
      'snowy_matterhorn',
      'dark_oak_glade',
    ],
    descriptions: [
      'Asymmetrical Victorian Gothic mansion anchored by a soaring octagonal needle-spire tower, cantilevered bay windows, wrap-around gingerbread porch, and iron roof cresting.',
      'Ornate brick-and-slate Queen Anne manor combining an offset corner witch-cap turret, double-height library bay, tall brick chimneys, and wrought-iron garden fence.',
      'Brooding bayou Gothic estate elevated on mossy stonework with deep wrap verandas, soul-lantern porch brackets, steep cross-gables, and mahogany conservatory.',
      'Monumental stone Victorian manor dominated by a four-faced Gothic clock spire, oxidized copper ridge trim, stained-glass rose window, and paneled parlor.',
      'Snow-dusted alpine Gothic residence featuring dramatic steep pitched roofs, twin projecting front bay windows, sheltered porte-cochère, and roaring hearth.',
      'Twilight blackstone-and-crimson Victorian castle-manor crowned with double needle spires, flying iron finials, candlelit organ hall, and secret attic study.',
    ],
    paramGen: (v) => ({
      variant: v,
      wingSide: v % 2 === 0 ? 1 : -1,
      mainW: [14, 13, 15, 14, 13, 16][v],
      mainD: [10, 10, 11, 11, 10, 11][v],
      towerH: [20, 17, 19, 23, 18, 24][v],
      towerR: [3, 3, 3.5, 3.5, 3, 3.5][v],
      bayCount: [2, 3, 2, 3, 2, 3][v],
      secondSpire: v === 3 || v === 5,
    }),
  },

  // 3. CLIFF CANTILEVER PALACE (#499-#504)
  {
    archetype: 'cliff_cantilever_palace',
    styleLabel: 'Cantilever Palace',
    category: 'modern',
    names: [
      'Obsidian Falls Cliff Cantilever Mega-Villa',
      'Glacier Quartz Overhang Infinity Palace',
      'Red Canyon Basalt & Sandstone Cliff Palace',
      'Emerald Cascade Triple-Deck Glass Palace',
      'Coastal Horizon Cantilever Skydeck Villa',
      'Noir Monolith Double-Waterfall Cliff Palace',
    ],
    biomes: ['Mountains', 'Snowy', 'Badlands', 'Jungle', 'Ocean', 'Mountains'],
    palettes: ['original', 'spruce_deepslate', 'birch_sandstone', 'bamboo_copper', 'original', 'crimson_blackstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Master', 'Master', 'Hard', 'Master', 'Hard', 'Master'],
    primaryMaterials: [
      'Basalt & Tinted Glass',
      'White Concrete & Basalt',
      'Sandstone & Basalt',
      'Quartz & Spruce',
      'White Concrete & Cyan',
      'Gray Concrete & Glass',
    ],
    recommendedEnvs: [
      'waterfall_gorge',
      'alpine_peaks',
      'badlands_mesas',
      'emerald_terraces',
      'ocean_cliffs',
      'volcanic_caldera',
    ],
    descriptions: [
      'Multi-tier glass and polished-basalt mega-villa dramatically cantilevered over a sculpted cliffside waterfall with a glass-edged infinity pool and panoramic skydeck.',
      'Crisp three-level white concrete cliff palace projecting over an alpine plunge pool with floating timber sun-louvers, heated sky lounge, and recessed hearth core.',
      'Desert canyon cantilevered palace slicing across red sandstone ledges with amber glazing, shaded infinity pool terrace, and dramatic diagonal structural struts.',
      'Triple-deck tropical cliff villa anchored into mossy jungle rock with dual cascading water walls, cantilevered glass skybridge, and open-air dining pavilion.',
      'Minimalist coastal cantilever estate poised above turquoise sea cliffs featuring wrap-around cyan glass, sunken firepit lounge, and cantilevered helipad skydeck.',
      'Ultra-modern charcoal monolith villa spanning twin plunging waterfalls with glowing sea-lantern infinity rim, private glass elevator shaft, and penthouse suite.',
    ],
    paramGen: (v) => ({
      variant: v,
      tiers: [3, 3, 3, 4, 3, 4][v],
      cantileverDir: v % 2 === 0 ? 1 : -1,
      poolSide: ['front', 'right', 'front', 'left', 'front', 'double'][v],
      cliffH: [12, 11, 13, 14, 10, 14][v],
      skydeck: true,
      doubleFall: v === 3 || v === 5,
    }),
  },

  // 4. SAMURAI TENSHUKAKU CASTLE (#505-#510)
  {
    archetype: 'samurai_tenshukaku_castle',
    styleLabel: 'Samurai Castle',
    category: 'medieval',
    names: [
      'Himeji White Heron Tenshukaku Castle',
      'Matsumoto Black Crow Samurai Keep',
      'Osaka Gold-Finial Imperial Tenshukaku',
      'Sakura Ridge Four-Tier Shogun Citadel',
      'Bamboo Jade Verdigris Samurai Castle',
      'Crimson Moon Fortress Tenshukaku Keep',
    ],
    biomes: ['Cherry Grove', 'Mountains', 'Plains', 'Cherry Grove', 'Forest', 'Snowy'],
    palettes: ['original', 'spruce_deepslate', 'original', 'cherry_quartz', 'bamboo_copper', 'crimson_blackstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Master', 'Master', 'Hard', 'Master'],
    primaryMaterials: [
      'White Concrete & Slate',
      'Blackstone & Deepslate',
      'Calcite & Gold Trim',
      'White Plaster & Cherry',
      'Calcite & Copper',
      'Crimson & Deepslate',
    ],
    recommendedEnvs: [
      'sakura_grove',
      'alpine_peaks',
      'royal_gardens',
      'sakura_grove',
      'emerald_terraces',
      'snowy_matterhorn',
    ],
    descriptions: [
      'Three-tier stone-battered Japanese castle keep rising from a flared ishigaki masonry plinth with sweeping upturned deepslate eaves, golden shachihoko finials, and kabukimon gate.',
      'Stark black-walled Matsumoto-inspired fortress keep featuring overhanging defensive drop-windows, dark cedar paneling, moat bridge, and armored samurai armory.',
      'Imperial Osaka-style tenshukaku uniting gleaming white plaster tiers, gold-accented gable pediments, stone ramparts, and ceremonial tatami throne chamber.',
      'Towering four-tier sakura cliffside keep framed by gnarled cherry blossoms, tiered courtyard wall, koi moat, and sweeping curved slate eaves.',
      'Patina-copper-roofed mountain samurai stronghold combining bamboo veranda screens, battered tuff stonework, watch gatehouse, and lantern-lit inner court.',
      'Winter feudal fortress contrasting deep crimson timber latticework against snow-dusted deepslate roofs, stone bastion walls, and blazing brazier courtyard.',
    ],
    paramGen: (v) => ({
      variant: v,
      tiers: [3, 3, 4, 4, 3, 4][v],
      baseW: [16, 15, 17, 16, 15, 17][v],
      ishigakiH: [5, 6, 6, 5, 5, 7][v],
      hasMoat: v === 1 || v === 3 || v === 5,
      gateSide: v % 2 === 0 ? 'south' : 'south_offset',
      goldTrim: v === 0 || v === 2 || v === 5,
    }),
  },

  // 5. DESERT OASIS PALACE (#511-#516)
  {
    archetype: 'desert_oasis_palace',
    styleLabel: 'Oasis Palace',
    category: 'medieval',
    names: [
      'Alhambra Turquoise Courtyard Oasis Palace',
      'Marrakech Terracotta & Minaret Riad Palace',
      'Golden Mirage Four-Minaret Sultan Palace',
      'Red Canyon Sandstone & Copper Oasis Citadel',
      'Ivory Moon Marble & Prismarine Desert Palace',
      'Saffron Archway Twin-Dome Riad Estate',
    ],
    biomes: ['Desert', 'Desert', 'Desert', 'Badlands', 'Desert', 'Savanna'],
    palettes: ['birch_sandstone', 'original', 'birch_sandstone', 'original', 'bamboo_copper', 'birch_sandstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Hard', 'Master', 'Hard'],
    primaryMaterials: [
      'Sandstone & Prismarine',
      'Terracotta & Sandstone',
      'Cut Sandstone & Gold',
      'Red Sandstone & Copper',
      'Quartz & Prismarine',
      'Sandstone & Mud Brick',
    ],
    recommendedEnvs: [
      'desert_oasis',
      'sahara_dunes',
      'desert_oasis',
      'badlands_mesas',
      'desert_oasis',
      'sahara_dunes',
    ],
    descriptions: [
      'Sandstone and terracotta Moroccan riad palace crowned by scalloped onion domes, carved corner minarets, horseshoe colonnades, and a sunken turquoise mosaic pool.',
      'Warm clay-and-sandstone desert palace wrapping a palm-shaded courtyard oasis with recessed mashrabiya lattices, stepped crenellations, and cushioned diwan lounge.',
      'Grand sultanate oasis palace featuring four slender gilded minarets, a towering ribbed central dome, arched entrance iwan, and glowing channel fountains.',
      'Sun-baked red sandstone and oxidized copper desert citadel uniting terraced rooftop pavilions, carved wind-catcher towers, and shaded reflection pool.',
      'Luminous pearl-quartz and prismarine desert sanctuary with twin turquoise domes, scalloped arches, lantern-hung loggias, and fragrant oasis garden.',
      'Asymmetrical twin-dome mud-brick and sandstone riad estate built around an L-shaped turquoise courtyard canal, tea pavilion, and stargazing roof terrace.',
    ],
    paramGen: (v) => ({
      variant: v,
      span: [22, 20, 24, 22, 20, 22][v],
      minaretCount: [2, 2, 4, 2, 4, 3][v],
      domeStyle: ['single_grand', 'triple', 'single_grand', 'stepped', 'triple', 'twin_offset'][v],
      poolShape: ['cross', 'rect', 'octagonal', 'rect', 'cross', 'l_canal'][v],
      minaretH: [19, 17, 21, 18, 20, 18][v],
    }),
  },

  // 6. ALPINE GRAND SKI LODGE (#517-#522)
  {
    archetype: 'alpine_grand_ski_lodge',
    styleLabel: 'Alpine Ski Lodge',
    category: 'modern',
    names: [
      'Zermatt Cathedral A-Frame Grand Ski Lodge',
      'Aspen Timber & Basalt Hot-Spring Mansion',
      'Chamonix Glacier Panoramic Glass Lodge',
      'Nordic Pine & Copper Mountain Resort Villa',
      'Banff Stone-Hearth Triple-Gable Ski Lodge',
      'Timberline Snowpeak Skybridge Ski Estate',
    ],
    biomes: ['Snowy', 'Mountains', 'Snowy', 'Taiga', 'Snowy', 'Mountains'],
    palettes: ['spruce_deepslate', 'original', 'spruce_deepslate', 'bamboo_copper', 'darkoak_bricks', 'spruce_deepslate'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Hard', 'Master', 'Master'],
    primaryMaterials: [
      'Spruce & Deepslate',
      'Dark Oak & Basalt',
      'Spruce & Tinted Glass',
      'Spruce & Copper',
      'Cobble & Dark Oak',
      'Spruce & Stone Bricks',
    ],
    recommendedEnvs: [
      'snowy_matterhorn',
      'alpine_peaks',
      'frozen_glacier',
      'taiga_pines',
      'snowy_matterhorn',
      'alpine_peaks',
    ],
    descriptions: [
      'Monumental 3-story timber-and-stone alpine mountain mansion marrying a soaring cathedral A-frame glass wing with a steaming outdoor hot spring and cantilevered ski deck.',
      'Luxury Aspen mountain estate anchored by a massive basalt river-rock hearth chimney, exposed spruce log trusses, cedar hot tub terrace, and lofted ski-gear lounge.',
      'Snow-draped panoramic chalet combining double-height triangular curtain-wall glass, deep cantilevered eaves, glowing campfire deck, and sunken alpine pool.',
      'Patina-copper-roofed taiga resort mansion featuring wrap-around timber ski balconies, glazed sun conservatory, twin stone piers, and warm hearth dining hall.',
      'Grand triple-gable alpine manor lodge with stone arch porte-cochère, soaring timber rafters, steamy stone hot-spring grotto, and paneled mountain library.',
      'Two-wing high-altitude ski estate linked by a glazed timber gallery overlooking a rocky hot-spring terrace and snow-lined pine entry drive.',
    ],
    paramGen: (v) => ({
      variant: v,
      aframeSide: v % 2 === 0 ? -1 : 1,
      lodgeW: [20, 22, 19, 20, 22, 24][v],
      aframeH: [16, 15, 18, 15, 17, 16][v],
      hotSpringPos: ['front_right', 'front_left', 'terrace_center', 'front_right', 'side_deck', 'courtyard'][v],
      snowRoof: v === 0 || v === 2 || v === 4,
    }),
  },

  // 7. NEOCLASSICAL MARBLE VILLA (#523-#528)
  {
    archetype: 'neoclassical_marble_villa',
    styleLabel: 'Neoclassical Villa',
    category: 'modern',
    names: [
      'Villa Rotonda Palladian Marble Estate',
      'Pantheon Colonnade & Reflecting Pool Villa',
      'Belvedere Copper-Dome Neoclassical Manor',
      'Olympus Fluted-Portico Grand Marble Villa',
      'Tivoli Garden Twin-Loggia Classical Villa',
      'Athenian Limestone & Gold Pediment Villa',
    ],
    biomes: ['Plains', 'Plains', 'Forest', 'Mountains', 'Cherry Grove', 'Savanna'],
    palettes: ['original', 'original', 'bamboo_copper', 'original', 'cherry_quartz', 'birch_sandstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Master', 'Master', 'Master', 'Hard', 'Hard', 'Master'],
    primaryMaterials: [
      'Quartz & Calcite',
      'Smooth Quartz & Glass',
      'Quartz & Copper',
      'Calcite & Quartz',
      'Quartz & Cherry Trim',
      'Sandstone & Gold',
    ],
    recommendedEnvs: [
      'royal_gardens',
      'royal_gardens',
      'wildflower_valley',
      'alpine_peaks',
      'sakura_grove',
      'sunflower_hills',
    ],
    descriptions: [
      'Palladian quartz-and-calcite colonnade villa with four-column fluted portico, sculpted triangular pediment, central coffered rotunda dome, and long reflecting pool.',
      'Monumental neoclassical residence modeled on classical temple proportions with hexastyle quartz pillars, oculus rotunda skylight, and symmetrical cypress pool promenade.',
      'Grand estate villa contrasting gleaming white marble colonnades against an oxidized verdigris-copper central dome, side loggia wings, and terraced fountain court.',
      'Elevated hilltop marble villa raised on a grand stone podium with sweeping entrance steps, classical frieze cornice, dual garden gazebos, and marble gallery.',
      'Blossom-lined classical manor pairing flanking arched side loggias with a stepped central rotunda, recessed tall windows, and sunlit interior sculpture hall.',
      'Sun-drenched Mediterranean limestone-and-gold classical villa featuring fluted sandstone pillars, gilded pediment acroteria, and turquoise reflecting canal.',
    ],
    paramGen: (v) => ({
      variant: v,
      columns: [6, 6, 4, 6, 4, 6][v],
      rotundaR: [5, 6, 5, 5.5, 4.5, 5.5][v],
      wingSpan: [20, 22, 22, 20, 24, 22][v],
      poolLen: [10, 12, 9, 10, 8, 11][v],
      podiumH: [3, 4, 3, 4, 2, 3][v],
      domeMat: ['quartz', 'glass_oculus', 'copper', 'deepslate', 'quartz', 'gold_trim'][v],
    }),
  },

  // 8. BRUTALIST ATRIUM MANSION (#529-#534)
  {
    archetype: 'brutalist_atrium_mansion',
    styleLabel: 'Brutalist Atrium',
    category: 'modern',
    names: [
      'Monolith Concrete & Cedar Skybridge Atrium',
      'Noir Basalt & Birch Courtyard Atrium Mansion',
      'Ivory & Charcoal Cantilevered Atrium Villa',
      'Forest Glass-Roof Brutalist Gallery Estate',
      'Sandstone & Slate Desert Brutalist Atrium',
      'Twin-Bridge Obsidian & Oak Atrium Mansion',
    ],
    biomes: ['Plains', 'Taiga', 'Mountains', 'Forest', 'Desert', 'Mountains'],
    palettes: ['original', 'spruce_deepslate', 'original', 'spruce_deepslate', 'birch_sandstone', 'crimson_blackstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Hard', 'Hard', 'Master'],
    primaryMaterials: [
      'Gray Concrete & Spruce',
      'Basalt & Birch',
      'White & Gray Concrete',
      'Light Gray & Dark Oak',
      'Sandstone & Deepslate',
      'Blackstone & Oak',
    ],
    recommendedEnvs: [
      'royal_gardens',
      'taiga_pines',
      'highland_crags',
      'oak_woodland',
      'sahara_dunes',
      'volcanic_caldera',
    ],
    descriptions: [
      'Two-color luxury concrete and warm timber courtyard mansion wrapping an indoor botanical garden crossed by a floating glass skybridge under a glazed roof atrium.',
      'Architectural basalt-and-birch brutalist villa featuring bold board-formed ledges, recessed vertical louver fins, sunken koi atrium, and cantilevered upper studio.',
      'High-contrast ivory and charcoal geometric mansion uniting dramatic double-height glazing, diagonal indoor skybridge, sculptural concrete fins, and lap pool.',
      'Gallery-grade woodland brutalist estate framing a central tree-filled skylight atrium with raw concrete slabs, warm dark-oak soffits, and minimalist sculpture court.',
      'Sun-carved desert brutalist residence pairing monolithic sandstone volumes with dark slate shadow overhangs, shaded water courtyard, and suspended bridge walk.',
      'Masterwork dark-stone brutalist mega-mansion pierced by twin intersecting interior skybridges above a glowing reflection court and three-story glazed atrium.',
    ],
    paramGen: (v) => ({
      variant: v,
      outerW: [22, 20, 24, 20, 22, 24][v],
      outerD: [18, 18, 18, 16, 18, 20][v],
      bridgeAxis: v % 2 === 0 ? 'x' : 'z',
      doubleBridge: v === 5,
      cantileverWing: v === 0 || v === 2 || v === 4,
      atriumTree: v !== 2,
    }),
  },

  // 9. TUDOR LORD ESTATE (#535-#540)
  {
    archetype: 'tudor_lord_estate',
    styleLabel: 'Tudor Estate',
    category: 'medieval',
    names: [
      'Haddon Hall Three-Wing Tudor Lord Estate',
      'Warwick Half-Timbered Jettied Grand Manor',
      'Crimson-Brick Elizabethan Chimney Estate',
      'Highland Spruce & Slate Tudor Courtyard Manor',
      'Blossom-Hedge Royal Tudor Three-Wing Hall',
      'Blackwood Gothic-Tudor Great Lord Estate',
    ],
    biomes: ['Plains', 'Forest', 'Plains', 'Taiga', 'Cherry Grove', 'Dark Forest'],
    palettes: ['darkoak_bricks', 'original', 'darkoak_bricks', 'spruce_deepslate', 'cherry_quartz', 'crimson_blackstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Hard', 'Master', 'Master'],
    primaryMaterials: [
      'Dark Oak & Calcite',
      'Oak & White Terracotta',
      'Brick & Dark Oak',
      'Spruce & Deepslate',
      'Dark Oak & Quartz',
      'Blackstone & Dark Oak',
    ],
    recommendedEnvs: [
      'royal_gardens',
      'oak_woodland',
      'village_lane',
      'taiga_pines',
      'orchard_grove',
      'dark_oak_glade',
    ],
    descriptions: [
      'Expansive three-wing Elizabethan half-timbered lord estate with bold jettied upper floors, carved stair corbels, clustered Tudor brick chimneys, and boxwood hedge garden.',
      'Classic E-plan medieval manor featuring criss-cross dark timber framing over cream plaster, projecting gatehouse porch, leaded bay windows, and vaulted oak great hall.',
      'Brick-lowered Elizabethan country house topped with ornate triple-flue clustered chimneys, diamond half-timber gables, formal knot garden, and paneled gallery.',
      'Northern timber-and-deepslate lord estate pairing steep cross-gabled slate roofs with heavy cobbled plinths, stone garden wall, and roaring banquet fireplace.',
      'Springtime royal Tudor palace-manor uniting crisp white plaster walls, overhanging cherry-trimmed bays, manicured flowering maze court, and library wing.',
      'Imposing dark-forest baronial estate blending heavy stone ground bastions with overhanging timber upper halls, quadruple chimneys, and wrought-iron courtyard gates.',
    ],
    paramGen: (v) => ({
      variant: v,
      centerW: [12, 14, 12, 12, 14, 14][v],
      wingD: [14, 13, 15, 14, 15, 16][v],
      chimneyClusters: [2, 2, 3, 2, 3, 4][v],
      gatehousePorch: v === 0 || v === 2 || v === 4 || v === 5,
      hedgeMaze: v !== 3,
    }),
  },

  // 10. COASTAL AMALFI CLIFF ESTATE (#541-#546)
  {
    archetype: 'coastal_amalfi_cliff_estate',
    styleLabel: 'Amalfi Cliff Estate',
    category: 'modern',
    names: [
      'Positano Tiered Terracotta Cliff Estate',
      'Ravello Belvedere Bell-Tower Sea Villa',
      'Santorini Azure Dome Cliffside Cascade',
      'Capri Limestone Loggia & Grotto Dock Villa',
      'Sorrento Lemon-Pergola Coastal Cliff Manor',
      'Portofino Sunset Terracotta Cliffside Estate',
    ],
    biomes: ['Ocean', 'Ocean', 'Ocean', 'Ocean', 'Savanna', 'Ocean'],
    palettes: ['birch_sandstone', 'original', 'bamboo_copper', 'birch_sandstone', 'original', 'original'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Large', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Master', 'Hard', 'Master'],
    primaryMaterials: [
      'Sandstone & Terracotta',
      'White Terracotta & Brick',
      'White Concrete & Copper',
      'Calcite & Sandstone',
      'Sandstone & Birch',
      'Terracotta & Brick',
    ],
    recommendedEnvs: [
      'ocean_cliffs',
      'coral_lagoon',
      'ocean_cliffs',
      'coral_lagoon',
      'ocean_cliffs',
      'coral_lagoon',
    ],
    descriptions: [
      'Tiered sun-drenched limestone and terracotta cliffside villa cascading down rocky coastal bluffs with arched loggias, slender campanile bell tower, and sea grotto dock.',
      'Ravello-inspired cliff estate uniting three stepped Mediterranean terraces, vaulted sandstone viewing arcades, terracotta hip roofs, and cliffside plunge pool.',
      'Dazzling whitewashed Cycladic cliff cascade crowned by oxidized cyan-copper domes, cobalt glass portals, winding white stone staircases, and cove boat landing.',
      'Limestone cliffside palazzo carved directly over a lantern-lit turquoise sea grotto with wooden mooring pier, arched sea-view loggia, and rooftop pergola.',
      'Warm hillside Mediterranean villa draped in leafy flowering pergolas, sandstone arches, tall belfry spire, stepped garden terraces, and azure infinity plunge.',
      'Rich pastel-terracotta Riviera cliff estate stacking cantilevered sunlit villas down to a private harbor quay with arched boathouse and lantern promenade.',
    ],
    paramGen: (v) => ({
      variant: v,
      towerSide: v % 2 === 0 ? 1 : -1,
      tiers: [3, 3, 3, 4, 3, 4][v],
      towerH: [20, 22, 18, 21, 19, 23][v],
      hasDome: v === 2 || v === 5,
      grottoDock: true,
      pergola: v !== 2,
    }),
  },

  // 11. NORDIC FJORD FORTRESS HALL (#547-#552)
  {
    archetype: 'nordic_fjord_fortress_hall',
    styleLabel: 'Nordic Fortress',
    category: 'medieval',
    names: [
      'Valhalla Dragon-Ridge Jarl Fortress Hall',
      'Sognefjord Elevated Stone & Spruce Great Hall',
      'Frostfang Stave-Tiered Nordic Citadel Hall',
      'Ironfjord Twin-Tower Jarl Stronghold Hall',
      'Stormhelm Timber-Ramp Fjord Fortress Hall',
      'Runestone Obsidian & Spruce Warlord Hall',
    ],
    biomes: ['Snowy', 'Taiga', 'Snowy', 'Mountains', 'Mountains', 'Snowy'],
    palettes: ['spruce_deepslate', 'spruce_deepslate', 'darkoak_bricks', 'spruce_deepslate', 'oak_cobble', 'crimson_blackstone'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Hard', 'Master', 'Master', 'Hard', 'Master'],
    primaryMaterials: [
      'Deepslate & Spruce',
      'Stone Bricks & Spruce',
      'Dark Oak & Deepslate',
      'Cobbled Deepslate',
      'Stone & Oak',
      'Blackstone & Spruce',
    ],
    recommendedEnvs: [
      'snowy_matterhorn',
      'ocean_cliffs',
      'frozen_glacier',
      'alpine_peaks',
      'highland_crags',
      'volcanic_caldera',
    ],
    descriptions: [
      'Elevated stone-and-spruce Jarl great hall perched on a fortified rock bastion with tiered dragon-head ridge roofs, flanking watchtower, and sweeping timber entry ramp.',
      'Monumental Nordic fjord hall uniting heavy dry-stone defensive walls, steep curved stave-church roof tiers, carved shield rails, and blazing central mead-hall hearth.',
      'Snow-crowned Norse citadel featuring triple-stacked dragon-prow gables, carved log buttresses, beacon watchtower, and high-seat jarl throne chamber.',
      'Fortified fjord stronghold pairing a massive vaulted Viking longhall with twin stone corner watchtowers, elevated bridge ramp, and armor trophy gallery.',
      'Crag-top highland fortress hall anchored by a sweeping switchback timber bridge ramp, crenellated stone apron, smoking roof louvres, and feasting tables.',
      'Dark basalt-and-spruce warlord fortress glowing with soul-fire braziers along the elevated ramp, topped by gilded dragon finials and fortified spire.',
    ],
    paramGen: (v) => ({
      variant: v,
      hallW: [18, 20, 18, 20, 18, 22][v],
      bastionH: [5, 6, 5, 6, 7, 6][v],
      towerMode: ['right', 'left', 'rear_center', 'twin', 'right', 'twin'][v],
      roofTiers: [2, 2, 3, 2, 2, 3][v],
      rampStyle: ['straight', 'angled', 'straight', 'grand_wide', 'angled', 'grand_wide'][v],
    }),
  },

  // 12. BAROQUE TWIN-WING PALACE (#553-#558) — CATEGORY: CONTIGUOUS
  {
    archetype: 'baroque_twin_wing_palace',
    styleLabel: 'Baroque Palace',
    category: 'contiguous',
    names: [
      'Schönbrunn U-Plan Baroque Twin-Wing Palace',
      'Grand Versailles Curved-Colonnade Palace',
      'Sanssouci Copper-Dome Contiguous Palace',
      'Belvedere Twin-Pavilion Fountain Palace',
      'Hermitage Azure & Gold Baroque Estate',
      'Palais Royal Crimson & Quartz Winged Palace',
    ],
    biomes: ['Plains', 'Plains', 'Forest', 'Cherry Grove', 'Snowy', 'Plains'],
    palettes: ['birch_sandstone', 'original', 'bamboo_copper', 'cherry_quartz', 'bamboo_copper', 'darkoak_bricks'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Master', 'Master', 'Master', 'Master'],
    primaryMaterials: [
      'Sandstone & Gold',
      'Quartz & Deepslate',
      'Calcite & Copper',
      'Quartz & Cherry',
      'Prismarine & Gold',
      'Brick & Quartz',
    ],
    recommendedEnvs: [
      'royal_gardens',
      'royal_gardens',
      'wildflower_valley',
      'sakura_grove',
      'frozen_glacier',
      'royal_gardens',
    ],
    descriptions: [
      'Grand U-shaped baroque estate uniting a central domed royal pavilion with two contiguous curved colonnade gallery wings wrapping a tiered courtyard fountain.',
      'Symmetrical sandstone-and-quartz imperial palace linking flanking reception mansions to a domed central hall via continuous arched cloister wings and parterre gardens.',
      'Verdigris-copper-domed baroque pleasure palace with stepped curved arcades, gilded roof balustrades, twin end pavilions, and grand central plaza basin.',
      'Blossom-accented baroque twin-wing palace pairing a vaulted central throne rotunda with symmetrical gallery wings, marble stairs, and reflecting fountain court.',
      'St. Petersburg-inspired turquoise-and-gold baroque palace compound uniting three monumental connected halls under ribbed domes around a lantern-ringed court.',
      'Warm brick-and-limestone Palais Royal contiguous estate enclosing a regal courtyard fountain with mansard-capped end wings and colonnaded walkways.',
    ],
    paramGen: (v) => ({
      variant: v,
      courtW: [14, 16, 14, 16, 16, 14][v],
      wingDepth: [14, 16, 15, 14, 16, 15][v],
      centerDomeH: [7, 8, 8, 7, 9, 7][v],
      wingRoofs: ['mansard', 'balustrade', 'copper_hip', 'mansard', 'domed_ends', 'mansard'][v],
      fountainR: [3, 4, 3, 4, 4, 3][v],
    }),
  },

  // 13. FLOATING CLOUD CITADEL MANSION (#559-#564)
  {
    archetype: 'floating_cloud_citadel_mansion',
    styleLabel: 'Cloud Citadel',
    category: 'medieval',
    names: [
      'Aetherium Floating Cloud Citadel Mansion',
      'Celestial Quartz Sky-Island Observatory Estate',
      'Sakura Sky-Arch Floating Waterfall Citadel',
      'Verdigris Copper Aether Bridge Sky-Manor',
      'Amethyst Starlight Floating Spire Citadel',
      'Nimbus Twin-Island Skybridge Cloud Palace',
    ],
    biomes: ['Mountains', 'Plains', 'Cherry Grove', 'Mountains', 'Lush Caves', 'Snowy'],
    palettes: ['original', 'original', 'cherry_quartz', 'bamboo_copper', 'crimson_blackstone', 'original'],
    sizes: ['Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental', 'Monumental'],
    difficulties: ['Master', 'Master', 'Master', 'Master', 'Master', 'Master'],
    primaryMaterials: [
      'Quartz & Stone',
      'Quartz & Cyan Glass',
      'Cherry & Calcite',
      'Copper & Sandstone',
      'Amethyst & Deepslate',
      'White Concrete & Gold',
    ],
    recommendedEnvs: [
      'sky_islands',
      'sky_islands',
      'sky_islands',
      'sky_islands',
      'sky_islands',
      'sky_islands',
    ],
    descriptions: [
      'Sculpted rocky sky-island luxury estate suspended in midair with a waterfall pouring straight off the cliff edge, an arched stone sky-bridge, and glass observatory dome.',
      'Gleaming white-quartz celestial mansion floating on tapered stone spires, linked by a delicate flying bridge to an outer star-chart observatory islet.',
      'Blossom-draped floating sky citadel pairing a curved-eave manor house with pink cherry trees, twin cliff-edge waterfalls, and a lantern-strung stone arch.',
      'Steampunk-noble weathered-copper cloud mansion perched atop craggy floating bedrock with brass telescope dome, hanging chains, and plunging aerial cascade.',
      'Mystical amethyst-and-deepslate floating spire estate illuminated by glowing crystals and soul lanterns, bridging two jagged sky-rocks above the clouds.',
      'Monumental twin-island white-and-gold cloud palace uniting a grand domed residence and outer garden islet across a soaring parabolic sky-arch.',
    ],
    paramGen: (v) => ({
      variant: v,
      mainR: [11, 12, 11, 11, 10, 12][v],
      satSide: v % 2 === 0 ? 1 : -1,
      bridgeLen: [10, 11, 10, 12, 10, 11][v],
      domeR: [4.5, 5, 4, 4.5, 4.5, 5][v],
      waterfallCount: [1, 1, 2, 1, 2, 2][v],
      spireStyle: ['observatory', 'celestial', 'pagoda_dome', 'copper_orrery', 'amethyst_spire', 'gold_rotunda'][v],
    }),
  },
];

export function buildPack2Blueprints(startIndex = 487): BlueprintMeta[] {
  const list: BlueprintMeta[] = [];
  let idx = startIndex;

  for (const spec of PACK2_SPECS) {
    const slugBase = spec.archetype.replace(/_/g, '-');
    // Strict 1-of-1 invariant: emit only flagship variant 0 per unique archetype
    for (let v = 0; v < 1; v++) {
      const name = spec.names[v];
      const biome = spec.biomes[v];
      const difficulty = spec.difficulties[v];
      const size = spec.sizes[v];
      const defaultPaletteId = spec.palettes[v];
      const primaryMaterial = spec.primaryMaterials[v];
      const recommendedEnv = spec.recommendedEnvs[v];
      const description = spec.descriptions[v];
      const params: Record<string, number | string | boolean> = {
        ...spec.paramGen(v),
        recommendedEnv,
      };

      list.push({
        id: `tut2-${slugBase}-${String(v + 1).padStart(2, '0')}`,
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
          'Tutorial Grade',
          spec.category === 'contiguous' ? 'Contiguous Estate' : 'Grand Estate',
        ],
        seed: idx * 131071 + 4877,
        params,
        toolTip:
          difficulty === 'Master'
            ? 'Netherite/Diamond Efficiency V, Silk Touch, Feather Falling IV & Full Scaffolding'
            : 'Diamond Pickaxe & Axe w/ Efficiency IV, Silk Touch for glass & Scaffolding',
        placementTip:
          spec.archetype === 'floating_cloud_citadel_mansion'
            ? `Build elevated 25–40 blocks above ${biome} terrain using temporary scaffolding columns; water streams cascade cleanly down.`
            : spec.category === 'contiguous'
            ? `Grand contiguous U-plan palace: flatten a wide ${biome} estate plateau (approx. 45×40) and lay out Phase 1 court axes before raising wings.`
            : `Clear a generous ${biome} site (approx. 40×36) with 3-block landscaping clearance; preview in the matching "${recommendedEnv}" 3D environment.`,
      });
      idx++;
    }
  }

  return list;
}
