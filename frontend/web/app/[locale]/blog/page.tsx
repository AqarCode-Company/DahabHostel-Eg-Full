import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Header, Footer, PageHero } from "@/app/_components/dahab";
import { generateSEO } from "@/app/_lib/seo";
import { blogPosts, images } from "@/app/_data";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.blog" });
  return generateSEO({ title: t("title"), description: t("subtitle"), locale, path: "/blog" });
}

function coverImage(post: (typeof blogPosts)[number]) {
  return post.image ?? post.gallery?.[0] ?? images.homeBanner;
}

export default async function Blog({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.blog" });
  const href = (path: string) => `/${locale}${path}`;
  const posts = [...blogPosts].sort((a, b) => b.dateSort.localeCompare(a.dateSort));

  return (
    <>
      <Header />
      <main className="bg-surface">
        <PageHero title={t("title")} subtitle={t("subtitle")} image={images.homeBanner} />
        <div className="container-page section-pad grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={href(`/blog/${post.slug}`)}
              className="card-modern overflow-hidden shadow-soft ring-subtle transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
            >
              <div className="relative w-full aspect-[4/3]">
                <Image src={coverImage(post)} alt={post.title} fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover" />
              </div>
              <div className="p-6">
                <p className="text-[12px] uppercase tracking-wide text-ink-subtle mb-2">{post.date}</p>
                <h2 className="font-display text-[20px] text-ink leading-snug">{post.title}</h2>
                <p className="mt-3 text-[13px] text-ink-subtle">{post.categories.join(" · ")}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
