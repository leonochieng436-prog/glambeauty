<<<<<<< HEAD
import { db } from "@/lib/db";
=======
import { db, safeDatabaseQuery } from "@/lib/db";
>>>>>>> 28eaf96 (first commit)

export const dynamic = "force-dynamic";
const publicKeys = [
  "announcement","brandStory","contactEmail","contactPhone","whatsapp","instagram","facebook","tiktok",
  "deliveryFee","freeDeliveryThreshold"
];

export async function GET() {
<<<<<<< HEAD
  const rows=await db.siteSetting.findMany({where:{key:{in:publicKeys}}});
=======
  const rows=await safeDatabaseQuery(() => db.siteSetting.findMany({where:{key:{in:publicKeys}}}), []);
>>>>>>> 28eaf96 (first commit)
  return Response.json(Object.fromEntries(rows.map(row=>[row.key,row.value])),{
    headers:{"Cache-Control":"no-store"}
  });
}
