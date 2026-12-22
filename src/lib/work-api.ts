import { api } from "@/lib/api";
import { PROJECTS, sortProjectsByImportance, type Project } from "@/lib/work";
import type { Locale } from "@/lib/i18n/config";

/**
 * Use cases served by the `server/` API (`GET /api/projects`).
 *
 * The endpoint merges `project_translations` for the requested locale into the
 * row, so the payload already uses the same field names as the bundled
 * `Project` type — id, slug, title, category, summary, technology, accent.
 *
 * Anything that goes wrong (API down, bad shape, empty catalogue) falls back to
 * the bundled PROJECTS so /work always renders. `source` lets the page say
 * which one it used instead of silently pretending the CMS answered.
 */

type ApiProject = Partial<Project> & {
  id?: string;
  slug?: string;
  featured?: boolean;
  client?: string | null;
  technology?: string[];
};

export type UseCaseSource = "api" | "static";

/** In-house lab work is stored with a `client` of "Qodily Lab" / "Qodily". */
function isRealClient(client: string | null | undefined): boolean {
  if (!client) return false;
  return !/^qodily(\s|$)/i.test(client.trim());
}

function toProject(row: ApiProject, i: number): Project {
  const fallback = PROJECTS[i % PROJECTS.length];
  const text = (value: unknown) => typeof value === "string" ? value : "";
  return {
    id: row.slug || row.id || fallback.id,
    title: text(row.title) || text(row.slug) || "Project",
    category: text(row.category),
    short: text(row.short),
    summary: text(row.summary),
    problem: text(row.problem),
    solution: text(row.solution),
    approach: text(row.approach),
    design: text(row.design),
    product: text(row.product),
    outcome: text(row.outcome),
    span: text(row.span) || "1",
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    featured: row.featured === true,
    technology: Array.isArray(row.technology) ? row.technology : [],
    accent: row.accent?.a && row.accent?.b ? row.accent : { a: "#2b238f", b: "#ffc426" },
    isProduction: row.isProduction ?? isRealClient(row.client),
    badge: row.badge ?? (isRealClient(row.client) ? row.client! : undefined),
  };
}

export async function fetchProjectBySlug(locale: Locale, slug: string): Promise<Project | null> {
  try {
    const { data } = await api.get<ApiProject>(`/api/projects/${encodeURIComponent(slug)}`, { locale });
    if (!data || typeof data !== "object" || data.slug !== slug) return null;
    return toProject(data, 0);
  } catch {
    return null;
  }
}

export async function fetchProjects(
  locale: Locale
): Promise<{ items: Project[]; source: UseCaseSource }> {
  try {
    const { data } = await api.get<ApiProject[]>("/api/projects", {
      locale,
      pageSize: "100",
    });
    if (!Array.isArray(data) || data.length === 0) {
      return { items: PROJECTS, source: "static" };
    }

    // Union, not replacement. The CMS currently holds a subset of the
    // catalogue, so replacing outright silently dropped every project that
    // only exists in the bundled list — which emptied the production section.
    // CMS rows win on id collision; bundled-only entries are appended.
    const fromApi = data.map(toProject);
    const seen = new Set(fromApi.map((p) => p.id));
    const bundledOnly = PROJECTS.filter((p) => !seen.has(p.id));

    return {
      items: sortProjectsByImportance([...fromApi, ...bundledOnly]),
      source: "api",
    };
  } catch {
    return { items: PROJECTS, source: "static" };
  }
}
