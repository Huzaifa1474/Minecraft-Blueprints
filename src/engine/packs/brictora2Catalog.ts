import { BiomeType, BlueprintMeta, BuildSize, CategoryId, Difficulty } from '../types';

interface Brictora2Spec {
  id: string;
  archetype: string;
  name: string;
  category: CategoryId;
  style: string;
  biome: BiomeType;
  difficulty: Difficulty;
  size: BuildSize;
  primaryMaterial: string;
  defaultPaletteId: string;
  recommendedEnv: string;
  description: string;
  tags: string[];
  placementTip: string;
}

/**
 * Brictora Pack 2 — 15 Strict 1-of-1 Bespoke Builds
 * (Sky Creatures, Vehicles, Trains, Ships, Cyberpunk, Sci-Fi & Functional Farms)
 * Zero repeated templates: 15 distinct catalog entries -> 15 distinct generator functions.
 */
const BRICTORA2_SPECS: Brictora2Spec[] = [
  {
    id: 'bric2-the_ghastle-01',
    archetype: 'bric2_the_ghastle',
    name: 'Brictora "The Ghastle" Sky-Mob Fortress',
    category: 'cottages',
    style: 'Sky Fortress',
    biome: 'Plains',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Smooth Quartz & Spruce',
    defaultPaletteId: 'original',
    recommendedEnv: 'sky_islands',
    description:
      'Giant floating cubic Smooth Quartz Ghast sky-creature with 9 articulated tentacles, aviator goggles, and a blue harness carrying cantilevered air-docks and a multi-spired medieval keep.',
    tags: ['Brictora', 'Sky Fortress', 'Ghast', 'Airship', 'Masterpiece'],
    placementTip:
      'Build high above Plains or over a Floating Sky Archipelago; use scaffolding from the central tentacle ladder up into the belly deck and castle keep.',
  },
  {
    id: 'bric2-darkstone_lantern_base-01',
    archetype: 'bric2_darkstone_lantern_base',
    name: 'Brictora Darkstone Fairy Lantern Base',
    category: 'cottages',
    style: 'Lantern Spire',
    biome: 'Dark Forest',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Deepslate & Amethyst',
    defaultPaletteId: 'original',
    recommendedEnv: 'dark_oak_glade',
    description:
      'Towering ornate wrought-iron darkstone hanging lantern balanced on four curled scrollwork legs, enclosing a two-story arcane base behind glowing amethyst, amber, and white flame glass.',
    tags: ['Brictora', 'Lantern Spire', 'Dark Forest', 'Fantasy', 'Masterpiece'],
    placementTip:
      'Site in a Dark Forest clearing where surrounding canopy shadows amplify the glowing amethyst-and-amber fairy flame panels.',
  },
  {
    id: 'bric2-steamforge_express-01',
    archetype: 'bric2_steamforge_express',
    name: 'Brictora Steamforge Express Locomotive',
    category: 'decor',
    style: 'Steampunk Train',
    biome: 'Plains',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Basalt & Cut Copper',
    defaultPaletteId: 'original',
    recommendedEnv: 'plains_meadow',
    description:
      'Heavy armored basalt, tuff, and waxed-copper steampunk locomotive on ballasted rails featuring oversized spoked copper driving wheels, cowcatcher, curved cab, rear tender crane, and diagonal steam plume.',
    tags: ['Brictora', 'Steampunk Train', 'Locomotive', 'Copper', 'Masterpiece'],
    placementTip:
      'Align the 53-block ballasted railway embankment along your main survival rail line or station plaza.',
  },
  {
    id: 'bric2-mega_yacht-01',
    archetype: 'bric2_mega_yacht',
    name: 'Brictora Ocean Superyacht',
    category: 'modern',
    style: 'Luxury Superyacht',
    biome: 'Ocean',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Smooth Quartz & Blackstone',
    defaultPaletteId: 'original',
    recommendedEnv: 'coral_lagoon',
    description:
      'Sleek hydrodynamic luxury superyacht floating in turquoise water with a raked jet-black hull, three swept Smooth Quartz sun decks, dark-oak teak lounges, wraparound tinted glazing, Jacuzzi, and radar arch.',
    tags: ['Brictora', 'Luxury Superyacht', 'Ocean', 'Modern', 'Masterpiece'],
    placementTip:
      'Anchor offshore in a deep Ocean or Coral Lagoon biome so Phase 1 water level sits flush with surrounding sea level.',
  },
  {
    id: 'bric2-steampunk_zeppelin-01',
    archetype: 'bric2_steampunk_zeppelin',
    name: 'Brictora Rigid Steampunk Zeppelin',
    category: 'cottages',
    style: 'Sky Airship',
    biome: 'Mountains',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Concrete, Copper & Spruce',
    defaultPaletteId: 'original',
    recommendedEnv: 'sky_islands',
    description:
      'Tapered cigar-shaped gray-and-white ribbed dirigible airship with cruciform red-and-white tail fins, twin outrigger copper propeller nacelles, and a chain-slung spruce passenger cabin moored to a crag spire.',
    tags: ['Brictora', 'Sky Airship', 'Steampunk', 'Zeppelin', 'Mountains'],
    placementTip:
      'Anchor Phase 1 mooring pinnacle onto an Alpine mountain ridge so the dirigible hull floats clear out over the valley.',
  },
  {
    id: 'bric2-hot_air_balloon-01',
    archetype: 'bric2_hot_air_balloon',
    name: 'Brictora Striped Teardrop Hot Air Balloon',
    category: 'cottages',
    style: 'Sky Balloon',
    biome: 'Plains',
    difficulty: 'Hard',
    size: 'Large',
    primaryMaterial: 'Prismarine, White & Mud Brick',
    defaultPaletteId: 'original',
    recommendedEnv: 'wildflower_valley',
    description:
      'Vertically striped cyan, prismarine, and white teardrop balloon envelope with a roaring campfire-and-shroomlight burner throat tethered above a woven mud-brick and acacia explorer gondola.',
    tags: ['Brictora', 'Sky Balloon', 'Fantasy', 'Plains', 'Airship'],
    placementTip:
      'Place on a blooming Plains meadow or build untethered mid-sky above your village hub as an aerial landmark.',
  },
  {
    id: 'bric2-super_destroyer_ship-01',
    archetype: 'bric2_super_destroyer_ship',
    name: 'Orbital Super Destroyer Frigate',
    category: 'modern',
    style: 'Orbital Starship',
    biome: 'Mountains',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Deepslate, Tuff & Gold',
    defaultPaletteId: 'original',
    recommendedEnv: 'alpine_peaks',
    description:
      'Angular gunmetal deepslate-and-tuff sci-fi capital frigate hovering over a mountain drop beacon with split forward bow-mandibles, bold gold wing stripes, dorsal T-bridge, and quad cyan plasma thrusters.',
    tags: ['Brictora', 'Orbital Starship', 'Sci-Fi', 'Spacecraft', 'Masterpiece'],
    placementTip:
      'Hover above high mountain crags for low-orbit fire-support drama, or build at Y=180+ as an orbital sky-base.',
  },
  {
    id: 'bric2-viking_drakkar_ship-01',
    archetype: 'bric2_viking_drakkar_ship',
    name: 'Brictora Norse Dragon Longship',
    category: 'medieval',
    style: 'Viking Longship',
    biome: 'Ocean',
    difficulty: 'Medium',
    size: 'Large',
    primaryMaterial: 'Spruce & Striped Sail',
    defaultPaletteId: 'original',
    recommendedEnv: 'ocean_cliffs',
    description:
      'Slender clinker-built curved spruce drakkar longship slicing through ocean waves with a fierce upturned dragon-head prow, spiral tail stern, gunwale shield row, oars, and billowing red-and-white wool sail.',
    tags: ['Brictora', 'Viking Longship', 'Norse', 'Medieval', 'Ship'],
    placementTip:
      'Moor beside a fjord pier or coastal cliff harbor with Phase 1 water aligned to natural ocean surface.',
  },
  {
    id: 'bric2-cyberpunk_billboard_tower-01',
    archetype: 'bric2_cyberpunk_billboard_tower',
    name: 'Brictora Cyberpunk Neon Tower',
    category: 'modern',
    style: 'Cyberpunk Tower',
    biome: 'Plains',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Deepslate, Calcite & Neon',
    defaultPaletteId: 'original',
    recommendedEnv: 'village_lane',
    description:
      'Brutalist seven-story deepslate and calcite urban skyscraper slab featuring cantilevered ribbed floor ledges, a glowing amber-and-cyan vertical neon light spine, alley conduits, and a slanted rooftop LED billboard.',
    tags: ['Brictora', 'Cyberpunk Tower', 'Sci-Fi', 'Skyscraper', 'Neon'],
    placementTip:
      'Pair with dark blackstone street grids and night/dusk lighting so the vertical cyan-amber neon spine and rooftop LED frame pop.',
  },
  {
    id: 'bric2-cyber_ramen_restaurant-01',
    archetype: 'bric2_cyber_ramen_restaurant',
    name: 'Brictora Street-Corner Ramen Shop',
    category: 'modern',
    style: 'Cyber Street Shop',
    biome: 'Plains',
    difficulty: 'Hard',
    size: 'Large',
    primaryMaterial: 'Deepslate, Brick & Gold',
    defaultPaletteId: 'original',
    recommendedEnv: 'village_lane',
    description:
      'Gritty dark-slate and brick cyberpunk street-corner noodle bar boasting a glowing red-and-gold neon canopy sign, noren curtains, hanging lanterns, outdoor counter stools, steam pipes, and rooftop HVAC clutter.',
    tags: ['Brictora', 'Cyber Street Shop', 'Cyberpunk', 'Ramen', 'Urban'],
    placementTip:
      'Place on a 90-degree city street intersection so both the South and East wrap-around ramen counters face pedestrian avenues.',
  },
  {
    id: 'bric2-scifi_geodesic_dome-01',
    archetype: 'bric2_scifi_geodesic_dome',
    name: 'Brictora Sci-Fi Geodesic Dome & Airlock',
    category: 'modern',
    style: 'Sci-Fi Habitat',
    biome: 'Plains',
    difficulty: 'Hard',
    size: 'Monumental',
    primaryMaterial: 'Smooth Quartz & Cyan Glass',
    defaultPaletteId: 'original',
    recommendedEnv: 'plains_meadow',
    description:
      'Futuristic planetary outpost joining a strut-mounted triangulated cyan-glass geodesic biodome to a tall cylindrical Smooth Quartz airlock tower striped with vertical living green vine channels via an elevated sky-ramp.',
    tags: ['Brictora', 'Sci-Fi Habitat', 'Geodesic Dome', 'Futuristic', 'Biodome'],
    placementTip:
      'Clear a 40×26 flat expanse on Plains, Desert, or End islands; build the quartz geodesic meridian ribs first before filling cyan glass.',
  },
  {
    id: 'bric2-steampunk_windmill_workshop-01',
    archetype: 'bric2_steampunk_windmill_workshop',
    name: 'Brictora Steampunk Windmill Workshop',
    category: 'farms',
    style: 'Steampunk Windmill',
    biome: 'Plains',
    difficulty: 'Hard',
    size: 'Large',
    primaryMaterial: 'Stone, Spruce & Copper',
    defaultPaletteId: 'original',
    recommendedEnv: 'wheat_farmstead',
    description:
      'Industrial stone-and-spruce tower workshop & foundry annex fitted with an oversized four-bladed diagonal white turbine rotor, exposed interlocking copper cogwheels, tall brick smokestack, and three-floor interior.',
    tags: ['Brictora', 'Steampunk Windmill', 'Workshop', 'Copper', 'Farms'],
    placementTip:
      'Orient the diagonal four-blade turbine rotor toward open farmland pastures for unobstructed sightlines.',
  },
  {
    id: 'bric2-alien_ufo_xpfarm-01',
    archetype: 'bric2_alien_ufo_xpfarm',
    name: 'Brictora Alien UFO Tractor-Beam XP Farm',
    category: 'farms',
    style: 'UFO XP Farm',
    biome: 'Plains',
    difficulty: 'Master',
    size: 'Monumental',
    primaryMaterial: 'Iron, Deepslate & Cyan Glass',
    defaultPaletteId: 'original',
    recommendedEnv: 'wheat_farmstead',
    description:
      'Hovering metallic flying saucer suspended high above a rustic timber farm cabin, projecting a flared glowing cyan-and-amber glass tractor-beam drop chute straight down into the cabin hopper XP collection chamber.',
    tags: ['Brictora', 'UFO XP Farm', 'Sci-Fi', 'Functional Farm', 'Masterpiece'],
    placementTip:
      'Keep the interior of the upper saucer disc unlit (darkness level 0) in survival so hostile mobs spawn and flush straight down the 22-block tractor-beam chute.',
  },
  {
    id: 'bric2-barrel_vault_greenhouse-01',
    archetype: 'bric2_barrel_vault_greenhouse',
    name: 'Brictora Arched Glow-Berry Conservatory',
    category: 'farms',
    style: 'Glass Conservatory',
    biome: 'Forest',
    difficulty: 'Medium',
    size: 'Large',
    primaryMaterial: 'Spruce, Cobble & Glass',
    defaultPaletteId: 'original',
    recommendedEnv: 'oak_woodland',
    description:
      'Semicircular barrel-vaulted glass conservatory framed by seven curved spruce timber arch ribs atop a mossy cobblestone plinth, housing four irrigated crop rows and hanging glow-berry vine chandeliers.',
    tags: ['Brictora', 'Glass Conservatory', 'Greenhouse', 'Forest', 'Farms'],
    placementTip:
      'Nestle into a sunlit Forest glade or estate kitchen garden; Silk Touch shears and glass tools speed up rib-bay glazing.',
  },
  {
    id: 'bric2-meadow_gambrel_barn-01',
    archetype: 'bric2_meadow_gambrel_barn',
    name: 'Brictora Red Gambrel Country Barn',
    category: 'farms',
    style: 'Gambrel Barn',
    biome: 'Plains',
    difficulty: 'Hard',
    size: 'Large',
    primaryMaterial: 'Red Terracotta & Birch',
    defaultPaletteId: 'original',
    recommendedEnv: 'wheat_farmstead',
    description:
      'Three-story red terracotta and brick country barn trimmed in crisp cream birch and white concrete, crowned by a Dutch gambrel roof with cupola, red-and-white striped market awnings, hayloft hoist doors, and three-tier interior.',
    tags: ['Brictora', 'Gambrel Barn', 'Farmstead', 'Plains', 'Farms'],
    placementTip:
      'Center at the hub of wheat fields and animal paddocks so both front and rear wagon portals connect directly to farm lanes.',
  },
];

export function buildBrictora2Blueprints(startIndex: number = 1): BlueprintMeta[] {
  return BRICTORA2_SPECS.map((spec, i) => {
    const index = startIndex + i;
    const toolTip =
      spec.difficulty === 'Master'
        ? 'Netherite/Diamond Efficiency V, Silk Touch, Feather Falling IV & Scaffolding'
        : spec.difficulty === 'Hard'
        ? 'Diamond Pickaxe & Axe w/ Efficiency III, Silk Touch for glass & Scaffolding'
        : 'Iron/Diamond Tools, Shears & Scaffolding recommended';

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
      tags: spec.tags,
      seed: index * 157283 + 9209,
      params: {
        bricPack: 2,
        slot: i + 1,
        recommendedEnv: spec.recommendedEnv,
      },
      toolTip,
      placementTip: spec.placementTip,
    };
  });
}
