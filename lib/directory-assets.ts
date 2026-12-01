import { env } from 'cloudflare:workers';
import type { CatalogueAssets } from './directory';

export function catalogueAssets(request: Request): CatalogueAssets | undefined {
  const assets = env.ASSETS;
  if (!assets) return undefined;
  return { fetch: path => assets.fetch(new Request(new URL(path, request.url))) };
}
