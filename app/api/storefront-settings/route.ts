import { db, safeDatabaseQuery } from "@/lib/db";

export const dynamic = "force-dynamic";
const publicKeys = [
  "announcement","brandStory","contactEmail","contactPhone","whatsapp","instagram","facebook","tiktok",
  "deliveryFee","freeDeliveryThreshold"
];

export async function GET() {
  const rows=await safeDatabaseQuery(() => db.siteSetting.findMany({where:{key:{in:publicKeys}}}), []);
  return Response.json(Object.fromEntries(rows.map(row=>[row.key,row.value])),{
    headers:{"Cache-Control":"no-store"}
  });
}

