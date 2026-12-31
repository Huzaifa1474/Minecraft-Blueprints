import { BlueprintMeta, BiomeType, BuildSize, CategoryId, Difficulty } from '../types';

interface Brictora3EntrySpec {
  id: string;
  archetype: string;
  name: string;
  style: string;
  category: CategoryId;
  biome: BiomeType;
  difficulty: Difficulty;
  size: BuildSize;
  primaryMaterial: string;
  recommendedEnv: string;
  description: string;
}

const BRICTORA3_ENTRIES: Brictora3EntrySpec[] = [
  {
    id: 'bric3-greatsword_portal-01',
    archetype: 'bric3_greatsword_portal',
    name: 'Brictora Titan Greatsword Spawn Portal',
    style: 'Portal Monument',
    category: 'decor',
    biome: 'Dark Forest',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Blackstone, Gold & Amethyst',
    recommendedEnv: 'dark_oak_glade',
    description:
      'Colossal ceremonial blackstone and gold/sandstone-trimmed greatsword plunged vertically into a ruined crystal dais, with ornate winged crossguards and a glowing purple amethyst/obsidian Nether portal split down the blade core.',
  },
  {
    id: 'bric3-portalshroom-01',
    archetype: 'bric3_portalshroom',
    name: 'Brictora Giant Spotted Portalshroom',
    style: 'Mushroom Portal',
    category: 'decor',
    biome: 'Forest',
    difficulty: 'Hard',
    size: 'Large',
    primaryMaterial: 'Red Mushroom, Birch & Amethyst',
    recommendedEnv: 'dark_oak_glade',
    description:
      'Whimsical giant red-and-white spotted toadstool on a mossy mound whose hollow pale birch and mushroom stem frames a tall glowing purple portal core, flanked by mini mushrooms and a secret upper-cap alchemist room.',
  },
  {
    id: 'bric3-dragon_skull_statue-01',
    archetype: 'bric3_dragon_skull_statue',
    name: 'Brictora Skeletal Dragon Skull Portal',
    style: 'Sculpted Megalith',
    category: 'decor',
    biome: 'Mountains',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Calcite, Quartz & Sandstone',
    recommendedEnv: 'highland_crags',
    description:
      'Sculpted ivory bone, calcite, quartz, and sandstone dragon cranium with colossal swept-back horns, hollow eye sockets, open fanged jaws, hanging mossy vines, and a hidden Nether portal altar chamber inside the stepped stone plinth.',
  },
  {
    id: 'bric3-astral_wizard_tower-01',
    archetype: 'bric3_astral_wizard_tower',
    name: 'Brictora Astral Star-Lantern Mage Spire',
    style: 'Arcane Spire',
    category: 'cottages',
    biome: 'Forest',
    difficulty: 'Master',
    size: 'Large',
    primaryMaterial: 'Copper, Amethyst & Mossy Stone',
    recommendedEnv: 'oak_woodland',
    description:
      'Asymmetric stone-and-mossy-timber alchemist base workshop rising into a slender crooked mage spire crowned with sweeping curved copper-and-amethyst witch roofs, observatory telescope, and a glowing open star-lantern belfry.',
  },
  {
    id: 'bric3-castle_of_the_moon-01',
    archetype: 'bric3_castle_of_the_moon',
    name: 'Brictora Castle of the Moon Sky Keep',
    style: 'Celestial Keep',
    category: 'cottages',
    biome: 'Mountains',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Quartz, Sandstone & Prismarine',
    recommendedEnv: 'sky_islands',
    description:
      'Floating celestial fortress perched atop a jagged pale sandstone and calcite sky crag, uniting asymmetrical tiered moon towers, arched sky-galleries, twilight prismarine-and-amethyst conical spires, and a golden crescent finial.',
  },
  {
    id: 'bric3-sapphire_desert_palace-01',
    archetype: 'bric3_sapphire_desert_palace',
    name: 'Brictora Sapphire Onion-Dome Palace',
    style: 'Desert Palace',
    category: 'medieval',
    biome: 'Desert',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Sandstone, Prismarine & Gold',
    recommendedEnv: 'desert_oasis',
    description:
      'Golden sandstone sultanate palace featuring recessed horseshoe-arched loggias, cantilevered timber mashrabiya balconies, reflecting forecourt channel, a grand central sapphire-and-prismarine onion dome, and an offset slender minaret spire.',
  },
  {
    id: 'bric3-desert_temple_oasis-01',
    archetype: 'bric3_desert_temple_oasis',
    name: 'Brictora Moated Desert Temple Oasis',
    style: 'Desert Temple',
    category: 'medieval',
    biome: 'Desert',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Cut Sandstone & Red Terracotta',
    recommendedEnv: 'desert_oasis',
    description:
      'Fortified stepped sandstone and terracotta-relief desert sanctuary encircled by an unbroken square turquoise water moat, defensive battlement walls with corner watchtowers, lowered timber drawbridge, and flowering azalea oasis trees.',
  },
  {
    id: 'bric3-stepped_pyramid_base-01',
    archetype: 'bric3_stepped_pyramid_base',
    name: 'Brictora True Stepped Pharaoh Pyramid',
    style: 'Stepped Pyramid',
    category: 'starter',
    biome: 'Desert',
    difficulty: 'Medium',
    size: 'Large',
    primaryMaterial: 'Sandstone, Red Terracotta & Gold',
    recommendedEnv: 'sahara_dunes',
    description:
      'Six-tier four-sided stair-stepped sandstone pharaoh pyramid banded with red-terracotta geometric friezes, guarded by twin sculpted frontal sphinxes before a recessed pylon portal leading to a survival hall and lit subterranean sarcophagus tomb.',
  },
  {
    id: 'bric3-horned_viking_hall-01',
    archetype: 'bric3_horned_viking_hall',
    name: 'Brictora Horned-Crest Viking Great Hall',
    style: 'Viking Longhouse',
    category: 'medieval',
    biome: 'Snowy',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Spruce, Cobbled Deepslate & Bone',
    recommendedEnv: 'snowy_matterhorn',
    description:
      'Cross-winged Norse stave mead hall elevated atop a grand cobbled-deepslate staircase plinth, boasting sweeping dark-slate saddle roofs, round timber shields, roaring central long-hearth, and a giant sculpted Viking horned-helmet crest.',
  },
  {
    id: 'bric3-five_tier_pagoda-01',
    archetype: 'bric3_five_tier_pagoda',
    name: 'Brictora Five-Tier Prismarine Pagoda',
    style: 'Japanese Pagoda',
    category: 'medieval',
    biome: 'Cherry Grove',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Prismarine, Spruce & White Plaster',
    recommendedEnv: 'sakura_grove',
    description:
      'Soaring five-tiered tapering square pagoda on a balustraded stone terrace featuring upturned dark-prismarine and copper corner eaves with wind-bell lanterns, spruce post-and-beam framing, continuous central heart-pillar, and nine-ring sorin finial.',
  },
  {
    id: 'bric3-crimson_gothic_minster-01',
    archetype: 'bric3_crimson_gothic_minster',
    name: 'Brictora Charcoal & Crimson Cruciform Minster',
    style: 'Gothic Minster',
    category: 'medieval',
    biome: 'Dark Forest',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Deepslate Bricks & Red Nether Brick',
    recommendedEnv: 'dark_oak_glade',
    description:
      'Latin-cross dark deepslate-brick Gothic cathedral dramatically contrasted with deep crimson red-nether-brick pitched nave and transept roofs, twin soaring west needle spires, crossing fleche, amber rose windows, and arched flying buttresses.',
  },
  {
    id: 'bric3-twin_arch_river_bridge-01',
    archetype: 'bric3_twin_arch_river_bridge',
    name: 'Brictora Twin-Arch Medieval River Bridge',
    style: 'Stone Bridge',
    category: 'decor',
    biome: 'Plains',
    difficulty: 'Medium',
    size: 'Large',
    primaryMaterial: 'Stone Bricks, Mossy Cobble & Spruce',
    recommendedEnv: 'river_bend',
    description:
      'Slender cambered twin-arch stone masonry bridge arching gracefully across flowing river water on a triangular cutwater central pier, detailed with pedestrian refuge niches, wayfarer shrine hood, spruce fence parapets, and hanging gallows lanterns.',
  },
  {
    id: 'bric3-shinto_torii_mountain_shrine-01',
    archetype: 'bric3_shinto_torii_mountain_shrine',
    name: 'Sacred Torii Stairway & Mountain Honden',
    style: 'Shinto Shrine',
    category: 'medieval',
    biome: 'Cherry Grove',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Red Terracotta, Spruce & Slate',
    recommendedEnv: 'sakura_grove',
    description:
      'Ascending cliffside stone pilgrimage staircase passing beneath three vermilion myojin torii gates and past a bamboo purification basin up to an elevated irimoya-roofed wooden mountain honden sanctuary framed by blooming cherry trees.',
  },
  {
    id: 'bric3-victorian_steam_station-01',
    archetype: 'bric3_victorian_steam_station',
    name: 'Victorian Iron-Glass Railway Terminus',
    style: 'Railway Terminus',
    category: 'contiguous',
    biome: 'Plains',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Red Brick, Quartz & Iron-Glass',
    recommendedEnv: 'village_lane',
    description:
      'Ornate Victorian red-brick and limestone clock-gable station concourse joined seamlessly to a barrel-vaulted cast-iron and glass covered train shed housing dual ballasted tracks, passenger crossover bridge, ticket booths, and a parked steam locomotive.',
  },
  {
    id: 'bric3-volcanic_obsidian_citadel-01',
    archetype: 'bric3_volcanic_obsidian_citadel',
    name: 'Caldera Magma-Moat Blackstone Spire',
    style: 'Volcanic Citadel',
    category: 'underground',
    biome: 'Nether',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Blackstone, Obsidian & Molten Lava',
    recommendedEnv: 'nether_wastes',
    description:
      'Jagged blackstone, obsidian, and polished-basalt volcanic fortress rising out of a glowing gold-veined magma lava moat, crossed by a heavy chained drawbridge with cyan soul-lantern braziers, corner bastions, and a towering crimson throne spire.',
  },
];

export function buildBrictora3Blueprints(startIndex = 1): BlueprintMeta[] {
  return BRICTORA3_ENTRIES.map((spec, i) => {
    const idx = startIndex + i;
    const toolTip =
      spec.difficulty === 'Master'
        ? 'Netherite/Diamond Efficiency V, Silk Touch, Feather Falling IV & ample Scaffolding'
        : spec.difficulty === 'Hard'
        ? 'Diamond Pickaxe & Axe w/ Efficiency III, Silk Touch for glass & Scaffolding'
        : 'Iron/Diamond Pickaxe & Axe w/ Unbreaking III & Scaffolding';

    const placementTip =
      spec.category === 'underground'
        ? `Clear a caldera basin in ${spec.biome} terrain (recommended env: ${spec.recommendedEnv}) so the sunken lava moat sits flush with surrounding rock.`
        : spec.category === 'contiguous'
        ? `Contiguous architectural terminus: level a wide ${spec.biome} plot (recommended env: ${spec.recommendedEnv}) and follow Phases 1–6 to align the brick head-house and iron-glass train shed.`
        : `1-of-1 Brictora landmark best showcased in ${spec.biome} terrain (recommended env: ${spec.recommendedEnv}); lay Phase 1 footprint markers before sculpting upper tiers.`;

    return {
      id: spec.id,
      index: idx,
      name: spec.name,
      category: spec.category,
      archetype: spec.archetype,
      style: spec.style,
      biome: spec.biome,
      difficulty: spec.difficulty,
      size: spec.size,
      primaryMaterial: spec.primaryMaterial,
      defaultPaletteId: 'original',
      description: spec.description,
      tags: [
        'Brictora',
        spec.style,
        spec.biome,
        spec.primaryMaterial,
        spec.size,
        spec.difficulty,
      ],
      seed: idx * 1572869 + 30307,
      params: {
        brictoraPack: 3,
        recommendedEnv: spec.recommendedEnv,
      },
      toolTip,
      placementTip,
    };
  });
}
