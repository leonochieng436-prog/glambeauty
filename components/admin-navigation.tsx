"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { logout } from "@/app/admin/actions";

const groups = [
  {label:"Overview",items:[["overview","Dashboard","DB"]]},
  {label:"Store",items:[["orders","Orders","OR"],["products","Products","PR"],["inventory","Inventory","IN"],["customers","Customers","CU"],["payments","Payments","PM"],["catalog","Categories & brands","CA"]]},
  {label:"Marketing",items:[["homepage","Homepage management","HP"],["newsletter","Newsletter","NL"]]},
  {label:"Compliance",items:[["legal","Legal & Policies","LG"]]},
  {label:"Insights",items:[["reports","Reports & analytics","RA"],["activity","Activity log","AL"]]}
];

export function AdminNavigation() {
  const params = useSearchParams();
  const view = params.get("view") || "overview";
  const [collapsed,setCollapsed] = useState(false);
  const [mobileOpen,setMobileOpen] = useState(false);
  return <>
    <button className="admin-mobile-trigger" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Toggle admin menu">☰ <span>GlamifyBeauty Admin</span></button>
    <aside className={`admin-sidebar ${collapsed?"is-collapsed":""} ${mobileOpen?"is-open":""}`}>
      <div className="admin-sidebar-brand"><span className="admin-brand-mark">G</span>{!collapsed && <span>GLAMIFY<small>BEAUTY ADMIN</small></span>}</div>
      <nav aria-label="Admin navigation">
        {groups.map(group=><section key={group.label}><p className="admin-nav-label">{!collapsed&&group.label}</p>{group.items.map(([href,label,icon])=><Link key={href} href={`/admin?view=${href}`} onClick={()=>setMobileOpen(false)} className={view===href?"is-active":""} title={label}><span className="admin-nav-icon">{icon}</span>{!collapsed&&<span>{label}</span>}</Link>)}</section>)}
      </nav>
      <div className="admin-sidebar-bottom">
        <div className="admin-profile"><span className="admin-avatar">GB</span>{!collapsed&&<span>Store administrator<small>Administrator</small></span>}</div>
        <button className="admin-collapse" onClick={()=>setCollapsed(!collapsed)}>{collapsed?"→":"← Collapse sidebar"}</button>
        <Link href="/" className="admin-store-link">↗ {!collapsed&&"View storefront"}</Link>
        <form action={logout}><button className="admin-store-link">⇥ {!collapsed&&"Sign out"}</button></form>
      </div>
    </aside>
  </>;
}
