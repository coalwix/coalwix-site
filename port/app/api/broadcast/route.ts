import { getBroadcast } from "@/lib/broadcast"

export const dynamic = "force-static"
export const revalidate = 60 // CoaLwiX: 15 upstream

export async function GET() {
  return Response.json(await getBroadcast())
}
