import { profile } from "@/data/profile";
import type { Locale, SeoData } from "@/types";

const domain = "daviddevd.github.io/pauloramos.github.io";
const url = process.env.NEXT_PUBLIC_SITE_URL ?? `https://${domain}`;

const titles: Record<Locale, string> = {
  "pt-BR": `${profile.name} | Desenvolvedor Fullstack`,
  "en-US": `${profile.name} | Fullstack Developer`,
};

const descriptions: Record<Locale, string> = {
  "pt-BR":
    "Paulo Ramos, Desenvolvedor Fullstack com domínio em DevOps, Cloud e IA Aplicada. Aplicações web de ponta a ponta, APIs escaláveis, arquitetura limpa, Azure/AWS, Kubernetes, Terraform e LLMOps verificáveis.",
  "en-US":
    "Paulo Ramos, Fullstack Developer with DevOps, Cloud and Applied AI depth. End-to-end web applications, scalable APIs, clean architecture, Azure/AWS, Kubernetes, Terraform and verifiable LLMOps.",
};

const sharedKeywords = [
  "Paulo Ramos",
  "Fullstack Developer",
  "Desenvolvedor Fullstack",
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
  "AI Engineering",
  "RAG",
  "LLM Agents",
  "LLMOps",
];

function seoFor(locale: Locale): SeoData {
  const title = titles[locale];
  const description = descriptions[locale];
  return {
    title,
    titleTemplate: `%s | ${profile.name}`,
    description,
    keywords:
      locale === "pt-BR"
        ? [
            ...sharedKeywords,
            "Arquitetura Limpa",
            "Engenharia de IA",
            "Observabilidade",
          ]
        : [
            ...sharedKeywords,
            "Clean Architecture",
            "Applied AI",
            "Observability",
          ],
    canonicalPath: locale === "pt-BR" ? "/" : "/en/",
    openGraph: {
      title,
      description,
      type: "website",
      locale,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export const siteConfig = {
  name: profile.name,
  role: profile.role,
  domain,
  url,
  ogImage: `${url}/og.png`,
  repository: "https://github.com/DavidDevd/pauloramos.github.io",
  seoByLocale: {
    "pt-BR": seoFor("pt-BR"),
    "en-US": seoFor("en-US"),
  } satisfies Record<Locale, SeoData>,
} as const;
