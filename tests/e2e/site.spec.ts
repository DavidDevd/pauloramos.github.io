import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const BASE = "/pauloramos.github.io";
const EMAIL = "davifd642@gmail.com";
const CASE_SLUGS = [
  "vds-telecom",
  "projeto-korp",
  "aws-multi-environment-iac",
  "aws-ci-cd-pipeline",
  "kubernetes-application-stack",
  "flowstock",
];

/** Serious accessibility violations, of the page or of one part of it. */
async function seriousViolations(page: Page, part?: string) {
  const axe = new AxeBuilder({ page }).withTags([
    "wcag2a",
    "wcag2aa",
    "wcag21a",
    "wcag21aa",
    "wcag22aa",
  ]);
  const { violations } = await (part ? axe.include(part) : axe).analyze();
  return violations
    .filter(({ impact }) => ["serious", "critical"].includes(impact ?? ""))
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`);
}

/** On small screens the header menu collapses behind a toggle button. */
async function openMenuIfCollapsed(page: Page) {
  const toggle = page.locator('button[aria-controls="rail-panel"]');
  if (await toggle.isVisible()) {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  }
}

test.describe("pages", () => {
  test("Portuguese home renders with the right language and identity", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    await page.goto("./");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page).toHaveTitle("Paulo Ramos | Desenvolvedor Fullstack");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Desenvolvedor Fullstack",
    );
    await expect(page.locator(".hd-stage")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("English home renders in English", async ({ page }) => {
    await page.goto("en/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Fullstack Developer",
    );
    await expect(page.locator(".hd-stage")).toBeVisible();
  });

  for (const slug of CASE_SLUGS) {
    test(`case study ${slug} renders in both languages`, async ({ page }) => {
      for (const prefix of ["", "en/"]) {
        const response = await page.goto(`${prefix}projects/${slug}/`);
        expect(response?.status()).toBe(200);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        for (const id of [
          "problem",
          "architecture",
          "decisions",
          "tradeoffs",
          "runbook",
          "production",
          "evidence",
        ]) {
          await expect(page.locator(`#${id}`)).toHaveCount(1);
        }
      }
    });
  }

  test("unknown paths get the bilingual 404 page", async ({ page }) => {
    const response = await page.goto("does-not-exist/");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Página não encontrada",
    );
    await expect(
      page.getByRole("link", { name: "Ir para o início" }),
    ).toHaveAttribute("href", `${BASE}/`);
  });
});

test.describe("navigation", () => {
  test("language switch keeps the page and stays inside the base path", async ({
    page,
  }) => {
    await page.goto("en/projects/flowstock/");
    await openMenuIfCollapsed(page);
    await page
      .getByRole("link", { name: "Ver portfólio em português" })
      .click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/projects/flowstock/$`));
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  });

  test("regression: Portuguese link never points at the account root", async ({
    page,
  }) => {
    await page.goto("en/");
    const href = await page.locator('a[hreflang="pt-BR"]').getAttribute("href");
    expect(href).toBe(`${BASE}/`);
  });

  test("case page back link returns to the home inside the base path", async ({
    page,
  }) => {
    await page.goto("projects/projeto-korp/");
    await openMenuIfCollapsed(page);
    await page.getByRole("link", { name: "Todos os estudos de caso" }).click();
    await expect(page).toHaveURL(new RegExp(`${BASE}/#projects$`));
  });

  test("every internal link and asset on every page resolves", async ({
    page,
    request,
  }) => {
    test.slow();
    const pages = [
      "./",
      "en/",
      ...CASE_SLUGS.flatMap((slug) => [
        `projects/${slug}/`,
        `en/projects/${slug}/`,
      ]),
    ];
    const targets = new Set<string>();
    for (const path of pages) {
      await page.goto(path);
      const hrefs = await page
        .locator(`a[href^="${BASE}/"], link[href^="${BASE}/"]`)
        .evaluateAll((elements) =>
          elements.map((element) => element.getAttribute("href") ?? ""),
        );
      hrefs.forEach((href) => targets.add(href.split("#")[0]));
    }
    expect(targets.size).toBeGreaterThan(10);
    for (const target of targets) {
      const response = await request.get(target);
      expect(response.status(), target).toBe(200);
    }
  });
});

test.describe("interactions", () => {
  test("laptop dive transitions into VDS Telecom, cycles projects and returns to studio", async ({
    page,
  }) => {
    await page.goto("./");
    await page.getByRole("button", { name: "projetos" }).click();
    await expect(page.locator(".hd-stage")).toHaveClass(/is-case/, {
      timeout: 5000,
    });
    await expect(page.locator(".hd-ticket h2")).toHaveText("VDS TELECOM");
    await expect(
      page.getByRole("link", { name: "Visitar site" }),
    ).toHaveAttribute("href", "https://vdstelecom.com.br/");
    await expect(page.locator(".hd-stage")).not.toHaveClass(/is-busy/, {
      timeout: 5000,
    });

    await page.locator(".hd-nav-case.next").click();
    await expect(page.locator(".hd-ticket h2")).toHaveText("FLOWSTOCK", {
      timeout: 5000,
    });
    await expect(page.locator(".hd-stage")).not.toHaveClass(/is-busy/, {
      timeout: 5000,
    });

    await page.getByRole("button", { name: "meu estúdio" }).click();
    await expect(page.locator(".hd-stage")).not.toHaveClass(/is-case/, {
      timeout: 5000,
    });
  });

  test("native scroll drives the laptop, in both directions", async ({
    page,
  }) => {
    await page.goto("./");
    const stage = page.locator(".hd-stage");
    const scrollToStep = (step: number) =>
      page.evaluate((target) => {
        const track = document.querySelector<HTMLElement>(".hd-track")!;
        const pinned = document.querySelector<HTMLElement>(".hd-stage")!;
        const distance = track.offsetHeight - pinned.offsetHeight;
        window.scrollTo({ top: (distance * target) / 6, behavior: "instant" });
      }, step);

    // Nobody sees the project screens from the portrait: they cost nothing.
    const screens = page.locator(".hd-screen");
    await expect(screens).toHaveCSS("content-visibility", "hidden");

    await scrollToStep(3);
    await expect(page.locator(".hd-ticket h2")).toHaveText("PROJETO KORP", {
      timeout: 8000,
    });
    await expect(stage).toHaveClass(/is-case/);
    await expect(screens).toHaveCSS("content-visibility", "visible");
    // The animated edges stay on the photo. Inherited, they would restyle every
    // element of every screen on every frame.
    const edgeOf = (selector: string) =>
      page
        .locator(selector)
        .evaluate((el) => getComputedStyle(el).getPropertyValue("--ms"));
    await expect.poll(() => edgeOf(".hd-caseplate")).toMatch(/^1\d\dpx$/);
    expect(await edgeOf(".hd-screen")).toBe("0px");

    await scrollToStep(0);
    await expect(stage).not.toHaveClass(/is-case/, { timeout: 8000 });
    await expect(screens).toHaveCSS("content-visibility", "hidden", {
      timeout: 8000,
    });
  });

  test("a #projects link opens on the first project", async ({ page }) => {
    await page.goto("./#projects");
    await expect(page.locator(".hd-stage")).toHaveClass(/is-case/, {
      timeout: 8000,
    });
    await expect(page.locator(".hd-ticket h2")).toHaveText("VDS TELECOM");
  });

  test("the index reaches every section of the home", async ({ page }) => {
    await page.goto("./");
    const toggle = page.getByRole("button", { name: "índice" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const links = page.locator("#studio-index a");
    await expect(links).toHaveCount(6);
    for (const href of await links.evaluateAll((all) =>
      all.map((link) => link.getAttribute("href") ?? ""),
    )) {
      await expect(page.locator(href)).toHaveCount(1);
    }
    await page.keyboard.press("Escape");
    await expect(page.locator("#studio-index")).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test("the stack shows its evidence from the DOM controls alone", async ({
    page,
  }) => {
    await page.goto("./");
    const stack = page.locator("#stack");
    const layer = stack.getByRole("button", { name: "Segurança" });
    await layer.click();
    await expect(layer).toHaveAttribute("aria-pressed", "true");
    await expect(
      stack.getByRole("heading", { name: "O que sustenta todo o resto" }),
    ).toBeVisible();
    await expect(stack.locator("dd a").first()).toHaveAttribute(
      "href",
      new RegExp(`^${BASE}/projects/`),
    );
  });

  test("the evidence table is only built when it is opened", async ({
    page,
  }) => {
    await page.goto("./");
    const evidence = page.locator("#evidence");
    await expect(evidence.locator("summary")).toBeVisible();
    await expect(evidence.locator("table")).toHaveCount(0);

    await evidence.locator("summary").click();
    await expect(
      evidence.getByRole("rowheader", { name: "Terraform", exact: true }),
    ).toBeVisible();
    expect(await seriousViolations(page, "#evidence")).toEqual([]);
  });

  test("the 3D stack is drawn off the page thread and can be clicked", async ({
    page,
  }) => {
    test.slow(); // CI compiles the shaders without a GPU.
    await page.goto("./");
    const stack = page.locator("#stack");
    const canvas = stack.locator("canvas");
    await stack
      .locator(".st-lab-canvas")
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await expect(stack.getByText("Arraste para girar")).toBeVisible({
      timeout: 40_000,
    });

    // A canvas handed to a worker refuses to give the page a context.
    const onPage = await canvas.evaluate((el: HTMLCanvasElement) => {
      try {
        el.getContext("2d");
        return true;
      } catch {
        return false;
      }
    });
    expect(onPage).toBe(false);

    const box = (await canvas.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.78);
    await expect(
      stack.getByRole("button", { name: "Frontend" }),
    ).toHaveAttribute("aria-pressed", "false", { timeout: 15_000 });
  });

  test("the badge flips from the keyboard", async ({ page, isMobile }) => {
    test.skip(isMobile, "small screens show a static badge");
    await page.goto("./");
    const badge = page.getByRole("button", { name: "Virar o crachá" });
    await badge.focus();
    await page.keyboard.press("Enter");
    await expect(badge).toHaveAttribute("aria-pressed", "true");
  });

  test("the paper tags never cover each other on small phones", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "wide screens have room to spare");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    const tags = page.locator(".st-nav > .hd-tag, .st-nav > .hd-lang");
    await expect(tags).toHaveCount(6);

    const expectTidyRow = async (letters: string) => {
      for (const width of [320, 340, 360]) {
        await page.setViewportSize({ width, height: 780 });
        const problems = await tags.evaluateAll((all) => {
          const boxes = all.map((el) => el.getBoundingClientRect());
          return all.flatMap((el, i) => {
            const a = boxes[i]!;
            const found = all
              .filter((_, j) => {
                const b = boxes[j]!;
                const apart =
                  a.right <= b.left ||
                  b.right <= a.left ||
                  a.bottom <= b.top ||
                  b.bottom <= a.top;
                return j > i && !apart;
              })
              .map((other) => `${el.textContent} covers ${other.textContent}`);
            return a.left < 0 || a.right > window.innerWidth
              ? [...found, `${el.textContent} leaves the screen`]
              : found;
          });
        });
        expect(problems, `${width}px wide, ${letters} letters`).toEqual([]);
      }
    };

    await expectTidyRow("normal");
    // The same text is not equally wide everywhere: Chrome on Linux rounds each
    // letter to a whole pixel. Wider letters reproduce that on any system.
    await page.addStyleTag({ content: ".hd-tag { letter-spacing: 0.03em }" });
    await expectTidyRow("wider");
  });

  test("contact details stay on one line on small phones", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "wide screens have room to spare");
    await page.goto("./");
    const values = page.locator(".st-contact-card li span:nth-of-type(2)");
    await expect(values).toHaveCount(4);
    for (const width of [320, 360, 390]) {
      await page.setViewportSize({ width, height: 780 });
      const lines = await values.evaluateAll((all) =>
        all.map((el) => {
          const text = document.createRange();
          text.selectNodeContents(el);
          const tops = [...text.getClientRects()].map((r) => Math.round(r.top));
          return new Set(tops).size;
        }),
      );
      expect(lines, `${width}px wide`).toEqual([1, 1, 1, 1]);
    }
  });

  test("the home never scrolls sideways", async ({ page }) => {
    await page.goto("./");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("architecture diagram explains the selected component", async ({
    page,
  }) => {
    await page.goto("projects/projeto-korp/");
    const section = page.locator("#architecture");
    const prometheus = section.getByRole("button", { name: /Prometheus/ });
    await prometheus.click();
    await expect(prometheus).toHaveAttribute("aria-pressed", "true");

    const detail = section.locator("figcaption");
    await expect(detail).toContainText("Scrape de /metrics a cada 5s");
    await expect(
      detail.getByRole("link", { name: /Abrir arquivo/ }),
    ).toHaveAttribute(
      "href",
      "https://github.com/DavidDevd/http-server-projeto-korp/blob/HEAD/prometheus/prometheus.yml",
    );
  });

  test("copy button in the contact section puts the email on the clipboard", async ({
    page,
    context,
    browserName,
  }) => {
    test.skip(
      browserName !== "chromium",
      "clipboard permissions are Chromium-only",
    );
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("./");
    await page.getByRole("link", { name: "falar sobre projeto" }).click();
    const contact = page.locator("#contact");
    await expect(contact).toBeInViewport();
    await contact.getByRole("button", { name: "Copiar" }).click();
    await expect(contact.getByRole("status")).toHaveText("Copiado");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      EMAIL,
    );
  });

  test("deploy record states honestly when it was a local build", async ({
    page,
  }) => {
    test.skip(Boolean(process.env.GITHUB_ACTIONS), "CI builds show real data");
    await page.goto("./");
    await page.getByRole("link", { name: "stack & bio" }).click();
    const record = page.locator("figure", {
      hasText: "Registro de deploy desta página",
    });
    await expect(record).toContainText("Build local, fora do CI");
    await expect(record.getByRole("link")).toHaveCount(0);
  });
});

test("deploy record links the exact commit and run that built the page", async ({
  page,
}) => {
  const sha = process.env.GITHUB_SHA;
  const repository = process.env.GITHUB_REPOSITORY;
  const runId = process.env.GITHUB_RUN_ID;
  test.skip(
    !process.env.GITHUB_ACTIONS || !sha,
    "only CI builds carry provenance",
  );
  const server = process.env.GITHUB_SERVER_URL ?? "https://github.com";

  await page.goto("./");
  await page.getByRole("link", { name: "stack & bio" }).click();
  const record = page.locator("figure", {
    hasText: "Registro de deploy desta página",
  });
  await expect(
    record.getByRole("link", { name: sha!.slice(0, 7) }),
  ).toHaveAttribute("href", `${server}/${repository}/commit/${sha}`);
  await expect(record.getByRole("link", { name: `#${runId}` })).toHaveAttribute(
    "href",
    `${server}/${repository}/actions/runs/${runId}`,
  );
  await expect(record).toContainText(
    process.env.GITHUB_EVENT_NAME === "pull_request"
      ? "Verificação de pull request, não publicado"
      : "Publicado no GitHub Pages",
  );
});

test.describe("accessibility", () => {
  for (const path of [
    "./",
    "en/",
    "projects/vds-telecom/",
    "projects/projeto-korp/",
    "en/projects/kubernetes-application-stack/",
    "does-not-exist/",
  ]) {
    test(`no serious axe violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      if (path === "./" || path === "en/") {
        await page.waitForTimeout(2200);
      }
      expect(await seriousViolations(page)).toEqual([]);
    });
  }
});

test.describe("AI dossier", () => {
  test("AI dossier labels plans, evidence and unmeasured evaluations", async ({
    page,
  }) => {
    await page.goto("projects/flowstock/");
    const profile = page.locator("#ai-profile");
    await expect(profile.locator("dt")).toHaveCount(5);
    await expect(
      profile.getByText(/Não há IA verificada em produção/),
    ).toBeVisible();
    await expect(
      profile.getByText(/Taxa de regressão.*Planejada/),
    ).toBeVisible();
    await expect(
      profile.getByText(/Fundamentação.*Não aplicável/),
    ).toBeVisible();
    await expect(profile.locator("strong")).toHaveCount(0);
    await expect(profile.locator("a").first()).toHaveAttribute(
      "href",
      /blob\/HEAD\/\.github\/workflows\/ci.yml$/,
    );
  });
});
