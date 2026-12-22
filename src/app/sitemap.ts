import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { casePath, caseStudies } from "@/data/case-studies";
import { projectsCatalog } from "@/data/projects";

export const dynamic = "force-static";

function resolveLastModified(): Date {
  const epochSeconds = Number(process.env.SOURCE_DATE_EPOCH);
  if (Number.isFinite(epochSeconds) && epochSeconds > 0) {
    return new Date(epochSeconds * 1000);
  }
  const latestYearMonth = [...projectsCatalog]
    .map((project) => project.updatedAt)
    .sort()
    .at(-1);
  return latestYearMonth
    ? new Date(`${latestYearMonth}-01T00:00:00.000Z`)
    : new Date("2026-01-01T00:00:00.000Z");
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = resolveLastModified();
  const url = (path: string) => `${siteConfig.url}${path}`;

  const page = (ptPath: string, enPath: string, priority: number) => [
    {
      url: url(ptPath),
      lastModified,
      priority,
      alternates: { languages: { "pt-BR": url(ptPath), "en-US": url(enPath) } },
    },
    {
      url: url(enPath),
      lastModified,
      priority: priority - 0.1,
      alternates: { languages: { "pt-BR": url(ptPath), "en-US": url(enPath) } },
    },
  ];

  return [
    ...page("/", "/en/", 1),
    ...page("/projects/vds-telecom/", "/en/projects/vds-telecom/", 0.9),
    ...caseStudies.flatMap((item) =>
      page(casePath(item.slug, "pt-BR"), casePath(item.slug, "en-US"), 0.8),
    ),
  ];
}
