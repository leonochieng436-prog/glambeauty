import { db } from "@/lib/db";
import { stkQuery } from "@/lib/mpesa";
export async function POST(req:Request) {
  if (new URL(req.url).searchParams.get("token") !== process.env.MPESA_CALLBACK_TOKEN) return new Response(null,{status:401});
  const cb = (await req.json().catch(()=>null))?.Body?.stkCallback;
  if (typeof cb?.CheckoutRequestID === "string") {
    const order = await db.order.findUnique({where:{checkoutId:cb.CheckoutRequestID}});
    // Never trust the callback alone: confirm with Safaricom.
    if (order && !order.paid && String((await stkQuery(cb.CheckoutRequestID)).ResultCode) === "0") {
      const receipt = cb.CallbackMetadata?.Item?.find((i:{Name:string})=>i.Name==="MpesaReceiptNumber")?.Value;
      await db.order.update({where:{id:order.id},data:{paid:true,reference:receipt?String(receipt):null}});
    }
  }
  return Response.json({ResultCode:0,ResultDesc:"Accepted"});
}
