"use client";
import { createContext, useContext, useEffect, useState } from "react";
export type Line = {qty:number; name:string; price:number; stock:number};
type Items = Record<string, Line>;
const Ctx = createContext<{items:Items; ready:boolean; set:(slug:string,line:Line|null)=>void}>({items:{},ready:false,set:()=>{}});
export const useCart = () => useContext(Ctx);
export function CartProvider({children}:{children:React.ReactNode}) {
  const [items,setItems] = useState<Items>({});
  const [ready,setReady] = useState(false);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem("cart-v2") || "{}")); } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem("cart-v2", JSON.stringify(items)); } catch {} }, [items,ready]);
  const set = (slug:string, line:Line|null) => setItems(old => {
    const next = {...old};
    if (line && line.qty > 0 && line.stock > 0) next[slug] = {...line, qty:Math.min(line.qty,line.stock)}; else delete next[slug];
    return next;
  });
  return <Ctx.Provider value={{items,ready,set}}>{children}</Ctx.Provider>;
}
