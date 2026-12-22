import type { CaseStudy } from "@/types";

/**
 * Real production web application built for VDSNET / VDS.NET
 * (https://vdstelecom.com.br/). Kept separate from the open-source GitHub
 * caseStudies array so public-repo evidence checks remain strict while this
 * production site links directly to its live verifiable routes.
 */
export const vdsTelecomCase: CaseStudy = {
  slug: "vds-telecom",
  shortTitle: "VDS.NET",
  title: {
    "pt-BR": "VDS.NET (VDS Telecom)",
    "en-US": "VDS.NET (VDS Telecom)",
  },
  tagline: {
    "pt-BR":
      "Site oficial em produção da provedora de internet fibra óptica VDS.NET, com catálogo dinâmico por cidade, consulta de cobertura por CEP e roteamento regional de atendimento.",
    "en-US":
      "Live production website for fiber ISP VDS.NET, featuring city-based plan switching, ZIP coverage checks and regional WhatsApp routing.",
  },
  category: {
    "pt-BR": "Produção Real · Fullstack Web · Telecom",
    "en-US": "Live Production · Fullstack Web · Telecom",
  },
  repository: "",
  liveUrl: "https://vdstelecom.com.br/",
  problem: {
    "pt-BR":
      "A provedora precisava de um canal digital rápido, confiável e adaptado à operação regional em três cidades da Bahia (Simões Filho, São Caetano e Camaçari), onde planos, valores e filas de atendimento variam por município e tipo de cliente.",
    "en-US":
      "The ISP needed a fast, reliable digital storefront tailored to regional operations across three cities in Bahia (Simões Filho, São Caetano and Camaçari), where fiber plans, pricing and support queues differ by municipality and customer segment.",
  },
  proves: {
    "pt-BR":
      "Entrega real de ponta a ponta em produção: arquitetura frontend moderna em Next.js e Tailwind CSS, modelagem de catálogo regional sem fricção, captura estruturada de cobertura e foco direto em conversão e performance.",
    "en-US":
      "Real end-to-end production delivery: modern Next.js and Tailwind CSS frontend architecture, frictionless regional catalog modeling, structured coverage lead capture and direct focus on conversion and performance.",
  },
  stack: [
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Geist Font",
    "Lucide Icons",
    "SEO / OpenGraph",
    "PWA Manifest",
  ],
  highlights: [
    {
      "pt-BR":
        "Em produção real no domínio `https://vdstelecom.com.br/`, atendendo clientes residenciais e corporativos em Simões Filho, São Caetano e Camaçari.",
      "en-US":
        "Live in production at `https://vdstelecom.com.br/`, serving residential and business customers across Simões Filho, São Caetano and Camaçari.",
    },
    {
      "pt-BR":
        "Seletor interativo de planos por cidade (de `100 MB` a `1 GB`) com atualização dinâmica de preços, destaques recomendados e deep-link direto para `/cobertura?cidade=...&plano=...`.",
      "en-US":
        "Interactive city-based plan selector (from `100 MB` to `1 GB`) dynamically updating pricing, recommended tiers and direct deep-links to `/cobertura?cidade=...&plano=...`.",
    },
    {
      "pt-BR":
        "Formulário completo de consulta de disponibilidade em `/cobertura` com CEP, cidade, bairro, rua, número, complemento, plano de interesse e consentimento de privacidade.",
      "en-US":
        "Complete availability check flow at `/cobertura` capturing ZIP code, city, neighborhood, street, number, plan of interest and privacy consent.",
    },
    {
      "pt-BR":
        "Roteamento contextual de atendimento via WhatsApp (`wa.me`) separando equipes de Simões Filho, São Caetano, Camaçari, Empresas e Soluções Digitais.",
      "en-US":
        "Context-aware WhatsApp (`wa.me`) routing separating queues for Simões Filho, São Caetano, Camaçari, Business and Digital Solutions.",
    },
    {
      "pt-BR":
        "Base técnica de performance e SEO construída com Next.js App Router, fontes `Geist` e `Geist Mono` otimizadas, `/opengraph-image`, Twitter Card e `/manifest.webmanifest`.",
      "en-US":
        "Performance and SEO foundation built with Next.js App Router, preloaded `Geist` and `Geist Mono` fonts, `/opengraph-image`, Twitter Card and `/manifest.webmanifest`.",
    },
  ],
  diagram: {
    width: 800,
    height: 400,
    nodes: [
      {
        id: "visitor",
        label: "Cliente Web",
        sublabel: "Desktop & Mobile",
        kind: "edge",
        x: 95,
        y: 200,
        detail: {
          "pt-BR":
            "Acesso responsivo via HTTPS em `vdstelecom.com.br`, com navegação mobile otimizada e carrossel de planos em telas menores.",
          "en-US":
            "Responsive HTTPS access at `vdstelecom.com.br`, with mobile-first navigation and touch plan carousel on smaller screens.",
        },
        evidence: "https://vdstelecom.com.br/",
      },
      {
        id: "nextjs",
        label: "Next.js App",
        sublabel: "App Router · Tailwind",
        kind: "app",
        x: 295,
        y: 200,
        detail: {
          "pt-BR":
            "Aplicação React/TypeScript com App Router, otimização de imagens (`/_next/image`), fontes `Geist` pré-carregadas e tema dark esmeralda de alto contraste.",
          "en-US":
            "React/TypeScript application using App Router, image optimization (`/_next/image`), preloaded `Geist` fonts and high-contrast dark emerald UI.",
        },
        evidence: "https://vdstelecom.com.br/",
      },
      {
        id: "plans",
        label: "Planos por Cidade",
        sublabel: "3 municípios",
        kind: "data",
        x: 525,
        y: 95,
        detail: {
          "pt-BR":
            "Abas interativas para Simões Filho, São Caetano e Camaçari atualizando velocidades, preços, benefícios e parâmetros de contratação sem recarregar a página.",
          "en-US":
            "Interactive tabs for Simões Filho, São Caetano and Camaçari updating speeds, pricing, perks and hiring parameters without full page reloads.",
        },
        evidence: "https://vdstelecom.com.br/#planos",
      },
      {
        id: "coverage",
        label: "Cobertura / CEP",
        sublabel: "/cobertura",
        kind: "automation",
        x: 525,
        y: 205,
        detail: {
          "pt-BR":
            "Fluxo dedicado para verificação de viabilidade técnica FTTH recebendo cidade e plano pré-selecionados via query string.",
          "en-US":
            "Dedicated FTTH feasibility check flow receiving pre-selected city and plan parameters through URL query strings.",
        },
        evidence: "https://vdstelecom.com.br/cobertura",
      },
      {
        id: "solutions",
        label: "Soluções Digitais",
        sublabel: "/solucoes-digitais",
        kind: "app",
        x: 525,
        y: 315,
        detail: {
          "pt-BR":
            "Unidade complementar de sites, aplicativos, sistemas corporativos e monitoramento, com rota dedicada para escopo de projeto.",
          "en-US":
            "Complementary digital services unit covering websites, apps, business systems and monitoring, with a dedicated project-scoping route.",
        },
        evidence: "https://vdstelecom.com.br/solucoes-digitais",
      },
      {
        id: "whatsapp",
        label: "Atendimento Regional",
        sublabel: "WhatsApp · 4 filas",
        kind: "delivery",
        x: 715,
        y: 155,
        detail: {
          "pt-BR":
            "Links `wa.me` com contexto pré-preenchido direcionando cada cidade e segmento diretamente ao time comercial ou técnico correto.",
          "en-US":
            "Pre-filled `wa.me` links routing each city and business segment straight to the appropriate commercial or technical queue.",
        },
      },
      {
        id: "seo",
        label: "SEO & PWA",
        sublabel: "OG · Manifest",
        kind: "cloud",
        x: 715,
        y: 295,
        detail: {
          "pt-BR":
            "Metadados OpenGraph (`/opengraph-image`), Twitter Card (`summary_large_image`) e manifesto web (`/manifest.webmanifest`).",
          "en-US":
            "OpenGraph metadata (`/opengraph-image`), Twitter Card (`summary_large_image`) and web app manifest (`/manifest.webmanifest`).",
        },
        evidence: "https://vdstelecom.com.br/manifest.webmanifest",
      },
    ],
    edges: [
      { from: "visitor", to: "nextjs", label: "HTTPS" },
      { from: "nextjs", to: "plans" },
      { from: "nextjs", to: "coverage", label: "?cidade&plano" },
      { from: "nextjs", to: "solutions" },
      { from: "plans", to: "whatsapp", label: "wa.me" },
      { from: "coverage", to: "whatsapp" },
      { from: "solutions", to: "whatsapp", dashed: true },
      { from: "nextjs", to: "seo", dashed: true },
    ],
  },
  decisions: [
    {
      title: {
        "pt-BR": "Catálogo segmentado por cidade em abas com deep-link",
        "en-US": "City-segmented plan tabs with query-string deep-links",
      },
      context: {
        "pt-BR":
          "Simões Filho, São Caetano e Camaçari possuem grades de velocidade, preços e benefícios comerciais distintos.",
        "en-US":
          "Simões Filho, São Caetano and Camaçari have distinct speed tiers, pricing and promotional perks.",
      },
      decision: {
        "pt-BR":
          "Exibir um seletor de cidade direto na seção de planos e propagar a escolha via `/cobertura?cidade=...&plano=...` até o formulário de viabilidade.",
        "en-US":
          "Render a city switcher directly in the plans section and propagate the selection via `/cobertura?cidade=...&plano=...` into the feasibility form.",
      },
      alternatives: {
        "pt-BR":
          "Listar todos os planos misturados em uma grade longa ou criar três sites separados por cidade.",
        "en-US":
          "List every plan mixed in one long grid or maintain three separate websites per city.",
      },
      consequence: {
        "pt-BR":
          "Reduz atrito na escolha do cliente e evita que leads caiam no plano ou na fila comercial errada.",
        "en-US":
          "Reduces friction during plan selection and prevents leads from landing on the wrong tier or regional sales queue.",
      },
    },
    {
      title: {
        "pt-BR":
          "Next.js App Router + Tailwind CSS em tema dark de alto contraste",
        "en-US": "Next.js App Router + Tailwind CSS with high-contrast dark UI",
      },
      context: {
        "pt-BR":
          "Grande parte do tráfego de provedores regionais vem de dispositivos móveis e precisa carregar rápido com clareza visual de planos e CTAs.",
        "en-US":
          "Most regional ISP traffic comes from mobile devices and needs fast loads with clear visual hierarchy for plans and CTAs.",
      },
      decision: {
        "pt-BR":
          "Adotar Next.js com pré-carregamento de fontes `Geist`, assets otimizados e hierarquia escura com acento verde da marca (`#2BD46B`).",
        "en-US":
          "Use Next.js with preloaded `Geist` fonts, optimized image assets and a dark surface hierarchy paired with the brand emerald accent (`#2BD46B`).",
      },
      alternatives: {
        "pt-BR":
          "Template genérico em construtor visual pesado com múltiplos plugins de terceiros.",
        "en-US":
          "Generic heavy visual-builder template loaded with third-party plugins.",
      },
      consequence: {
        "pt-BR":
          "Controle total sobre semântica, responsividade, roteamento de URLs e evolução futura para integrações de API.",
        "en-US":
          "Full control over semantics, responsiveness, URL routing and future evolution toward API integrations.",
      },
    },
    {
      title: {
        "pt-BR": "Roteamento regional de WhatsApp sem intermediários",
        "en-US": "Direct regional WhatsApp routing without intermediaries",
      },
      context: {
        "pt-BR":
          "O canal principal de fechamento comercial na operação local é o WhatsApp, mas com números diferentes por município e frente de negócio.",
        "en-US":
          "WhatsApp is the primary conversion channel for local operations, but each municipality and service line operates a distinct number.",
      },
      decision: {
        "pt-BR":
          "Mapear cada cidade e seção (Residencial, Empresas e Soluções Digitais) para seu respectivo canal `wa.me` com mensagem contextualizada.",
        "en-US":
          "Map each city and section (Residential, Business and Digital Solutions) to its dedicated `wa.me` channel with contextualized messages.",
      },
      alternatives: {
        "pt-BR":
          "Usar um único número genérico para todas as cidades e exigir triagem manual inicial.",
        "en-US":
          "Use a single generic phone number for all cities and require manual first-line triage.",
      },
      consequence: {
        "pt-BR":
          "Atendimento mais rápido na ponta certa; requer manter o mapa de números sincronizado quando a operação muda.",
        "en-US":
          "Faster routing to the right team; requires keeping the phone mapping updated whenever operations change.",
      },
    },
  ],
  tradeoffs: [
    {
      "pt-BR":
        "Código-fonte proprietário privado: por ser o site comercial da empresa onde trabalho, o repositório não é público. A verificação pública é feita diretamente no site em produção (`https://vdstelecom.com.br/`).",
      "en-US":
        "Private proprietary source code: because this is the live commercial website for my employer, the repository is private. Public verification happens directly against the live production site (`https://vdstelecom.com.br/`).",
    },
    {
      "pt-BR":
        "Vitrine focada em aquisição e cobertura: não inclui portal de faturamento/Central do Assinante nesta superfície pública, mantendo a separação entre vitrine comercial e ERP de telecom.",
      "en-US":
        "Acquisition and coverage focus: does not embed a subscriber billing portal on this public marketing surface, keeping separation between storefront and telecom ERP.",
    },
    {
      "pt-BR":
        "Consulta de cobertura sob demanda: a viabilidade final de porta FTTH depende da validação de campo/CTO da provedora, por isso o fluxo coleta endereço completo com CEP em vez de prometer instalação automática.",
      "en-US":
        "On-demand coverage verification: final FTTH port availability depends on field/CTO validation, so the flow collects full address and ZIP instead of promising instant automated provisioning.",
    },
  ],
  failureModes: [
    {
      symptom: {
        "pt-BR":
          "Cliente seleciona um plano de Camaçari mas cai no atendimento de outra cidade.",
        "en-US":
          "Customer selects a Camaçari plan but lands in another city's support queue.",
      },
      cause: {
        "pt-BR":
          "Parâmetro `cidade` divergente entre o catálogo de planos e o mapa de números WhatsApp.",
        "en-US":
          "Mismatched `cidade` parameter between the plans catalog and the WhatsApp number mapping.",
      },
      diagnose: {
        "pt-BR":
          "Alternar as abas em `#planos` e inspecionar o `href` gerado nos CTAs e o query param em `/cobertura?cidade=...&plano=...`.",
        "en-US":
          "Switch tabs under `#planos` and inspect the generated CTA `href` and query parameters on `/cobertura?cidade=...&plano=...`.",
      },
      fix: {
        "pt-BR":
          "Centralizar cidades, grades de planos e telefones em uma única fonte de verdade tipada em TypeScript.",
        "en-US":
          "Centralize cities, plan tiers and phone numbers in a single typed TypeScript source of truth.",
      },
    },
    {
      symptom: {
        "pt-BR":
          "Link compartilhado no WhatsApp ou redes sociais sem imagem de pré-visualização.",
        "en-US":
          "Shared link on WhatsApp or social feeds renders without a preview image.",
      },
      cause: {
        "pt-BR":
          "Cache de crawler ou falha na rota de geração `/opengraph-image`.",
        "en-US":
          "Social crawler cache or failure in the `/opengraph-image` generation route.",
      },
      diagnose: {
        "pt-BR":
          "Validar HTTP 200 em `https://vdstelecom.com.br/opengraph-image` e conferir as tags `og:image` no HTML inicial.",
        "en-US":
          "Verify HTTP 200 on `https://vdstelecom.com.br/opengraph-image` and inspect `og:image` meta tags in initial HTML.",
      },
      fix: {
        "pt-BR":
          "Garantir headers de cache adequados e revalidar metadados na pipeline de deploy.",
        "en-US":
          "Ensure proper cache headers and revalidate metadata in the deployment pipeline.",
      },
    },
  ],
  productionNext: [
    {
      "pt-BR":
        "Integrar busca automática de logradouro via API de CEP com validação de polígonos de cobertura FTTH em tempo real.",
      "en-US":
        "Integrate automated ZIP address lookup with real-time FTTH coverage polygon validation.",
    },
    {
      "pt-BR":
        "Adicionar dados estruturados JSON-LD (`LocalBusiness` / `InternetServiceProvider`) para reforçar SEO local nos três municípios.",
      "en-US":
        "Add `LocalBusiness` / `InternetServiceProvider` JSON-LD structured data to strengthen local SEO across all three cities.",
    },
    {
      "pt-BR":
        "Conectar telemetria de conversão e monitoramento sintético de uptime/Core Web Vitals nas rotas críticas (`/` e `/cobertura`).",
      "en-US":
        "Connect conversion telemetry and synthetic uptime/Core Web Vitals checks on critical routes (`/` and `/cobertura`).",
    },
  ],
  evidence: [
    {
      label: {
        "pt-BR": "Site oficial em produção (Home e Planos por cidade)",
        "en-US": "Live production website (Home and City Plans)",
      },
      path: "https://vdstelecom.com.br/",
    },
    {
      label: {
        "pt-BR": "Fluxo interativo de consulta de cobertura por CEP",
        "en-US": "Interactive ZIP coverage availability flow",
      },
      path: "https://vdstelecom.com.br/cobertura",
    },
    {
      label: {
        "pt-BR": "Página de Soluções Digitais",
        "en-US": "Digital Solutions page",
      },
      path: "https://vdstelecom.com.br/solucoes-digitais",
    },
    {
      label: {
        "pt-BR": "Manifesto Web (PWA / metadados)",
        "en-US": "Web App Manifest (PWA / metadata)",
      },
      path: "https://vdstelecom.com.br/manifest.webmanifest",
    },
  ],
};
