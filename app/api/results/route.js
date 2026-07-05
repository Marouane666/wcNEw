import { getResults } from "@/lib/live";

export const revalidate = 60;

export async function GET() {
  const data = await getResults();
  return Response.json(data, {
    headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
