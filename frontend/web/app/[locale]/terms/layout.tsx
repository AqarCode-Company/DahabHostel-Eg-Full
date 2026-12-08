import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { generateSEO } from "@/app/_lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal.terms" });
  const description = t("sections.intro.content").slice(0, 155).replace(/\s+\S*$/, "");
  return generateSEO({
    title: t("title"),
    description,
    locale,
    path: "/terms",
  });
}

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
