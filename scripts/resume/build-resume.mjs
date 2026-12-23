#!/usr/bin/env node
/**
 * Resume as code: renders scripts/resume/resume-data.mjs to A4 PDFs with
 * selectable text, clickable links and Deep Emerald Studio editorial design
 * (ATS friendly, single column, strict 1-page A4 fit).
 *
 *   pnpm resume   ->  public/curriculo.pdf (pt-BR) and public/resume.pdf (en-US)
 */
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { resumes } from "./resume-data.mjs";

const escape = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function render(resume) {
  const { contact, sections } = resume;
  const list = (items) =>
    `<ul>${items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>`;

  const { links, linkLabels } = contact;
  const directRowHtml = [
    `<span>${escape(contact.phone)}</span>`,
    `<a href="mailto:${escape(contact.email)}">${escape(contact.email)}</a>`,
    `<a href="${escape(links.linkedin.href)}" target="_blank" rel="noreferrer">${escape(links.linkedin.label)}</a>`,
  ].join('<span class="sep">·</span>');

  const proofLinksRowHtml = [
    `<span class="link-key">${escape(linkLabels.portfolio)}:</span> <a href="${escape(links.portfolio.href)}" target="_blank" rel="noreferrer">${escape(links.portfolio.label)}</a>`,
    `<span class="link-key">${escape(linkLabels.github)}:</span> <a href="${escape(links.github.href)}" target="_blank" rel="noreferrer">${escape(links.github.label)}</a>`,
    `<span class="link-key">${escape(linkLabels.live)}:</span> <a href="${escape(links.live.href)}" target="_blank" rel="noreferrer">${escape(links.live.label)}</a>`,
  ].join('<span class="sep">·</span>');

  const proofHtml = resume.proofStrip
    .map(
      (item) => `<div class="proof-cell">
        <div class="proof-val">${escape(item.value)}</div>
        <div class="proof-lbl">${escape(item.label)}</div>
      </div>`,
    )
    .join("");

  return `<!doctype html>
<html lang="${resume.lang}">
<head>
<meta charset="utf-8">
<title>${escape(contact.name)} — ${escape(resume.title)}</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 210mm;
    background: #ffffff;
    color: #141917;
    font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
    font-size: 8.15pt;
    line-height: 1.32;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .accent-bar {
    height: 4.5pt;
    width: 100%;
    background: linear-gradient(90deg, #0b2f20 0%, #16543a 65%, #2e7d5b 100%);
  }
  .page {
    padding: 8.5mm 12.5mm 8mm 12.5mm;
  }
  header {
    padding-bottom: 5.5pt;
    border-bottom: 1.2pt solid #0b2f20;
  }
  .header-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10pt;
  }
  h1 {
    font-size: 17.5pt;
    font-weight: 800;
    letter-spacing: -0.025em;
    color: #0b2f20;
    line-height: 1.08;
  }
  .loc {
    font-size: 7.7pt;
    font-weight: 600;
    color: #2f4a3d;
    white-space: nowrap;
  }
  .title {
    margin-top: 2.2pt;
    font-size: 9.3pt;
    font-weight: 700;
    color: #145339;
    letter-spacing: 0.01em;
  }
  .stack-line {
    margin-top: 1.8pt;
    font-size: 7.45pt;
    font-weight: 500;
    color: #465750;
  }
  .contact-row {
    margin-top: 3pt;
    font-size: 7.55pt;
    color: #2c3833;
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 3.5pt;
  }
  .contact-row + .contact-row {
    margin-top: 1.8pt;
  }
  .link-key {
    color: #465750;
    font-weight: 600;
  }
  .contact-row a {
    color: #0b2f20;
    font-weight: 600;
    text-decoration: none;
    border-bottom: 0.5pt solid #8cb9a4;
  }
  .sep {
    color: #8aa397;
    margin: 0 1.5pt;
  }

  .summary-text {
    margin-top: 5pt;
    color: #1e2623;
    text-align: left;
  }

  .proof-strip {
    margin-top: 5.5pt;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 5pt;
    background: #f2f8f5;
    border: 0.75pt solid #cce2d7;
    border-left: 2.5pt solid #0b2f20;
    border-radius: 3pt;
    padding: 4.5pt 7pt;
  }
  .proof-cell {
    border-right: 0.6pt solid #d4e6dd;
    padding-right: 5pt;
  }
  .proof-cell:last-child {
    border-right: none;
    padding-right: 0;
  }
  .proof-val {
    font-size: 8.1pt;
    font-weight: 800;
    color: #0b2f20;
    letter-spacing: -0.01em;
  }
  .proof-lbl {
    font-size: 6.9pt;
    color: #41594e;
    margin-top: 0.5pt;
  }

  h2 {
    margin: 6.5pt 0 3.2pt;
    font-size: 8.2pt;
    font-weight: 800;
    text-transform: uppercase;
    letter-spacing: 0.085em;
    color: #0b2f20;
    padding-bottom: 1.8pt;
    border-bottom: 0.75pt solid #c8ddd3;
    display: flex;
    align-items: center;
    gap: 5pt;
  }
  h2::before {
    content: "";
    display: inline-block;
    width: 3pt;
    height: 7.5pt;
    background: #0b2f20;
    border-radius: 1pt;
  }

  .item {
    margin-top: 3.6pt;
    break-inside: avoid;
  }
  .item:first-of-type {
    margin-top: 1.5pt;
  }
  .item-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8pt;
  }
  .item-title {
    font-size: 8.45pt;
    font-weight: 700;
    color: #0d1411;
  }
  .item-role {
    font-weight: 600;
    color: #145339;
  }
  .item-tag {
    font-size: 7.5pt;
    font-weight: 600;
    color: #1a5a40;
    background: #edf6f1;
    border: 0.5pt solid #cde2d7;
    border-radius: 2pt;
    padding: 0.4pt 4pt;
    margin-left: 4pt;
  }
  .item-link {
    font-size: 7.3pt;
    font-weight: 600;
    color: #145339;
    text-decoration: none;
    white-space: nowrap;
  }
  .meta {
    font-size: 7.5pt;
    font-weight: 600;
    color: #485b52;
    white-space: nowrap;
  }
  .item-stack {
    font-size: 7.25pt;
    color: #4b5e55;
    margin-top: 0.6pt;
    font-family: Consolas, "SFMono-Regular", monospace;
  }

  ul {
    margin: 1.8pt 0 0 11.5pt;
  }
  li {
    margin-bottom: 1.2pt;
    color: #1e2623;
  }
  li::marker {
    color: #1a5a40;
  }

  .skills-grid {
    display: grid;
    grid-template-columns: 20.5% 79.5%;
    row-gap: 2pt;
    column-gap: 6pt;
    margin-top: 1.5pt;
  }
  .skills-grid dt {
    font-weight: 700;
    color: #0b2f20;
    font-size: 7.8pt;
  }
  .skills-grid dd {
    color: #1e2623;
    font-size: 7.85pt;
  }

  .edu-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8pt;
    margin-top: 1.8pt;
  }
  .cert-line {
    margin-top: 2.8pt;
    font-size: 7.65pt;
    color: #27342e;
  }
  .lang-line {
    margin-top: 1.5pt;
    font-size: 7.65pt;
    color: #0b2f20;
    font-weight: 600;
  }
</style>
</head>
<body>
  <div class="accent-bar"></div>
  <div class="page">
    <header>
      <div class="header-top">
        <h1>${escape(contact.name)}</h1>
        <span class="loc">${escape(contact.location)}</span>
      </div>
      <p class="title">${escape(resume.title)}</p>
      <p class="stack-line">${escape(resume.stackLine)}</p>
      <div class="contact-row">${directRowHtml}</div>
      <div class="contact-row">${proofLinksRowHtml}</div>
    </header>

    <p class="summary-text">${escape(resume.summary)}</p>

    <div class="proof-strip">${proofHtml}</div>

    <h2>${escape(sections.experience)}</h2>
    ${resume.experience
      .map(
        (job) => `<div class="item">
          <div class="item-head">
            <p class="item-title">${escape(job.company)} <span class="sep">—</span> <span class="item-role">${escape(job.role)}</span></p>
            <p class="meta">${escape(job.period)} · ${escape(job.place)}</p>
          </div>
          ${list(job.bullets)}
        </div>`,
      )
      .join("")}

    <h2>${escape(sections.projects)}</h2>
    ${resume.projects
      .map(
        (project) => `<div class="item">
          <div class="item-head">
            <p class="item-title">${escape(project.name)}<span class="item-tag">${escape(project.tag)}</span></p>
            <a class="item-link" href="${escape(project.link.href)}" target="_blank" rel="noreferrer">${escape(project.link.label)} ↗</a>
          </div>
          <p class="item-stack">${escape(project.stack)}</p>
          ${list(project.bullets)}
        </div>`,
      )
      .join("")}

    <h2>${escape(sections.skills)}</h2>
    <dl class="skills-grid">
      ${resume.skills
        .map(
          ([area, items]) =>
            `<dt>${escape(area)}</dt><dd>${escape(items)}</dd>`,
        )
        .join("")}
    </dl>

    <h2>${escape(sections.education)}</h2>
    ${resume.education
      .map(
        ([course, school, status]) =>
          `<div class="edu-row"><p><strong>${escape(course)}</strong> · ${escape(school)}</p><p class="meta">${escape(status)}</p></div>`,
      )
      .join("")}
    <p class="cert-line">${escape(resume.certifications)}</p>
    <p class="lang-line">${escape(resume.languages)}</p>
  </div>
</body>
</html>`;
}

function findLocalBrowser() {
  const candidates = [
    process.env.CHROME,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  return candidates.find((candidate) => existsSync(candidate));
}

async function renderWithPlaywright() {
  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch();
  try {
    for (const resume of Object.values(resumes)) {
      const page = await browser.newPage();
      await page.setContent(render(resume), { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const output = resolve(resume.file);
      const pdf = await page.pdf({
        path: output,
        format: "A4",
        printBackground: true,
        preferCSSPageSize: true,
      });
      reportPages(resume, output, pdf);
      if (resume.rootCopy) {
        copyFileSync(output, resolve(resume.rootCopy));
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

function renderWithLocalBrowser(binaryPath) {
  for (const resume of Object.values(resumes)) {
    const stamp = `${resume.lang}-${Date.now()}`;
    const htmlFile = join(tmpdir(), `paulo-resume-${stamp}.html`);
    const profileDir = join(tmpdir(), `paulo-resume-chrome-${stamp}`);
    const output = resolve(resume.file);
    writeFileSync(htmlFile, render(resume), "utf8");
    try {
      execFileSync(
        binaryPath,
        [
          "--headless=new",
          "--disable-gpu",
          "--no-first-run",
          "--no-default-browser-check",
          `--user-data-dir=${profileDir}`,
          "--no-pdf-header-footer",
          `--print-to-pdf=${output}`,
          pathToFileURL(htmlFile).href,
        ],
        { stdio: "pipe" },
      );
      const pdf = readFileSync(output);
      reportPages(resume, output, pdf);
      if (resume.rootCopy) {
        copyFileSync(output, resolve(resume.rootCopy));
      }
    } finally {
      if (existsSync(htmlFile)) {
        unlinkSync(htmlFile);
      }
    }
  }
}

function reportPages(resume, output, pdf) {
  const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? [])
    .length;
  console.log(`${output}: ${pages} page${pages === 1 ? "" : "s"}`);
  if (pages > 1) {
    console.warn(`  warning: ${resume.lang} resume spills onto ${pages} pages`);
  }
}

try {
  await renderWithPlaywright();
} catch (error) {
  const localBrowser = findLocalBrowser();
  if (!localBrowser) {
    throw error;
  }
  renderWithLocalBrowser(localBrowser);
}
