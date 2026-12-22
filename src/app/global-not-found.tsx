import type { Metadata } from "next";

import { anton, interTight, plexMono } from "@/app/fonts";
import { profile } from "@/data/profile";
import { withBasePath } from "@/i18n/config";
import { cn } from "@/lib/utils";

import "@/styles/globals.css";

export const metadata: Metadata = {
  title: `404 | ${profile.name}`,
  robots: { index: false, follow: true },
};

const linkClass =
  "inline-flex h-11 items-center rounded-sm px-5 text-sm font-bold transition-all";

/** GitHub Pages serves this for any unknown path, in either language. */
export default function GlobalNotFound() {
  return (
    <html
      lang="pt-BR"
      className={cn(interTight.variable, anton.variable, plexMono.variable)}
    >
      <body>
        <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center px-6 py-16">
          <p className="inline-flex w-fit items-center gap-2 rounded-sm border border-line-strong bg-surface px-3 py-1 font-mono text-xs uppercase tracking-[0.14em] text-signal">
            {"HTTP 404 // NOT FOUND"}
          </p>
          <h1 className="mt-5 font-anton text-5xl tracking-tight text-white sm:text-6xl">
            Página não encontrada
          </h1>
          <p lang="en-US" className="mt-2 font-mono text-lg text-signal">
            Page not found
          </p>
          <p className="mt-6 max-w-prose text-muted">
            O endereço pode ter mudado. Os projetos e estudos de caso continuam
            disponíveis na página inicial.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={withBasePath("/")}
              className={cn(
                linkClass,
                "bg-white text-[#0d0f0e] shadow-gp-signal hover:bg-[#cfeee0]",
              )}
            >
              Ir para o início
            </a>
            <a
              href={withBasePath("/en/")}
              lang="en-US"
              className={cn(
                linkClass,
                "border border-line-strong bg-surface text-fg hover:border-signal hover:bg-raised",
              )}
            >
              Go to the English home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
