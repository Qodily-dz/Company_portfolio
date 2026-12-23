import { ARTICLES, type Article, type ArticleCategory } from "@/lib/insights";
import type { Locale } from "@/lib/i18n/config";

type ApiArticle = {
  slug?: string;
  title?: string;
  category?: string;
  summary?: string;
  date?: string;
  readTime?: string;
  body?: string[];
  keywords?: string[];
};

const categoryNames: Record<string, ArticleCategory> = {
  TECHNOLOGY: "Technology",
  SOFTWARE: "Software",
  BUSINESS: "Business",
  DESIGN: "Design",
  MARKETING: "Marketing",
  DIGITAL_TRANSFORMATION: "Digital Transformation",
};

function normalizeArticle(value: ApiArticle): Article & { source: "api" } | null {
  if (!value.slug || !value.title) return null;
  return {
    source: "api",
    slug: value.slug,
    title: value.title,
    category: categoryNames[value.category || ""] || (value.category as ArticleCategory) || "Technology",
    summary: value.summary || "",
    date: value.date || new Date().toISOString(),
    readTime: value.readTime || "",
    body: Array.isArray(value.body) ? value.body : [],
    keywords: Array.isArray(value.keywords) ? value.keywords : [],
  };
}

async function fetchArticles(locale: Locale): Promise<Article[]> {
  const railwayOrigin = process.env.RAILWAY_STATIC_URL
    ? `https://${process.env.RAILWAY_STATIC_URL.replace(/^https?:\/\//, "").replace(/\/$/, "")}`
    : "";
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
  const endpoint = railwayOrigin
    ? `${railwayOrigin}/api/articles?locale=${locale}&page=1&pageSize=100`
    : `${apiUrl}/api/articles?locale=${locale}&page=1&pageSize=100`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(endpoint, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Articles request failed (${response.status})`);
    const payload = (await response.json()) as { data?: ApiArticle[] };
    const articles = Array.isArray(payload.data) ? payload.data.map(normalizeArticle).filter((item): item is Article & { source: "api" } => Boolean(item)) : [];
    return articles;
  } catch {
    return ARTICLES;
  } finally {
    clearTimeout(timeout);
  }
}

export async function getPublicArticles(locale: Locale) {
  const articles = await fetchArticles(locale);
  return { articles, live: articles !== ARTICLES };
}

export async function getPublicArticle(locale: Locale, slug: string) {
  const { articles, live } = await getPublicArticles(locale);
  return { article: articles.find((item) => item.slug === slug), articles, live };
}
