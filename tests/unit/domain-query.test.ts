import { describe, expect, it } from "vitest";

import { projectsCatalog } from "@/data/projects";
import {
  buildCapabilityMatrix,
  computePortfolioSummary,
  createDefaultFilterState,
  filterProjects,
  groupProjectsByDomain,
  groupProjectsByLayer,
  normalizeSearchText,
  parseFiltersFromSearchParams,
  queryProjects,
  sanitizeFilterState,
  serializeFiltersToSearchParams,
  sortProjects,
} from "@/domain/query";

describe("domain query, filtering and sorting", () => {
  it("normalizes accents and whitespace deterministically", () => {
    expect(normalizeSearchText("  Segurança   e   Automação  ")).toBe(
      "seguranca e automacao",
    );
  });

  it("filters by stack layers with both ANY and ALL match modes", () => {
    const anyMode = filterProjects(
      projectsCatalog,
      createDefaultFilterState({
        layers: ["frontend", "ci_cd"],
        layerMatchMode: "any",
      }),
      "pt-BR",
    );
    expect(anyMode.map((item) => item.slug)).toEqual([
      "flowstock",
      "aws-ci-cd-pipeline",
      "projeto-korp",
    ]);

    const allMode = filterProjects(
      projectsCatalog,
      createDefaultFilterState({
        layers: ["frontend", "ci_cd", "security"],
        layerMatchMode: "all",
      }),
      "pt-BR",
    );
    expect(allMode.map((item) => item.slug)).toEqual(["flowstock"]);
  });

  it("combines maturity, domain, stack terms, fullstack API filter and accent-folded search", () => {
    const highMaturity = filterProjects(
      projectsCatalog,
      createDefaultFilterState({ minMaturity: "hardened" }),
      "pt-BR",
    );
    expect(highMaturity.map((item) => item.slug)).not.toContain(
      "kubernetes-application-stack",
    );
    expect(highMaturity).toHaveLength(4);

    const fullstackOnly = filterProjects(
      projectsCatalog,
      createDefaultFilterState({ hasFullstackApiOnly: true }),
      "en-US",
    );
    expect(fullstackOnly.map((item) => item.slug)).not.toContain(
      "aws-multi-environment-iac",
    );
    expect(fullstackOnly).toHaveLength(4);

    const combined = filterProjects(
      projectsCatalog,
      createDefaultFilterState({
        query: "oidc app runner",
        domains: ["delivery"],
        stackTerms: ["GitHub Actions", "FastAPI"],
        roleTags: ["devsecops"],
      }),
      "pt-BR",
    );
    expect(combined.map((item) => item.slug)).toEqual(["aws-ci-cd-pipeline"]);

    const accentedSearch = filterProjects(
      projectsCatalog,
      createDefaultFilterState({ query: "monolito seguranca sbom" }),
      "pt-BR",
    );
    expect(accentedSearch.map((item) => item.slug)).toEqual(["flowstock"]);
  });

  it("sorts deterministically by relevance, recency, complexity, maturity and localized title", () => {
    const byRelevance = sortProjects(
      projectsCatalog,
      "relevance",
      "desc",
      "pt-BR",
    );
    expect(byRelevance[0]?.slug).toBe("flowstock");
    expect(byRelevance[1]?.slug).toBe("aws-ci-cd-pipeline");

    const byRecencyAsc = sortProjects(
      projectsCatalog,
      "recency",
      "asc",
      "pt-BR",
    );
    expect(byRecencyAsc.at(-1)?.slug).toBe("flowstock");

    const byComplexity = sortProjects(
      projectsCatalog,
      "complexity",
      "desc",
      "en-US",
    );
    expect(byComplexity[0]?.slug).toBe("flowstock");

    const byMaturityAsc = sortProjects(
      projectsCatalog,
      "maturity",
      "asc",
      "en-US",
    );
    expect(byMaturityAsc[0]?.slug).toBe("kubernetes-application-stack");
    expect(byMaturityAsc.at(-1)?.slug).toBe("flowstock");

    const byTitleEn = sortProjects(projectsCatalog, "title", "asc", "en-US");
    expect(byTitleEn[0]?.slug).toBe("aws-ci-cd-pipeline");
    expect(byTitleEn.at(-1)?.slug).toBe("projeto-korp");
  });

  it("groups projects and computes summary and capability matrix accurately", () => {
    const byLayer = groupProjectsByLayer(projectsCatalog);
    expect(byLayer.frontend).toHaveLength(1);
    expect(byLayer.infra).toHaveLength(5);
    expect(byLayer.observability).toHaveLength(5);
    expect(byLayer.security).toHaveLength(5);

    const byDomain = groupProjectsByDomain(projectsCatalog);
    expect(byDomain["fullstack-ops"]).toHaveLength(1);
    expect(byDomain["cloud-iac"]).toHaveLength(1);

    const summary = computePortfolioSummary(projectsCatalog);
    expect(summary.totalProjects).toBe(5);
    expect(summary.fullstackCapableCount).toBe(4);
    expect(summary.ciCdAutomatedCount).toBe(3);
    expect(summary.supplyChainHardenedCount).toBe(5);
    expect(summary.availableStackTerms).toContain("Docker");

    const matrix = buildCapabilityMatrix(projectsCatalog);
    const dockerRow = matrix.find((row) => row.technology === "Docker");
    expect(dockerRow?.projectCount).toBe(4);
    expect(dockerRow?.projectSlugs).toEqual([
      "aws-ci-cd-pipeline",
      "flowstock",
      "kubernetes-application-stack",
      "projeto-korp",
    ]);
  });

  it("handles empty catalogs and sanitizes invalid/duplicate filter inputs", () => {
    const emptyResult = queryProjects(
      [],
      createDefaultFilterState({ query: "docker" }),
      "pt-BR",
    );
    expect(emptyResult.items).toEqual([]);
    expect(emptyResult.total).toBe(0);
    expect(emptyResult.summary.totalProjects).toBe(0);

    const sanitized = sanitizeFilterState({
      query: "  trivy  ",
      layers: ["security", "security", "not-a-layer", 42],
      layerMatchMode: "invalid-mode",
      domains: ["fullstack-ops", "unknown", "fullstack-ops"],
      minMaturity: "invalid",
      roleTags: ["devsecops", "devsecops", "fake"],
      stackTerms: ["Docker", "docker", "  ", "FastAPI"],
      hasFullstackApiOnly: "yes",
      sortBy: "not-a-sort",
      sortDirection: "sideways",
    });

    expect(sanitized).toEqual({
      query: "trivy",
      layers: ["security"],
      layerMatchMode: "any",
      domains: ["fullstack-ops"],
      minMaturity: null,
      roleTags: ["devsecops"],
      stackTerms: ["Docker", "FastAPI"],
      hasFullstackApiOnly: false,
      sortBy: "relevance",
      sortDirection: "desc",
    });
  });

  it("round-trips filters through URLSearchParams deterministically", () => {
    const original = createDefaultFilterState({
      query: "terraform",
      layers: ["infra", "security"],
      layerMatchMode: "all",
      domains: ["cloud-iac"],
      minMaturity: "hardened",
      roleTags: ["cloud-infra"],
      stackTerms: ["AWS"],
      hasFullstackApiOnly: true,
      sortBy: "recency",
      sortDirection: "asc",
    });

    const params = serializeFiltersToSearchParams(original);
    const parsed = parseFiltersFromSearchParams(`?${params.toString()}`);
    expect(parsed).toEqual(original);

    const invalidParams = parseFiltersFromSearchParams(
      "?layers=bad,security,security&sort=invalid&dir=up&fullstack=1",
    );
    expect(invalidParams.layers).toEqual(["security"]);
    expect(invalidParams.sortBy).toBe("relevance");
    expect(invalidParams.sortDirection).toBe("desc");
    expect(invalidParams.hasFullstackApiOnly).toBe(true);
  });
});
