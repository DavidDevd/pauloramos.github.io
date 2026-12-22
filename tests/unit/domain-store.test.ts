import { describe, expect, it } from "vitest";

import { projectsCatalog } from "@/data/projects";
import {
  createInitialPortfolioState,
  portfolioReducer,
  selectActiveFilterCount,
  selectCapabilityMatrix,
  selectFeaturedProject,
  selectHasActiveFilters,
  selectLayerDistribution,
  selectSelectedProject,
  selectStatus,
  selectVisibleProjects,
} from "@/domain/store";

describe("portfolio domain store and selectors", () => {
  it("handles idle, loading, success, empty and error lifecycle states", () => {
    const idle = createInitialPortfolioState({ locale: "pt-BR" });
    expect(selectStatus(idle)).toBe("idle");
    expect(selectVisibleProjects(idle)).toEqual([]);

    const loading = portfolioReducer(idle, { type: "LOAD_START" });
    expect(selectStatus(loading)).toBe("loading");

    const errored = portfolioReducer(loading, {
      type: "LOAD_ERROR",
      error: {
        code: "FETCH_FAILED",
        message: "Offline",
        recoverable: true,
      },
    });
    expect(selectStatus(errored)).toBe("error");
    expect(errored.error?.code).toBe("FETCH_FAILED");

    const recoveredWithFallback = portfolioReducer(loading, {
      type: "LOAD_ERROR",
      error: {
        code: "TIMEOUT",
        message: "Timed out",
        recoverable: true,
      },
      fallbackProjects: projectsCatalog,
    });
    expect(selectStatus(recoveredWithFallback)).toBe("success");
    expect(recoveredWithFallback.fallbackUsed).toBe(true);
    expect(recoveredWithFallback.error?.code).toBe("TIMEOUT");
    expect(selectVisibleProjects(recoveredWithFallback)).toHaveLength(5);

    const empty = portfolioReducer(recoveredWithFallback, {
      type: "SET_QUERY",
      query: "nonexistent-keyword-xyz",
    });
    expect(selectStatus(empty)).toBe("empty");
    expect(selectVisibleProjects(empty)).toEqual([]);
  });

  it("updates filters, recomputes summaries, and resets stale selection", () => {
    let state = createInitialPortfolioState({
      locale: "pt-BR",
      initialProjects: projectsCatalog,
      selectedSlug: "aws-multi-environment-iac",
    });

    expect(selectSelectedProject(state)?.slug).toBe(
      "aws-multi-environment-iac",
    );
    expect(selectFeaturedProject(state)?.slug).toBe("flowstock");
    expect(selectHasActiveFilters(state)).toBe(false);

    state = portfolioReducer(state, {
      type: "TOGGLE_LAYER",
      layer: "frontend",
    });
    expect(selectVisibleProjects(state).map((item) => item.slug)).toEqual([
      "flowstock",
    ]);
    expect(selectSelectedProject(state)).toBeNull();
    expect(selectActiveFilterCount(state)).toBe(1);
    expect(selectLayerDistribution(state).frontend).toBe(1);
    expect(selectLayerDistribution(state).infra).toBe(1);
    expect(selectCapabilityMatrix(state).length).toBeGreaterThan(5);

    // Toggling same layer off restores all projects
    state = portfolioReducer(state, {
      type: "TOGGLE_LAYER",
      layer: "frontend",
    });
    expect(selectVisibleProjects(state)).toHaveLength(5);
    expect(selectActiveFilterCount(state)).toBe(0);

    state = portfolioReducer(state, {
      type: "SET_SORT",
      sortBy: "title",
    });
    expect(state.filters.sortDirection).toBe("asc");

    state = portfolioReducer(state, {
      type: "TOGGLE_STACK_TERM",
      term: "PostgreSQL",
    });
    state = portfolioReducer(state, {
      type: "SET_FULLSTACK_API_ONLY",
      enabled: true,
    });
    expect(selectActiveFilterCount(state)).toBe(2);
    expect(selectVisibleProjects(state).map((item) => item.slug)).toEqual([
      "flowstock",
      "kubernetes-application-stack",
    ]);

    state = portfolioReducer(state, { type: "RESET_FILTERS" });
    expect(selectActiveFilterCount(state)).toBe(0);
    expect(selectVisibleProjects(state)).toHaveLength(5);
  });
});
