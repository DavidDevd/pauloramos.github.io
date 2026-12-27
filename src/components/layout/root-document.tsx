import { anton, caveatBrush, interTight, plexMono } from "@/app/fonts";
import { DocumentShell } from "@/components/layout/document-shell";
import { siteConfig } from "@/config/site";
import { profile } from "@/data/profile";
import { getBuildInfo } from "@/lib/build-info";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types";

import "@/styles/globals.css";
import "@/styles/studio.css";

const skipLabel: Record<Locale, string> = {
  "pt-BR": "Pular para o conteúdo",
  "en-US": "Skip to content",
};

function personJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.roleByLocale[locale],
    url: `${siteConfig.url}${locale === "en-US" ? "/en/" : "/"}`,
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location.locality,
      addressRegion: profile.location.region,
      addressCountry: profile.location.country,
    },
    sameAs: [profile.github, profile.linkedin],
    knowsAbout: [
      "Fullstack Development",
      "TypeScript",
      "JavaScript",
      "React",
      "Next.js",
      "Python",
      "FastAPI",
      "Java",
      "PostgreSQL",
      "MySQL",
      "DevOps",
      "Microsoft Azure",
      "AWS",
      "Docker",
      "Kubernetes",
      "Terraform",
      "CI/CD",
      "Linux",
      "Observability",
      "LLM Agents",
      "RAG",
      "Guardrails",
      "LLMOps",
    ],
  };
}

type RootDocumentProps = {
  locale: Locale;
  children: React.ReactNode;
};

/**
 * The <html> shell shared by the Portuguese and English root layouts. Each
 * locale has its own root layout so `lang` is correct in the static HTML.
 */
export function RootDocument({ locale, children }: RootDocumentProps) {
  const build = getBuildInfo();

  return (
    <html
      lang={locale}
      className={cn(
        interTight.variable,
        caveatBrush.variable,
        anton.variable,
        plexMono.variable,
      )}
    >
      <body>
        <a
          href="#main"
          className="fixed left-4 top-4 z-50 -translate-y-24 rounded-md bg-white px-4 py-2 font-semibold text-[#0d0f0e] shadow-md transition-transform focus:translate-y-0"
        >
          {skipLabel[locale]}
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            // Escape "<" so no string can close the script element.
            __html: JSON.stringify(personJsonLd(locale)).replace(
              /</g,
              "\\u003c",
            ),
          }}
        />
        <DocumentShell locale={locale} build={build}>
          {children}
        </DocumentShell>
      </body>
    </html>
  );
}
