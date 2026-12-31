import { BlueprintMeta, BiomeType, BuildSize, CategoryId, Difficulty } from '../types';

interface Brictora1EntrySpec {
  id: string;
  archetype: string;
  name: string;
  style: string;
  category: CategoryId;
  biome: BiomeType;
  difficulty: Difficulty;
  size: BuildSize;
  primaryMaterial: string;
  defaultPaletteId: string;
  recommendedEnv: string;
  description: string;
  placementTip: string;
}

const BRICTORA1_SPECS: Brictora1EntrySpec[] = [
  {
    id: 'bric1-triangle_logcabin-01',
    archetype: 'bric1_triangle_logcabin',
    name: 'Brictora Triangle Mountain Logcabin',
    style: 'Mountain A-Frame',
    category: 'cottages',
    biome: 'Taiga',
    difficulty: 'Hard',
    size: 'Large',
    primaryMaterial: 'Spruce & Deepslate Tiles',
    defaultPaletteId: 'original',
    recommendedEnv: 'taiga_pines',
    description:
      'Pure steep A-frame wedge anchored directly into a rocky mountain slope with a cantilevered spruce front scenic deck, deepslate-tile roof planes sweeping to ground level, cathedral glass gable, and cozy bookshelf loft.',
    placementTip:
      'Anchor the rear stone foundation directly against a Taiga or Mountain cliff slope so the cantilevered spruce deck projects cleanly out over the valley below.',
  },
  {
    id: 'bric1-jungle_treehouse_base-01',
    archetype: 'bric1_jungle_treehouse_base',
    name: 'Brictora Dual-Trunk Jungle Treehouse',
    style: 'Jungle Canopy Base',
    category: 'contiguous',
    biome: 'Jungle',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Jungle Timber & Bamboo',
    defaultPaletteId: 'original',
    recommendedEnv: 'emerald_terraces',
    description:
      'Two towering sculpted mega-trunks joined high above a jungle stream by swaying bamboo aerial bridges, featuring a hanging canopy crop terrace, chain-suspended enchanting pod, and a trunk-concealed glowing Nether portal.',
    placementTip:
      'Clear a wide rainforest clearing or riverbank pad; Phase 1 builds both flared root systems and the hidden root-chamber portal before raising the aerial bridges.',
  },
  {
    id: 'bric1-fantasy_mushroom_house-01',
    archetype: 'bric1_fantasy_mushroom_house',
    name: 'Brictora Spotted Fairy Mushroom House',
    style: 'Fairy Toadstool',
    category: 'starter',
    biome: 'Forest',
    difficulty: 'Easy',
    size: 'Medium',
    primaryMaterial: 'Red Mushroom & Birch',
    defaultPaletteId: 'original',
    recommendedEnv: 'dark_oak_glade',
    description:
      'Organic bulbous red-and-white spotted toadstool dome cap studded with warm glowing shroomlights and sea lanterns, resting atop a gently tapering cream birch-and-calcite stem cottage in a mossy fairy ring.',
    placementTip:
      'Ideal starter showpiece for Dark Forest or woodland clearings; build the tapering stem walls first, then use temporary scaffolding to layer the overhanging spotted cap.',
  },
  {
    id: 'bric1-underhill_hobbit_house-01',
    archetype: 'bric1_underhill_hobbit_house',
    name: 'Brictora Underhill Hobbit Knoll',
    style: 'Hobbit Knoll',
    category: 'underground',
    biome: 'Plains',
    difficulty: 'Medium',
    size: 'Large',
    primaryMaterial: 'Oak, Stone & Meadow Turf',
    defaultPaletteId: 'original',
    recommendedEnv: 'plains_meadow',
    description:
      'Contoured grassy hillock burrow nestled behind a curved timber-and-stone retaining facade, highlighted by a signature circular oak doorway, twin round porthole windows, hilltop oak tree, and warm vaulted parlor.',
    placementTip:
      'Blend the rear turf mound straight into a natural Plains knoll or build standalone as a self-contained flower-ringed hillside home.',
  },
  {
    id: 'bric1-hanging_cliff_house-01',
    archetype: 'bric1_hanging_cliff_house',
    name: 'Brictora Hanging Cliff-Strut Base',
    style: 'Hanging Cliff House',
    category: 'underground',
    biome: 'Mountains',
    difficulty: 'Hard',
    size: 'Large',
    primaryMaterial: 'Dark Oak, Spruce & Deepslate',
    defaultPaletteId: 'original',
    recommendedEnv: 'alpine_peaks',
    description:
      'Sheer vertical stone cliff face supporting a suspended cantilevered dark-oak and spruce lodge jutting over the abyss on heavy diagonal timber underside braces, anchored by iron tension chains beneath a steep deepslate gable.',
    placementTip:
      'Align the vertical stone cliff backing flush against a sheer mountain gorge wall; use scaffolding from a lower ledge or water-bucket drop to place the diagonal struts.',
  },
  {
    id: 'bric1-modern_cliff_mansion-01',
    archetype: 'bric1_modern_cliff_mansion',
    name: 'Brictora Carved Quartz Cliff Mansion',
    style: 'Modern Cliff Mansion',
    category: 'modern',
    biome: 'Mountains',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Smooth Quartz & White Concrete',
    defaultPaletteId: 'original',
    recommendedEnv: 'waterfall_gorge',
    description:
      'Multi-tiered rectilinear Smooth Quartz and White Concrete modernist mansion carved deep into a sheer mountain wall, projecting asymmetrical glass balconies, a cascading infinity pool, and recessed cliffside crop ledges.',
    placementTip:
      'Excavate three stepped horizontal pockets into a tall stony peak or place directly as a complete sculpted mountain-wall architectural diorama.',
  },
  {
    id: 'bric1-modern_ring_island-01',
    archetype: 'bric1_modern_ring_island',
    name: 'Brictora Concentric Ring Island Villa',
    style: 'Futuristic Ring Villa',
    category: 'modern',
    biome: 'Ocean',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Smooth Quartz & Cyan Glass',
    defaultPaletteId: 'original',
    recommendedEnv: 'coral_lagoon',
    description:
      'Futuristic 360-degree circular ring-shaped Smooth Quartz and tinted-glass multi-deck villa centered on a private sandy tropical atoll with an inner oasis pool, crescent upper penthouse, and moored speedboat dock.',
    placementTip:
      'Build in shallow warm ocean waters where the circular sand island and turquoise lagoon base blend seamlessly into surrounding coral reefs.',
  },
  {
    id: 'bric1-autumn_carriage_cottage-01',
    archetype: 'bric1_autumn_carriage_cottage',
    name: 'Brictora Autumn Underpass Spire Cottage',
    style: 'Autumn Spire Manor',
    category: 'contiguous',
    biome: 'Forest',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Calcite, Dark Oak & Acacia',
    defaultPaletteId: 'original',
    recommendedEnv: 'autumn_woods',
    description:
      'Asymmetric L-cluster uniting two distinct calcite and half-timbered cottage wings across a vaulted stone carriageway underpass, crowned with vibrant burnt-orange acacia and terracotta roofs and a tall witch-hat corner spire.',
    placementTip:
      'Span directly across an existing village or forest road so players and horses can ride straight beneath the lantern-lit stone carriageway arch.',
  },
  {
    id: 'bric1-roman_colonnade_citadel-01',
    archetype: 'bric1_roman_colonnade_citadel',
    name: 'Brictora Roman Sunken-Basin Citadel',
    style: 'Classical Roman Citadel',
    category: 'medieval',
    biome: 'Plains',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Sandstone & Quartz Pillars',
    defaultPaletteId: 'original',
    recommendedEnv: 'royal_gardens',
    description:
      'Classical square-terraced sandstone and smooth-quartz colonnaded courtyard fortress enclosing a sunken stepped turquoise thermal basin, pedimented Praetorium hall, corner bastions, and flowing aqueduct arches.',
    placementTip:
      'Requires a flat 35×35 Plains or coastal plateau; Phase 1 excavates the stepped prismarine-lined thermal basin before raising the peristyle columns.',
  },
  {
    id: 'bric1-hobbiton_hill_tavern-01',
    archetype: 'bric1_hobbiton_hill_tavern',
    name: 'Green Dragon Riverbank Hill Tavern',
    style: 'Shire River Tavern',
    category: 'contiguous',
    biome: 'Plains',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Oak, Bricks & Meadow Turf',
    defaultPaletteId: 'original',
    recommendedEnv: 'river_bend',
    description:
      'Sprawling turf-roofed hillside inn uniting three round timber bays along a lantern-lit riverside stone beer-garden patio, complete with arched stone footbridge, sunken ale-barrel cellar, and twin smoking brick chimneys.',
    placementTip:
      'Position along a gentle river bend in Plains or Forest biomes so the front stone patio and footbridge meet the water naturally.',
  },
  {
    id: 'bric1-alpine_christmas_chalet-01',
    archetype: 'bric1_alpine_christmas_chalet',
    name: 'Festive Snow-Draped Hearth Chalet',
    style: 'Festive Alpine Chalet',
    category: 'cottages',
    biome: 'Snowy',
    difficulty: 'Hard',
    size: 'Large',
    primaryMaterial: 'Spruce, Red Brick & Snow',
    defaultPaletteId: 'original',
    recommendedEnv: 'snowy_matterhorn',
    description:
      'Steep snow-layered spruce and red-brick alpine lodge glowing with evergreen wreath gable windows, garland-draped lantern porch, decorated outdoor holiday pine, and a roaring double-height hearth hall.',
    placementTip:
      'Set in Snowy Plains or Jagged Peaks; use non-melting Snow Blocks on the roof drifts so warm hearth and lantern lighting never melts the snowpack.',
  },
  {
    id: 'bric1-stilt_lagoon_fishing_village-01',
    archetype: 'bric1_stilt_lagoon_fishing_village',
    name: 'Turquoise Lagoon Stilt Boardwalk Cluster',
    style: 'Lagoon Stilt Village',
    category: 'contiguous',
    biome: 'Ocean',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Bamboo, Thatch & Oak Stilts',
    defaultPaletteId: 'original',
    recommendedEnv: 'coral_lagoon',
    description:
      'Three distinct thatched and woven-bamboo stilt huts perched at staggered heights above a coral-lit lagoon, interconnected by zigzagging pier boardwalks, fish drying racks, hanging traps, and a moored outrigger canoe.',
    placementTip:
      'Drive the Phase 1 timber pilings down into a shallow tropical bay or coral reef lagoon so the boardwalk network hovers 2–5 blocks above water level.',
  },
  {
    id: 'bric1-mesa_cliff_pueblo_compound-01',
    archetype: 'bric1_mesa_cliff_pueblo_compound',
    name: 'Terracotta Canyon Cliff Pueblo',
    style: 'Badlands Cliff Pueblo',
    category: 'contiguous',
    biome: 'Badlands',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Terracotta & Red Sandstone',
    defaultPaletteId: 'original',
    recommendedEnv: 'badlands_mesas',
    description:
      'Stepped flat-roofed red and warm terracotta adobe dwellings recessed deep beneath a sweeping stratified badlands canyon arch, featuring projecting timber viga beams, sunken ceremonial kiva, and wooden ladder terraces.',
    placementTip:
      'Tuck directly into a Badlands mesa cliff wall; every flat adobe roof acts as a walkable terrace linked vertically by exterior timber ladders.',
  },
  {
    id: 'bric1-cherry_blossom_bathhouse-01',
    archetype: 'bric1_cherry_blossom_bathhouse',
    name: 'Spirited Sakura Three-Tier Bathhouse',
    style: 'Sakura Onsen Bathhouse',
    category: 'medieval',
    biome: 'Cherry Grove',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Crimson Lacquer, Slate & Plaster',
    defaultPaletteId: 'original',
    recommendedEnv: 'sakura_grove',
    description:
      'Towering three-tier red-lacquer, dark-slate, and white-plaster bathhouse approached across a curved crimson bridge over water, flanked by steaming outdoor hot-spring pools, blooming sakura trees, and a tall boiler smokestack.',
    placementTip:
      'Frame at the edge of a Cherry Grove valley or river crossing so the crimson arched approach bridge and steaming side onsen pools anchor the foreground.',
  },
  {
    id: 'bric1-sunken_courtyard_desert_riad-01',
    archetype: 'bric1_sunken_courtyard_desert_riad',
    name: 'Subterranean Sandstone Atrium Riad',
    style: 'Sunken Desert Riad',
    category: 'underground',
    biome: 'Desert',
    difficulty: 'Hard',
    size: 'Large',
    primaryMaterial: 'Cut Sandstone & Prismarine',
    defaultPaletteId: 'original',
    recommendedEnv: 'desert_oasis',
    description:
      'Ground-flush desert perimeter opening unexpectedly down into a cool shaded two-story carved sandstone courtyard oasis featuring Moorish arched galleries, subterranean palm trees, wind-catchers, and a star-mosaic fountain.',
    placementTip:
      'Sink Phases 1–3 beneath flat Desert dunes so only the low carved wind-parapet and wind-catcher towers peek above the sand surface.',
  },
];

export function buildBrictora1Blueprints(startIndex = 1): BlueprintMeta[] {
  return BRICTORA1_SPECS.map((spec, i) => {
    const index = startIndex + i;
    return {
      id: spec.id,
      index,
      name: spec.name,
      category: spec.category,
      archetype: spec.archetype,
      style: spec.style,
      biome: spec.biome,
      difficulty: spec.difficulty,
      size: spec.size,
      primaryMaterial: spec.primaryMaterial,
      defaultPaletteId: spec.defaultPaletteId,
      description: spec.description,
      tags: [
        'Brictora',
        spec.style,
        spec.biome,
        spec.primaryMaterial,
        spec.size,
        spec.difficulty,
        spec.category === 'contiguous' ? 'Contiguous Compound' : '1-of-1 Showpiece',
      ],
      seed: index * 1572869 + 9187,
      params: {
        recommendedEnv: spec.recommendedEnv,
        brictoraPack: 1,
      },
      toolTip:
        spec.difficulty === 'Master'
          ? 'Netherite/Diamond Efficiency V, Silk Touch & Scaffolding'
          : spec.difficulty === 'Hard'
          ? 'Diamond Pickaxe & Axe w/ Efficiency III, Silk Touch for glass'
          : 'Iron/Diamond Tools & Scaffolding recommended',
      placementTip: spec.placementTip,
    };
  });
}
