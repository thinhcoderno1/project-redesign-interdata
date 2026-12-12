import { getCanhMeSaleRelease } from "@/lib/canh-me-flash-sale";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(getCanhMeSaleRelease(), {
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "CDN-Cache-Control": "no-store",
      "Vercel-CDN-Cache-Control": "no-store",
    },
  });
}
