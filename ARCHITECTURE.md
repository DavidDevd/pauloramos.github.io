# Architecture

## Rendering and routing

Next.js 15 App Router with `output: "export"`. Every page is static HTML.

- **One root layout per locale.** `src/app/(pt)/layout.tsx` renders
  `<html lang="pt-BR">` and `src/app/(en)/en/layout.tsx` renders
  `<html lang="en-US">`, so the language is correct in the static HTML
  without client-side patching. Both delegate to
  `components/layout/root-document.tsx`.
- **404.** With multiple root layouts, `app/global-not-found.tsx`
  (`experimental.globalNotFound`) provides one bilingual 404 page, which
  GitHub Pages serves for any unknown path.
- **Case studies** are generated with `generateStaticParams` and
  `dynamicParams = false`.

## Base path: one source of truth

The site is a GitHub Pages _project_ site served under `/pauloramos.github.io`.
`next.config.ts` derives `basePath` from `GITHUB_PAGES=true` and exposes the
same value to client code as `NEXT_PUBLIC_BASE_PATH` through `env`. Client
links therefore cannot drift from what Next uses. `withBasePath` and
`localizePathname` in `src/i18n/config.ts` build every internal href, and
unit tests cover them with and without a base path.

Metadata URLs (canonical, hreflang, Open Graph) are absolute: a root-relative
`/` resolved against `metadataBase` would point at the account root.

## Content model

- `LocalizedText = Record<Locale, string>` is used for every bilingual
  string, so a missing translation is a type error rather than a
  half-translated page.
- `src/data/case-studies.ts` holds the five cases: problem, what it proves,
  highlights, an architecture diagram (nodes, edges, evidence paths),
  decisions (context, decision, alternatives, consequence), trade-offs,
  failure modes (symptom, cause, diagnosis, fix), next steps and evidence.
- Inline code in content uses backticks and is rendered by `RichText`.
- `tests/unit/content.test.ts` enforces: no placeholders, both languages
  present, identical PT/EN structure, balanced code markup, valid diagram
  edges, minimum case-study depth, and a published resume file.

## Decoupled Fullstack + DevOps domain layer

- `src/domain/` (`types.ts`, `schema.ts`, `query.ts`, `store.ts`) is
  framework-agnostic and has zero React/Next/UI imports.
- `src/data/projects.ts` maps the five verified repositories into structured
  `Project` entities separating `fullstack` metadata (architecture pattern,
  APIs, databases, auth, state, tests) from `devops` metadata (maturity, CI/CD,
  IaC, containers/orchestration, identity/OIDC, observability, supply chain,
  networking), structured `ArchitectureTradeoff[]`, `DeploymentProof`,
  verified-only `MetricsSnapshot` and `CaseStudyRef`.
- `src/lib/portfolio-service.ts` provides layered TTL caching (memory +
  sessionStorage) with runtime schema validation and deterministic fallback to
  the bundled catalog. No page uses it or the reducer in `store.ts` today: the
  searchable catalog they served was removed, because the laptop on the home
  already shows every project. Both are kept with their unit tests.
- `scripts/export-portfolio-data.mjs` idempotently generates and drift-checks
  `public/data/portfolio.json` and `public/data/portfolio.schema.json`.
- `scripts/verify-static-export.mjs` verifies the built `out/` artifact (all
  routes, assets, manifests and a secret-leak scan) before GitHub Pages upload.

## Build provenance

`src/lib/build-info.ts` reads `GITHUB_ACTIONS`, `GITHUB_SHA`,
`GITHUB_RUN_ID`, `GITHUB_REPOSITORY` and `GITHUB_REF_NAME` at build time.
Values are validated by pattern before they become links; anything
malformed falls back to "local build". The deploy record in the journey section and the
footer render it. In CI, an E2E test asserts the record links the commit and
run that produced the page.

## Client JavaScript

Case studies are server components rendered at build time, with small client
islands: the architecture diagram, the email copy button, the tenure counter.
The home adds the laptop stage, the badge, the paper tags, the 3D stack and
the contact phone. three.js is the only 3D or animation dependency and is
never part of the initial load.

## Home stage and 3D

- `laptop-dive.tsx` pins a stage inside a tall track. `lib/scroll-steps.ts`
  maps the scroll position to a step: 0 is the portrait, 1 to 6 are projects.
  The component plays the transition to that step, so buttons, arrow keys,
  swipes and `#projects` links only have to move the scroll position.
- The six project screens are in the page from the start, but the browser skips
  them (`content-visibility`) until the camera moves towards the laptop. The
  custom properties animated with the camera are registered as not inherited.
  Inherited, they restyled every element of those screens on every frame.
- `three/stack-scene.ts` is plain three.js, with no React and no DOM. It runs in
  `stack-worker.ts` on an `OffscreenCanvas`, because compiling its shaders blocks
  a thread for up to a second. `stack-client.ts` creates the canvas, draws the
  lettering (only the page has the fonts), forwards the pointer and falls back
  to the page thread in browsers without worker WebGL.
- The stack is lit by plain lights, not a reflection map. Generating one kept the
  graphics card busy long enough to make the page stutter, worker or not.
- It is loaded on the first pause in scrolling near the section, so a visitor who
  jumps past it never pays for it. It draws only while visible and lowers its
  own quality on slow devices. Without a GPU it draws single
  frames, on demand.
- The technologies and repositories in the stack come from
  `buildCapabilityMatrix(projectsCatalog)`; nothing is typed by hand there.

## Delivery

See the README for the pipeline. `ci.yml` is a reusable workflow used by pull
requests and by `deploy.yml`, which only deploys the artifact CI uploaded.
