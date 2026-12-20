import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getJournalPost, journalPosts } from "@/lib/journal";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return journalPosts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getJournalPost(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    authors: [{ name: "GlamifyBeauty Journal" }],
    alternates: { canonical: `/journal/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `/journal/${post.slug}`,
      images: [{ url: post.image, alt: post.imageAlt }],
      publishedTime: new Date(post.publishedAt).toISOString(),
      authors: ["GlamifyBeauty Journal"]
    }
  };
}

export default async function JournalArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = getJournalPost(slug);
  if (!post) notFound();

  const relatedPosts = journalPosts.filter(({ slug: otherSlug }) => otherSlug !== post.slug).slice(0, 2);
  const siteUrl = process.env.SITE_URL || "https://glamifybeauty.co.ke";
  const absoluteUrl = (path: string) => new URL(path, siteUrl).toString();
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    image: post.image,
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    author: { "@type": "Organization", name: "GlamifyBeauty Journal" },
    publisher: { "@type": "Organization", name: "GlamifyBeauty" },
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(`/journal/${post.slug}`) },
    keywords: post.keywords.join(", ")
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Beauty Journal", item: absoluteUrl("/journal") },
      { "@type": "ListItem", position: 3, name: post.title, item: absoluteUrl(`/journal/${post.slug}`) }
    ]
  };
<<<<<<< HEAD
=======
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer
      }
    }))
  };
>>>>>>> 28eaf96 (first commit)
  const safeJson = (value: object) => JSON.stringify(value).replace(/</g, "\\u003c");

  return <main className="journal-article-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(articleSchema) }}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(breadcrumbSchema) }}/>
<<<<<<< HEAD
=======
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(faqSchema) }}/>
>>>>>>> 28eaf96 (first commit)
    <nav className="journal-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/journal">Beauty Journal</Link><span>/</span><span>{post.category}</span></nav>
    <article>
      <header className="journal-article-header">
        <p className="eyebrow">{post.category}</p>
        <h1>{post.title}</h1>
        <p className="journal-article-intro">{post.introduction}</p>
        <time dateTime={post.publishedAt}>{new Date(post.publishedAt).toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>
      </header>
      <div className="journal-article-image"><img src={post.image} alt={post.imageAlt}/></div>
      <div className="journal-article-content">
        {post.sections.map((section) => <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {section.tips && <ul>{section.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>}
        </section>)}
        <section className="journal-faqs">
          <h2>Frequently asked questions</h2>
          {post.faqs.map(({ question, answer }) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
        </section>
        <aside className="journal-article-cta">
          <p className="eyebrow">YOUR BEAUTY ROUTINE, YOUR WAY</p>
          <h2>Find the essentials for your next beauty ritual.</h2>
          <Link href="/shop" className="button button-dark">Explore beauty essentials</Link>
        </aside>
      </div>
    </article>
    <section className="journal-related">
      <div className="section-heading section-heading-row"><div><p className="eyebrow">KEEP READING</p><h2>More from the journal</h2></div><Link href="/journal" className="text-link">All journal articles <span aria-hidden="true">→</span></Link></div>
      <div className="journal-grid">{relatedPosts.map((related) => <article key={related.slug}>
        <Link href={`/journal/${related.slug}`} className="journal-image"><img src={related.image} alt={related.imageAlt} loading="lazy"/></Link>
        <p className="eyebrow">{related.category}</p>
        <h3><Link href={`/journal/${related.slug}`}>{related.title}</Link></h3>
        <Link href={`/journal/${related.slug}`} className="text-link">Read more <span aria-hidden="true">→</span></Link>
      </article>)}</div>
    </section>
  </main>;
}
