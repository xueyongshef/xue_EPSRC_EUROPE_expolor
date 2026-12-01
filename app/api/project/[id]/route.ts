import { errorResponse } from '../../../../lib/gtr';
import { detail } from '../../../../lib/catalogue';
import { catalogueAssets } from '../../../../lib/directory-assets';
export async function GET(request: Request, { params }: {params: Promise<{id: string}>}) {
  try { return Response.json(await detail((await params).id, catalogueAssets(request))); }
  catch(e) { return errorResponse(e); }
}
