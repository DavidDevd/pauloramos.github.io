#!/usr/bin/env node
/**
 * Post-build verification gate for the GitHub Pages static export (`out/`).
 *
 * Ensures every expected route, asset, manifest and JSON Schema is present and
 * scans emitted text files for accidental secret leaks before deployment.
 *
 * Usage:
 *   node scripts/verify-static-export.mjs [outDir]
 */
import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";

const outDir = resolve(process.argv[2] ?? "out");

const BASE_REQUIRED_FILES = [
  "index.html",
  "en/index.html",
  "404.html",
  "sitemap.xml",
  "robots.txt",
  ".nojekyll",
  "og.png",
  "curriculo.pdf",
  "resume.pdf",
  "data/portfolio.json",
  "data/portfolio.schema.json",
];

const TEXT_EXTENSIONS = new Set([
  ".html",
  ".js",
  ".mjs",
  ".css",
  ".json",
  ".xml",
  ".txt",
]);

const SECRET_PATTERNS = [
  { name: "AWS Access Key ID", regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "GitHub Classic PAT", regex: /\bghp_[A-Za-z0-9]{36}\b/ },
  {
    name: "GitHub Fine-Grained PAT",
    regex: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
  },
  {
    name: "Private Key Block",
    regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/,
  },
  { name: "Slack Token", regex: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/ },
];

async function existsAsFile(filePath) {
  try {
    return (await stat(filePath)).isFile();
  } catch {
    return false;
  }
}

async function* walkFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walkFiles(fullPath);
    } else if (entry.isFile()) {
      yield fullPath;
    }
  }
}

const failures = [];

for (const relPath of BASE_REQUIRED_FILES) {
  if (!(await existsAsFile(join(outDir, relPath)))) {
    failures.push(`Missing required static export file: ${relPath}`);
  }
}

let manifest = null;
const manifestPath = join(outDir, "data/portfolio.json");
if (await existsAsFile(manifestPath)) {
  try {
    const raw = await readFile(manifestPath, "utf8");
    manifest = JSON.parse(raw);
    if (manifest.schemaVersion !== "1.0.0") {
      failures.push(
        `Unexpected portfolio.json schemaVersion: ${String(manifest.schemaVersion)}`,
      );
    }
    if (!Array.isArray(manifest.projects) || manifest.projects.length === 0) {
      failures.push("portfolio.json must include at least one project.");
    } else {
      if (!manifest.summary?.aiSummary) {
        failures.push("portfolio.json is missing summary.aiSummary.");
      }
      for (const project of manifest.projects) {
        const ptRoute = `projects/${project.slug}/index.html`;
        const enRoute = `en/projects/${project.slug}/index.html`;
        if (!(await existsAsFile(join(outDir, ptRoute)))) {
          failures.push(`Missing PT case route: ${ptRoute}`);
        }
        if (!(await existsAsFile(join(outDir, enRoute)))) {
          failures.push(`Missing EN case route: ${enRoute}`);
        }
      }
    }
  } catch (error) {
    failures.push(
      `Invalid JSON in data/portfolio.json: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

const schemaPath = join(outDir, "data/portfolio.schema.json");
if (await existsAsFile(schemaPath)) {
  try {
    const parsedSchema = JSON.parse(await readFile(schemaPath, "utf8"));
    if (
      !parsedSchema.$schema ||
      !parsedSchema.$defs?.Project ||
      !parsedSchema.$defs?.AICapabilityProfile
    ) {
      failures.push(
        "data/portfolio.schema.json is missing required schema defs.",
      );
    }
  } catch (error) {
    failures.push(
      `Invalid JSON in data/portfolio.schema.json: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

let scannedFiles = 0;
if (await existsAsFile(join(outDir, "index.html"))) {
  for await (const filePath of walkFiles(outDir)) {
    if (!TEXT_EXTENSIONS.has(extname(filePath).toLowerCase())) continue;
    scannedFiles += 1;
    const content = await readFile(filePath, "utf8");
    const rel = relative(outDir, filePath).replaceAll("\\", "/");
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.regex.test(content)) {
        failures.push(
          `Potential secret leak (${pattern.name}) found in ${rel}`,
        );
      }
    }
  }
}

if (failures.length > 0) {
  console.error("Static export verification failed:");
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}

const manifestDigest = createHash("sha256")
  .update(await readFile(manifestPath))
  .digest("hex")
  .slice(0, 12);

console.log(
  `Static export verified (${outDir}): ${manifest?.projects?.length ?? 0} projects, ${scannedFiles} text artifacts scanned, 0 secret leaks, manifest sha256:${manifestDigest}.`,
);
