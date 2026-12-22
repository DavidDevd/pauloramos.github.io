#!/usr/bin/env node
/**
 * Renders the Open Graph card (public/og.png, 1200x630) shown when the site
 * is shared on LinkedIn, Slack or WhatsApp. Re-run after changing identity
 * copy: node scripts/og-image.mjs
 */
import { resolve } from "node:path";

import { chromium } from "@playwright/test";

const output = resolve("public/og.png");

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Caveat+Brush&family=Inter+Tight:wght@500;600;700;900&display=block" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    background: linear-gradient(180deg, #0c3523 0%, #14503a 58%, #7fb79d 100%);
    color: #fff;
    font-family: "Inter Tight", sans-serif;
    padding: 58px 72px;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .top { display: flex; gap: 16px; }
  .tag {
    background: #fff; color: #0d0f0e; font-weight: 700; font-size: 18px;
    padding: 8px 18px; box-shadow: 0 3px 0 rgba(0,0,0,.22);
  }
  .hero { position: relative; margin-top: 12px; }
  .wm {
    font-size: 138px; font-weight: 900; line-height: 0.92; letter-spacing: -0.04em;
    background: linear-gradient(180deg, #ffffff 0%, #f1f5f3 55%, rgba(215,230,222,0.35) 100%);
    -webkit-background-clip: text; color: transparent;
  }
  .script {
    font-family: "Caveat Brush", cursive; font-size: 62px; color: #fff;
    transform: rotate(-6deg); display: inline-block; margin-top: -18px; margin-left: 16px;
    text-shadow: 0 3px 16px rgba(0,0,0,.25);
  }
  .bottom { display: flex; align-items: flex-end; justify-content: space-between; gap: 40px; }
  .sub { font-size: 26px; font-weight: 500; color: rgba(255,255,255,0.92); max-width: 620px; line-height: 1.3; }
  .ticket {
    position: relative; background: #fff; color: #0d0f0e; width: 360px; padding: 26px 32px 20px 38px;
    border-radius: 3px; box-shadow: 0 18px 36px rgba(0,0,0,.3);
  }
  .hole { position: absolute; width: 16px; height: 16px; border-radius: 50%; background: #11402c; }
  .tl { left: 10px; top: 10px; } .tr { right: 10px; top: 10px; }
  .bl { left: 10px; bottom: 10px; } .br { right: 10px; bottom: 10px; }
  .ticket h2 { font-family: Anton, sans-serif; font-size: 40px; font-weight: 400; line-height: 1; }
  .row { text-align: right; font-size: 13px; font-weight: 700; padding: 5px 0 3px; border-bottom: 1.5px dotted #2a2a2a; }
</style>
</head>
<body>
  <div class="top">
    <span class="tag">meu estúdio</span>
    <span class="tag">projetos</span>
    <span class="tag">stack &amp; bio</span>
  </div>
  <div class="hero">
    <div class="wm">PAULO RAMOS</div>
    <div class="script">full-stack dev</div>
  </div>
  <div class="bottom">
    <p class="sub">Desenvolvedor Fullstack construindo produtos ponta a ponta com DevOps, Cloud e IA Aplicada.</p>
    <div class="ticket">
      <span class="hole tl"></span><span class="hole tr"></span>
      <span class="hole bl"></span><span class="hole br"></span>
      <h2>FULLSTACK DEV</h2>
      <div class="row">REACT · TYPESCRIPT · FASTAPI</div>
      <div class="row">AWS · DOCKER · KUBERNETES</div>
      <div class="row">AI AGENTS · RAG · 2026</div>
    </div>
  </div>
</body>
</html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: output });
  console.log(output);
} finally {
  await browser.close();
}
