import { BlueprintMeta, GeneratedBuild } from './types';
import { generateStarter } from './generators/starter';
import { generateCottage } from './generators/cottages';
import { generateModern } from './generators/modern';
import { generateMedieval } from './generators/medieval';
import { generateUnderground } from './generators/underground';
import { generateFarm } from './generators/farms';
import { generateDecor } from './generators/decor';
import { generateExpansion } from './generators/expansion';
import { generateCurated } from './generators/curated';
import { generatePack1 } from './packs/pack1Generator';
import { generatePack2 } from './packs/pack2Generator';
import { generatePack3 } from './packs/pack3Generator';
import { generatePack4 } from './packs/pack4Generator';
import { generateBrictora1 } from './packs/brictora1Generator';
import { generateBrictora2 } from './packs/brictora2Generator';
import { generateBrictora3 } from './packs/brictora3Generator';

const buildCache = new Map<string, GeneratedBuild>();

export function generateBlueprint(meta: BlueprintMeta): GeneratedBuild {
  const cached = buildCache.get(meta.id);
  if (cached) return cached;

  let builder;
  if (meta.id.startsWith('bric1-')) {
    builder = generateBrictora1(meta);
  } else if (meta.id.startsWith('bric2-')) {
    builder = generateBrictora2(meta);
  } else if (meta.id.startsWith('bric3-')) {
    builder = generateBrictora3(meta);
  } else if (meta.id.startsWith('tut1-')) {
    builder = generatePack1(meta);
  } else if (meta.id.startsWith('tut2-')) {
    builder = generatePack2(meta);
  } else if (meta.id.startsWith('tut3-')) {
    builder = generatePack3(meta);
  } else if (meta.id.startsWith('tut4-')) {
    builder = generatePack4(meta);
  } else if (meta.id.startsWith('cur-')) {
    builder = generateCurated(meta);
  } else if (meta.id.startsWith('exp-')) {
    builder = generateExpansion(meta);
  } else {
    switch (meta.category) {
      case 'starter':
        builder = generateStarter(meta);
        break;
      case 'cottages':
        builder = generateCottage(meta);
        break;
      case 'modern':
        builder = generateModern(meta);
        break;
      case 'medieval':
        builder = generateMedieval(meta);
        break;
      case 'underground':
        builder = generateUnderground(meta);
        break;
      case 'farms':
        builder = generateFarm(meta);
        break;
      case 'decor':
        builder = generateDecor(meta);
        break;
      default:
        builder = generateStarter(meta);
    }
  }

  const result = builder.finalize(meta);
  buildCache.set(meta.id, result);
  return result;
}

export * from './types';
export * from './blocks';
export * from './palettes';
export * from './catalog';
export * from './environments';
