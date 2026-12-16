import { notFound } from "next/navigation";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import { unsubscribe } from "@/app/admin/actions";

export const metadata={title:"Manage newsletter preferences",robots:{index:false,follow:false}};
export default async function UnsubscribePage({searchParams}:{searchParams:Promise<{token?:string}>}) {
  const {token=""}=await searchParams;
  if(!/^[a-f0-9]{64}$/.test(token)) notFound();
  const tokenHash=createHash("sha256").update(token).digest("hex");
  const subscriber=await db.newsletterSubscriber.findUnique({where:{unsubscribeTokenHash:tokenHash}});
  if(!subscriber) notFound();
  return <section className="wrap max-w-xl py-20">
    <p className="eyebrow">NEWSLETTER PREFERENCES</p>
    <h1 className="font-display text-4xl">{subscriber.active?"Unsubscribe from the Glow Letter":"You are already unsubscribed"}</h1>
    <p className="my-5 text-neutral-600">{subscriber.active?`Confirm that you no longer want GlamifyBeauty emails for ${subscriber.email}.`:"No further newsletter emails will be sent to this address."}</p>
    {subscriber.active&&<form action={unsubscribe}><input type="hidden" name="token" value={token}/><button className="btn">Confirm unsubscribe</button></form>}
  </section>;
}
