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

const buildCache = new Map<string, GeneratedBuild>();

export function generateBlueprint(meta: BlueprintMeta): GeneratedBuild {
  const cached = buildCache.get(meta.id);
  if (cached) return cached;

  let builder;
  if (meta.id.startsWith('cur-')) {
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
