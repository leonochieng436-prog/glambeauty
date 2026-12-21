import { db } from "@/lib/db";
import { stkQuery } from "@/lib/mpesa";
export async function POST(req:Request) {
  if (new URL(req.url).searchParams.get("token") !== process.env.MPESA_CALLBACK_TOKEN) return new Response(null,{status:401});
  const cb = (await req.json().catch(()=>null))?.Body?.stkCallback;
  if (typeof cb?.CheckoutRequestID === "string") {
    const order = await db.order.findUnique({where:{checkoutId:cb.CheckoutRequestID}});
    // Never trust the callback alone: confirm with Safaricom.
    if (order && !order.reference && String((await stkQuery(cb.CheckoutRequestID)).ResultCode) === "0") {
      const receipt = cb.CallbackMetadata?.Item?.find((i:{Name:string})=>i.Name==="MpesaReceiptNumber")?.Value;
      await db.$transaction(async tx=>{
        const updated=await tx.order.updateMany({
          where:{id:order.id,reference:null,status:{not:"Cancelled"}},
          data:{paid:true,reference:receipt?String(receipt):null}
        });
        if(updated.count) await tx.activityLog.create({data:{actor:"M-Pesa callback",action:"payment verified",module:"Order",recordId:order.id,details:`Verified payment${receipt?` receipt ${String(receipt)}`:""}`}});
      });
    }
  }
  return Response.json({ResultCode:0,ResultDesc:"Accepted"});
}
