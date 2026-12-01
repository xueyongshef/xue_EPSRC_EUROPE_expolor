import { errorResponse } from '../../../lib/gtr';
import { parseFilters, search } from '../../../lib/catalogue';
import { catalogueAssets } from '../../../lib/directory-assets';
export async function GET(request: Request) {
  try { return Response.json(await search(parseFilters(new URL(request.url).searchParams), catalogueAssets(request))); }
  catch(e) { return errorResponse(e); }
}
