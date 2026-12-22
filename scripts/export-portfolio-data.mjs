#!/usr/bin/env node
/**
 * Idempotent static data & JSON Schema generator for the Fullstack + DevOps
 * portfolio catalog.
 *
 * Uses the repository's direct `typescript` devDependency to load the domain
 * modules in memory (respecting pnpm strict node_modules layout, with zero
 * temporary files), validates the dataset against the strict schema contract,
 * and writes deterministic JSON:
 *   - public/data/portfolio.json
 *   - public/data/portfolio.schema.json
 *
 * Usage:
 *   node scripts/export-portfolio-data.mjs          # generate / update files
 *   node scripts/export-portfolio-data.mjs --check  # CI drift check (no writes)
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import vm from "node:vm";

import prettier from "prettier";
import ts from "typescript";

const checkOnly = process.argv.includes("--check");
const rootDir = resolve(process.cwd());
const srcDir = resolve(rootDir, "src");

function resolveTsFile(specifier, fromFile) {
  let candidateBase = null;
  if (specifier.startsWith("@/")) {
    candidateBase = resolve(srcDir, specifier.slice(2));
  } else if (specifier.startsWith(".")) {
    candidateBase = resolve(dirname(fromFile), specifier);
  } else {
    return null;
  }

  const candidates = [
    candidateBase,
    `${candidateBase}.ts`,
    resolve(candidateBase, "index.ts"),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate) && candidate.endsWith(".ts")) {
      return candidate;
    }
  }
  throw new Error(
    `Unable to resolve TypeScript module "${specifier}" from ${fromFile}`,
  );
}

function createTsLoader() {
  const cache = new Map();

  function loadModule(filePath) {
    const normalized = resolve(filePath);
    if (cache.has(normalized)) {
      return cache.get(normalized).exports;
    }

    const source = readFileSync(normalized, "utf8");
    const { outputText } = ts.transpileModule(source, {
      fileName: normalized,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
        isolatedModules: true,
      },
    });

    const mod = { exports: {} };
    cache.set(normalized, mod);

    const nodeRequire = createRequire(normalized);
    const localRequire = (specifier) => {
      const resolvedTs = resolveTsFile(specifier, normalized);
      if (resolvedTs) {
        return loadModule(resolvedTs);
      }
      return nodeRequire(specifier);
    };

    const wrapper = `(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`;
    const fn = vm.runInThisContext(wrapper, { filename: normalized });
    fn(mod.exports, localRequire, mod, normalized, dirname(normalized));

    return mod.exports;
  }

  return { loadModule };
}

function sha256(content) {
  return createHash("sha256")
    .update(content, "utf8")
    .digest("hex")
    .slice(0, 12);
}

async function syncFile(relativePath, expectedContent) {
  const fullPath = resolve(rootDir, relativePath);
  let currentContent = null;
  try {
    currentContent = await readFile(fullPath, "utf8");
  } catch {
    currentContent = null;
  }

  // Normalize CRLF vs LF when comparing across Windows and Linux runners.
  const normalizedCurrent =
    currentContent === null ? null : currentContent.replace(/\r\n/g, "\n");

  if (normalizedCurrent === expectedContent) {
    console.log(
      `[ok] ${relativePath} (${expectedContent.length} bytes, sha256:${sha256(expectedContent)})`,
    );
    return true;
  }

  if (checkOnly) {
    console.error(
      `[drift] ${relativePath} is missing or out of date. Run "pnpm data:generate" and commit the updated artifact.`,
    );
    return false;
  }

  await mkdir(dirname(fullPath), { recursive: true });
  await writeFile(fullPath, expectedContent, "utf8");
  console.log(
    `[written] ${relativePath} (${expectedContent.length} bytes, sha256:${sha256(expectedContent)})`,
  );
  return true;
}

const loader = createTsLoader();
const { buildPortfolioManifest } = loader.loadModule(
  resolve(srcDir, "data/projects.ts"),
);
const { PORTFOLIO_JSON_SCHEMA } = loader.loadModule(
  resolve(srcDir, "domain/schema.ts"),
);

async function formatJson(relativePath, value) {
  const fullPath = resolve(rootDir, relativePath);
  const config = (await prettier.resolveConfig(fullPath)) ?? {};
  return prettier.format(JSON.stringify(value), {
    ...config,
    filepath: fullPath,
  });
}

const manifest = buildPortfolioManifest();
const manifestJson = await formatJson("public/data/portfolio.json", manifest);
const schemaJson = await formatJson(
  "public/data/portfolio.schema.json",
  PORTFOLIO_JSON_SCHEMA,
);

const okManifest = await syncFile("public/data/portfolio.json", manifestJson);
const okSchema = await syncFile(
  "public/data/portfolio.schema.json",
  schemaJson,
);

if (!okManifest || !okSchema) {
  process.exit(1);
}
