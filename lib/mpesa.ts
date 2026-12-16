const env = process.env;
async function call(path:string, body:object) {
  const auth = Buffer.from(`${env.MPESA_KEY}:${env.MPESA_SECRET}`).toString("base64");
  const t = await fetch(`${env.MPESA_BASE}/oauth/v1/generate?grant_type=client_credentials`,{headers:{Authorization:`Basic ${auth}`},cache:"no-store"}).then(r=>r.json());
  const Timestamp = new Date(Date.now()+3*3600e3).toISOString().replace(/\D/g,"").slice(0,14);
  const Password = Buffer.from(`${env.MPESA_SHORTCODE}${env.MPESA_PASSKEY}${Timestamp}`).toString("base64");
  return fetch(env.MPESA_BASE+path,{method:"POST",headers:{Authorization:`Bearer ${t.access_token}`,"Content-Type":"application/json"},
    body:JSON.stringify({BusinessShortCode:env.MPESA_SHORTCODE,Password,Timestamp,...body})}).then(r=>r.json());
}
export const stkPush = (phone:string, amount:number, ref:string) => call("/mpesa/stkpush/v1/processrequest",{
  TransactionType:"CustomerPayBillOnline",Amount:amount,PartyA:phone,PartyB:env.MPESA_SHORTCODE,PhoneNumber:phone,
  CallBackURL:`${env.SITE_URL}/api/mpesa?token=${env.MPESA_CALLBACK_TOKEN}`,AccountReference:ref.slice(-12),TransactionDesc:"Order"});
export const stkQuery = (CheckoutRequestID:string) => call("/mpesa/stkpushquery/v1/query",{CheckoutRequestID});
