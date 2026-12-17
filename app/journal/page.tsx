import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { journalPosts } from "@/lib/journal";

export const metadata: Metadata = {
  title: "Beauty Journal: Skincare, Makeup & Haircare Tips",
  description: "Explore practical skincare, makeup and haircare guides from the GlamifyBeauty Journal, created for everyday beauty routines in Kenya.",
  keywords: ["beauty journal Kenya", "skincare tips", "makeup inspiration", "haircare advice", "GlamifyBeauty Journal"],
  alternates: { canonical: "/journal" }
};

export default function JournalPage() {
  return <main className="journal-page">
    <header className="journal-page-header">
      <nav className="journal-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Beauty Journal</span></nav>
      <p className="eyebrow">THE GLAMIFY BEAUTY JOURNAL</p>
      <h1>Beauty notes for your everyday glow.</h1>
      <p>Explore practical skincare routines, makeup ideas and haircare tips to help you make confident choices for your own beauty routine.</p>
    </header>
    <section className="journal-list" aria-label="Beauty articles">
      {journalPosts.map((post) => <article className="journal-list-card" key={post.slug}>
        <Link href={`/journal/${post.slug}`} className="journal-list-image">
          <Image src={post.image} alt={post.imageAlt} fill sizes="(max-width: 760px) 100vw, 50vw"/>
        </Link>
        <div>
          <p className="eyebrow">{post.category}</p>
          <h2><Link href={`/journal/${post.slug}`}>{post.title}</Link></h2>
          <p>{post.description}</p>
          <Link href={`/journal/${post.slug}`} className="text-link">Read more <span aria-hidden="true">→</span></Link>
        </div>
      </article>)}
    </section>
  </main>;
}
