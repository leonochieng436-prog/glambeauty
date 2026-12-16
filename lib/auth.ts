import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
const mac = (v:string) => { const k = process.env.SESSION_SECRET; if (!k) throw new Error("SESSION_SECRET missing"); return createHmac("sha256",k).update(v).digest("hex"); };
const same = (a:string,b:string) => a.length===b.length && timingSafeEqual(Buffer.from(a),Buffer.from(b));
export async function isAdmin() {
  const [exp="",sig=""] = ((await cookies()).get("admin")?.value ?? "").split(".");
  return Number(exp) > Date.now() && same(sig,mac(exp));
}
export async function signIn(password:string):Promise<boolean> {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || !same(mac(password),mac(real))) { await new Promise(r=>setTimeout(r,1500)); return false; }
  const exp = String(Date.now()+8*3600e3);
  (await cookies()).set("admin",`${exp}.${mac(exp)}`,{httpOnly:true,sameSite:"strict",secure:process.env.NODE_ENV==="production",maxAge:8*3600});
  return true;
}
export async function signOut() {
  (await cookies()).delete("admin");
}
