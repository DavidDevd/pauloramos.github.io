import { describe, expect, it } from "vitest";

import { caseStudies } from "@/data/case-studies";
import {
  assertValidProjectsCatalog,
  buildPortfolioManifest,
  projectsCatalog,
} from "@/data/projects";
import {
  isValidProject,
  normalizeProjectCatalog,
  PORTFOLIO_JSON_SCHEMA,
  validateProject,
  validateProjectCatalog,
} from "@/domain/schema";

describe("domain schema and catalog integrity", () => {
  it("validates the bundled Fullstack + DevOps catalog with zero issues", () => {
    const result = validateProjectCatalog(projectsCatalog);
    expect(result.ok).toBe(true);
    expect(result.issues).toEqual([]);
    expect(assertValidProjectsCatalog()).toHaveLength(caseStudies.length);
  });

  it("keeps every project strictly aligned with its case study route and counts", () => {
    const caseMap = new Map(caseStudies.map((item) => [item.slug, item]));
    for (const project of projectsCatalog) {
      const target = caseMap.get(project.slug);
      expect(target, project.slug).toBeDefined();
      expect(project.caseStudyRef.slug).toBe(project.slug);
      expect(project.caseStudyRef.paths["pt-BR"]).toBe(
        `/projects/${project.slug}/`,
      );
      expect(project.caseStudyRef.paths["en-US"]).toBe(
        `/en/projects/${project.slug}/`,
      );
      expect(project.caseStudyRef.decisionCount).toBe(target!.decisions.length);
      expect(project.caseStudyRef.failureModeCount).toBe(
        target!.failureModes.length,
      );
      expect(project.caseStudyRef.evidenceCount).toBe(target!.evidence.length);
    }
  });

  it("builds a complete manifest matching the JSON Schema contract", () => {
    const manifest = buildPortfolioManifest();
    expect(manifest.schemaVersion).toBe("1.0.0");
    expect(manifest.positioning.targetTrack).toBe("fullstack-devops");
    expect(manifest.projects).toHaveLength(5);
    expect(manifest.summary.totalProjects).toBe(5);
    expect(manifest.summary.matchingProjects).toBe(5);
    expect(PORTFOLIO_JSON_SCHEMA.$schema).toContain("2020-12");
    expect(PORTFOLIO_JSON_SCHEMA.$defs.Project.required).toContain(
      "deploymentProof",
    );
  });

  it("rejects malformed projects, em dashes, placeholders and broken paths", () => {
    const sample = structuredClone(projectsCatalog[0]);
    const invalid = {
      ...sample,
      slug: "Invalid Slug!",
      updatedAt: "2026/04",
      complexityScore: 9,
      roleFitScore: 150,
      repository: "http://example.com/not-github",
      title: { "pt-BR": "TODO \u2014 broken `code", "en-US": "" },
      deploymentProof: {
        ...sample.deploymentProof,
        ciWorkflowPath: "../secret.yml",
        evidenceUrl: "http://insecure.local",
      },
      caseStudyRef: {
        ...sample.caseStudyRef,
        slug: "mismatch",
      },
    };

    expect(isValidProject(invalid)).toBe(false);
    const result = validateProject(invalid);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const codes = new Set(result.issues.map((issue) => issue.code));
      expect(codes.has("INVALID_SLUG")).toBe(true);
      expect(codes.has("INVALID_YEAR_MONTH")).toBe(true);
      expect(codes.has("INVALID_COMPLEXITY")).toBe(true);
      expect(codes.has("INVALID_ROLE_FIT_SCORE")).toBe(true);
      expect(codes.has("PLACEHOLDER_TEXT")).toBe(true);
      expect(codes.has("EM_DASH_DISALLOWED")).toBe(true);
      expect(codes.has("UNBALANCED_CODE_MARKUP")).toBe(true);
      expect(codes.has("EMPTY_TRANSLATION")).toBe(true);
      expect(codes.has("INVALID_PATH")).toBe(true);
      expect(codes.has("SLUG_MISMATCH")).toBe(true);
    }
  });

  it("rejects duplicate slugs and duplicate IDs in a catalog", () => {
    const duplicateCatalog = [projectsCatalog[0], projectsCatalog[0]];
    const result = validateProjectCatalog(duplicateCatalog);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const codes = result.issues.map((issue) => issue.code);
      expect(codes).toContain("DUPLICATE_ID");
      expect(codes).toContain("DUPLICATE_SLUG");
    }
  });

  it("normalizes partial/duplicate payloads and falls back deterministically on total failure", () => {
    const mixed = [
      projectsCatalog[0],
      projectsCatalog[0],
      { slug: "broken" },
      projectsCatalog[1],
    ];
    const normalized = normalizeProjectCatalog(mixed, projectsCatalog);
    expect(normalized.fallbackUsed).toBe(false);
    expect(normalized.projects.map((item) => item.slug)).toEqual([
      projectsCatalog[0].slug,
      projectsCatalog[1].slug,
    ]);
    expect(normalized.droppedCount).toBe(2);

    const brokenPayload = normalizeProjectCatalog(
      "not-an-array",
      projectsCatalog,
    );
    expect(brokenPayload.fallbackUsed).toBe(true);
    expect(brokenPayload.projects).toEqual(projectsCatalog);

    const allBrokenItems = normalizeProjectCatalog(
      [{ slug: "bad-1" }, { slug: "bad-2" }],
      projectsCatalog,
    );
    expect(allBrokenItems.fallbackUsed).toBe(true);
    expect(allBrokenItems.projects).toEqual(projectsCatalog);
  });
});
