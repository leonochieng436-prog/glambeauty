import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
<<<<<<< HEAD
import { db } from "@/lib/db";
=======
import { db, safeDatabaseQuery } from "@/lib/db";
>>>>>>> 28eaf96 (first commit)
import { legalDrafts } from "@/lib/legal-drafts";

export const dynamic="force-dynamic";
const slugs=new Set(["terms-and-conditions","privacy-policy","cookie-policy","shipping-policy","returns-and-refunds","cancellation-policy","payment-policy","product-disclaimer"]);
const sanitizeLegalHtml=(html:string)=>html
  .replace(/<(script|iframe|object|embed|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,"")
  .replace(/\s(on[a-z]+|formaction)\s*=\s*(["']).*?\2/gi,"")
  .replace(/javascript\s*:/gi,"");

async function ensureDocument(slug:string) {
  if(!slugs.has(slug)) return null;
<<<<<<< HEAD
  const existing=await db.legalDocument.findUnique({where:{slug}});
  if(existing) return existing.status==="published"?existing:null;
  const draft=legalDrafts.find(item=>item.slug===slug);
  if(!draft) return null;
  try {
    return await db.legalDocument.create({data:{slug:draft.slug,title:draft.title,content:draft.content,status:"published",version:1,publishedAt:new Date()}});
  } catch {
    return db.legalDocument.findUnique({where:{slug:draft.slug}});
  }
=======
  const existing=await safeDatabaseQuery(() => db.legalDocument.findUnique({where:{slug}}), null);
  if(existing) return existing.status==="published"?existing:null;
  const draft=legalDrafts.find(item=>item.slug===slug);
  if(!draft) return null;
  return safeDatabaseQuery(
    async () => {
      try {
        return await db.legalDocument.create({data:{slug:draft.slug,title:draft.title,content:draft.content,status:"published",version:1,publishedAt:new Date()}});
      } catch {
        return db.legalDocument.findUnique({where:{slug:draft.slug}});
      }
    },
    null
  );
>>>>>>> 28eaf96 (first commit)
}

type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {slug}=await params;
  if(!slugs.has(slug)) return {};
  const document=await ensureDocument(slug);
  return {title:document?.title||"Policy",description:`Read the GlamifyBeauty ${document?.title||"policy"} for Kenya customers.`,alternates:{canonical:`/${slug}`}};
}

export default async function LegalPage({params}:Props){
  const {slug}=await params;
  const document=await ensureDocument(slug);
  if(!document) notFound();
<<<<<<< HEAD
  const related=await db.legalDocument.findMany({where:{status:"published",slug:{not:slug}},orderBy:{title:"asc"},take:4});
=======
  const related=await safeDatabaseQuery(() => db.legalDocument.findMany({where:{status:"published",slug:{not:slug}},orderBy:{title:"asc"},take:4}), []);
>>>>>>> 28eaf96 (first commit)
  return <article className="legal-page">
    <header className="legal-header">
      <nav className="legal-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>{document.title}</span></nav>
      <p className="eyebrow">GLAMIFYBEAUTY CUSTOMER POLICY</p>
      <h1>{document.title}</h1>
      <p className="legal-intro">Transparent information for shopping with GlamifyBeauty in Kenya.</p>
      <p className="legal-updated">Last updated: {document.publishedAt?.toLocaleDateString("en-KE",{day:"numeric",month:"long",year:"numeric"})||document.updatedAt.toLocaleDateString("en-KE",{day:"numeric",month:"long",year:"numeric"})}</p>
    </header>
    <div className="legal-layout">
      <aside className="legal-toc" aria-label="Table of contents">
        <p>ON THIS PAGE</p>
        <a href="#introduction">1. Introduction</a>
        <a href="#products">Key information</a>
      </aside>
      <div className="legal-content" dangerouslySetInnerHTML={{__html:sanitizeLegalHtml(document.content)}}/>
    </div>
    <footer className="legal-footer">
      <div><p className="eyebrow">RELATED POLICIES</p>{related.map(item=><Link key={item.slug} href={`/${item.slug}`}>{item.title}<span>→</span></Link>)}</div>
      <div><p className="eyebrow">NEED HELP?</p><p>Contact the store for policy or order enquiries.</p><a href="mailto:hello@glamifybeauty.co.ke">hello@glamifybeauty.co.ke</a><Link href="/">Return to homepage</Link></div>
    </footer>
  </article>;
}
