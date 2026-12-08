import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Header, Footer } from "@/app/_components/dahab";
import { generateSEO } from "@/app/_lib/seo";
import { blogPosts } from "@/app/_data";

export function generateStaticParams() {
  return ["en", "ar", "fr", "es"].flatMap((locale) => blogPosts.map((post) => ({ locale, slug: post.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { slug, locale } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) return {};
  return generateSEO({ title: post.title, description: post.body[0] ?? post.title, locale, path: `/blog/${slug}` });
}

export default async function BlogPostPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { slug, locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.blog" });
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) notFound();

  return (
    <>
      <Header />
      <main className="bg-surface">
        <div className="container-page section-pad max-w-[820px]">
          <Link href={`/${locale}/blog`} className="text-sm font-semibold text-brand">{t("backToBlog")}</Link>
          <h1 className="font-display text-[32px] text-ink mt-4 mb-2">{post.title}</h1>
          <p className="text-[13px] uppercase tracking-wide text-ink-subtle mb-6">
            {post.date} · {post.categories.join(" · ")}
          </p>
          {post.image && (
            <div className="relative w-full aspect-[4/3] overflow-hidden rounded-2xl shadow-soft ring-subtle mb-8">
              <Image src={post.image} alt={post.title} fill sizes="(max-width:820px) 100vw, 820px" className="object-cover" />
            </div>
          )}
          <article className="leading-relaxed text-ink-muted">
            {post.body.map((paragraph) => (
              <p key={paragraph} className="mb-4 text-justify">{paragraph}</p>
            ))}
            {post.links?.map((link) => (
              <p key={link.href} className="mb-4">
                <a href={link.href} className="text-brand font-semibold underline" rel="noopener noreferrer" target="_blank">
                  {link.text}
                </a>
              </p>
            ))}
          </article>
          {post.youtubeId && (
            <div className="my-8 aspect-video w-full overflow-hidden rounded-2xl ring-subtle">
              <iframe
                className="h-full w-full border-0"
                src={`https://www.youtube.com/embed/${post.youtubeId}`}
                title={post.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
              />
            </div>
          )}
          {post.gallery && post.gallery.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 my-8">
              {post.gallery.map((src) => (
                <div key={src} className="relative w-full aspect-[4/3] overflow-hidden rounded-2xl shadow-soft ring-subtle">
                  <Image src={src} alt={post.title} fill sizes="(max-width:640px) 100vw, 50vw" className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
