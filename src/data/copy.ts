import type { StackLayer } from "@/domain";
import type { Locale } from "@/types";

export type CaseSlug =
  | "projeto-korp"
  | "aws-multi-environment-iac"
  | "aws-ci-cd-pipeline"
  | "kubernetes-application-stack"
  | "flowstock";

export type StackEvidence = {
  readonly name: string;
  /** Case studies that use the tool, or "experience" for the N2 role. */
  readonly proof: readonly (CaseSlug | "experience")[];
};

export type PillarAccent = "signal" | "pulse" | "glitch";

export type EngineeringPillar = {
  readonly code: string;
  readonly badge: string;
  readonly title: string;
  readonly accent: PillarAccent;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly stack: readonly string[];
  readonly proof: CaseSlug;
  readonly proofAnchor?: string;
};

export type HomeCopy = {
  readonly rail: {
    readonly status: string;
    readonly statusBadge: string;
    readonly contact: string;
    readonly cta: string;
  };
  readonly hero: {
    readonly eyebrow: string;
    readonly headlinePrefix: string;
    readonly headlineAccent: string;
    readonly headlineSuffix: string;
    readonly lede: string;
    readonly primaryCta: string;
    readonly githubCta: string;
    readonly contactCta: string;
    readonly resumeCta: string;
    readonly pillars: readonly {
      readonly label: string;
      readonly tag: string;
      readonly accent: PillarAccent;
    }[];
    readonly record: {
      readonly title: string;
      readonly commit: string;
      readonly branch: string;
      readonly builtAt: string;
      readonly run: string;
      readonly published: string;
      readonly checkOnly: string;
      readonly ciNote: string;
      readonly localTitle: string;
      readonly localNote: string;
      readonly gates: readonly string[];
    };
  };
  readonly projects: {
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly diagramHint: string;
    readonly read: string;
    readonly repository: string;
    readonly problem: string;
    readonly proves: string;
    readonly architectureLabel: string;
    readonly emptyTitle: string;
    readonly emptyHint: string;
  };
  readonly pillars: {
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly proofLabel: string;
    readonly items: readonly EngineeringPillar[];
  };
  readonly principles: {
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly proofLabel: string;
    readonly items: readonly {
      readonly title: string;
      readonly text: string;
      readonly proof: CaseSlug;
    }[];
  };
  readonly stack: {
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly caption: string;
    readonly toolColumn: string;
    readonly experienceColumn: string;
    readonly used: string;
    readonly groups: readonly {
      readonly name: string;
      readonly items: readonly StackEvidence[];
    }[];
  };
  readonly journey: {
    readonly eyebrow: string;
    readonly title: string;
    readonly description: string;
    readonly experienceTitle: string;
    readonly since: string;
    readonly educationTitle: string;
    readonly transparency: string;
  };
  readonly contact: {
    readonly eyebrow: string;
    readonly title: string;
    readonly text: string;
    readonly availability: string;
    readonly email: string;
    readonly copy: string;
    readonly copied: string;
    readonly copyFailed: string;
    readonly whatsapp: string;
    readonly linkedin: string;
    readonly github: string;
    readonly resume: string;
    readonly resumeFile: string;
  };
  /** Section index behind the "índice" paper tag. */
  readonly index: {
    readonly label: string;
    readonly items: readonly {
      readonly id: string;
      readonly label: string;
      readonly hint: string;
    }[];
  };
  readonly lab: {
    readonly title: string;
    readonly description: string;
    readonly hint: string;
    readonly repositories: (count: number) => string;
    readonly layers: Record<
      StackLayer,
      { readonly name: string; readonly role: string }
    >;
  };
  readonly footer: {
    readonly build: string;
    readonly localBuild: string;
    readonly source: string;
  };
};

const stackGroups = (labels: {
  application: string;
  cloud: string;
  containers: string;
  delivery: string;
  observability: string;
  operations: string;
  networks: string;
}): HomeCopy["stack"]["groups"] => [
  {
    name: labels.application,
    items: [
      {
        name: "Python, FastAPI",
        proof: [
          "aws-ci-cd-pipeline",
          "kubernetes-application-stack",
          "flowstock",
        ],
      },
      { name: "TypeScript, React", proof: ["flowstock"] },
      { name: "Go", proof: ["projeto-korp"] },
      {
        name: "PostgreSQL",
        proof: ["kubernetes-application-stack", "flowstock"],
      },
    ],
  },
  {
    name: labels.cloud,
    items: [
      {
        name: "AWS",
        proof: ["aws-multi-environment-iac", "aws-ci-cd-pipeline"],
      },
      { name: "Terraform", proof: ["aws-multi-environment-iac"] },
      { name: "Ansible", proof: ["projeto-korp"] },
    ],
  },
  {
    name: labels.containers,
    items: [
      {
        name: "Docker",
        proof: [
          "projeto-korp",
          "aws-ci-cd-pipeline",
          "kubernetes-application-stack",
          "flowstock",
        ],
      },
      { name: "Docker Compose", proof: ["projeto-korp", "flowstock"] },
      { name: "Kubernetes", proof: ["kubernetes-application-stack"] },
    ],
  },
  {
    name: labels.delivery,
    items: [
      { name: "GitHub Actions", proof: ["aws-ci-cd-pipeline", "flowstock"] },
      { name: "OIDC", proof: ["aws-ci-cd-pipeline"] },
      { name: "Trivy, SBOM", proof: ["flowstock"] },
    ],
  },
  {
    name: labels.observability,
    items: [
      { name: "Prometheus", proof: ["projeto-korp", "flowstock"] },
      { name: "Grafana", proof: ["projeto-korp", "flowstock"] },
      { name: "CloudWatch", proof: ["aws-multi-environment-iac"] },
    ],
  },
  {
    name: labels.operations,
    items: [
      { name: labels.networks, proof: ["experience"] },
      { name: "Troubleshooting", proof: ["experience"] },
      { name: "NGINX, Caddy", proof: ["projeto-korp", "flowstock"] },
    ],
  },
];

export const homeCopy: Record<Locale, HomeCopy> = {
  "pt-BR": {
    rail: {
      status: "Disponível para projetos e posições Fullstack",
      statusBadge: "ONLINE // FULLSTACK",
      contact: "Contato",
      cta: "Falar comigo",
    },
    hero: {
      eyebrow: "DISPONÍVEL // FULLSTACK · CLOUD · IA APLICADA",
      headlinePrefix: "Desenvolvedor ",
      headlineAccent: "Fullstack",
      headlineSuffix:
        " que constrói produtos ponta a ponta, do código à nuvem e IA.",
      lede: "Projeto e desenvolvo aplicações web, APIs escaláveis e bancos de dados relacionais com arquitetura limpa. Como diferenciais, levo o software até produção com DevOps/Cloud (AWS, Azure, Docker, Kubernetes, Terraform) e engenharia de IA aplicada (Agentes, RAG, Guardrails e LLMOps). Tudo público e verificável.",
      primaryCta: "Explorar projetos",
      githubCta: "GitHub",
      contactCta: "Contato",
      resumeCta: "Currículo PDF",
      pillars: [
        {
          label: "Fullstack Engineering",
          tag: "CORE",
          accent: "signal",
        },
        {
          label: "DevOps & Cloud",
          tag: "PROD",
          accent: "pulse",
        },
        {
          label: "AI & LLMOps",
          tag: "APPLIED",
          accent: "glitch",
        },
      ],
      record: {
        title: "Registro de deploy desta página",
        commit: "Commit",
        branch: "Branch",
        builtAt: "Build",
        run: "Execução",
        published: "Publicado no GitHub Pages",
        checkOnly: "Verificação de pull request, não publicado",
        ciNote:
          "Todo deploy deste site passa por estes gates. Se um falhar, nada é publicado.",
        localTitle: "Build local, fora do CI",
        localNote:
          "No site publicado, este registro mostra o commit e a execução do GitHub Actions que geraram a página.",
        gates: [
          "Lint",
          "Typecheck",
          "Formatação",
          "Testes unitários",
          "Build estático",
          "E2E e acessibilidade",
          "Lighthouse",
        ],
      },
    },
    projects: {
      eyebrow: "01 // VITRINE INTERATIVA",
      title: "Projetos & Estudos de Caso",
      description:
        "Cinco sistemas públicos e auditáveis conectando engenharia Fullstack, Cloud/DevOps e arquitetura de IA planejada. Filtre por camadas, domínios ou capacidades de IA e inspecione decisões, trade-offs e runbooks reais.",
      diagramHint:
        "Selecione um componente para ver o que ele faz e o arquivo que comprova.",
      read: "Ler estudo de caso",
      repository: "Repositório",
      problem: "Problema",
      proves: "O que prova",
      architectureLabel: "Inspecionar arquitetura",
      emptyTitle: "Nenhum projeto corresponde aos filtros ativos.",
      emptyHint:
        "Algumas capacidades de IA ainda estão em estágio planejado (política verified-only). Limpe os filtros para explorar todo o catálogo.",
    },
    pillars: {
      eyebrow: "02 // ESPECIALIDADES",
      title: "Pilares de Engenharia",
      description:
        "Engenharia Fullstack como núcleo de entrega de produto, potencializada por autonomia real em Cloud/DevOps e automação inteligente com IA.",
      proofLabel: "Evidência em",
      items: [
        {
          code: "01",
          badge: "NÚCLEO PRINCIPAL",
          title: "Fullstack Engineering",
          accent: "signal",
          description:
            "Construção de aplicações web e mobile-first de ponta a ponta: interfaces modernas e acessíveis, APIs REST escaláveis, modelagem relacional e arquitetura modular focada em manutenibilidade e performance.",
          highlights: [
            "Frontend moderno com TypeScript, React, Next.js, HTML5 e CSS3",
            "Backend e APIs limpas em Python (FastAPI), Java e Go",
            "Persistência relacional, migrações e segurança de sessão (PostgreSQL / MySQL)",
          ],
          stack: [
            "TypeScript",
            "JavaScript",
            "React / Next.js",
            "Python / FastAPI",
            "Java",
            "PostgreSQL / MySQL",
          ],
          proof: "flowstock",
        },
        {
          code: "02",
          badge: "DIFERENCIAL 01",
          title: "DevOps & Cloud",
          accent: "pulse",
          description:
            "Não entrego código para jogar por cima do muro: projeto infraestrutura reproduzível, automatizo pipelines com segurança de supply chain e instrumento observabilidade para operar com confiança em produção.",
          highlights: [
            "Cloud e IaC multi-ambiente em AWS, Microsoft Azure e Terraform",
            "Containers hardened e orquestração com Docker, Kubernetes e Linux",
            "CI/CD sem chaves estáticas (OIDC), Trivy, SBOM, Prometheus e Grafana",
          ],
          stack: [
            "AWS",
            "Microsoft Azure",
            "Docker",
            "Kubernetes",
            "Terraform",
            "CI/CD & Linux",
          ],
          proof: "aws-multi-environment-iac",
        },
        {
          code: "03",
          badge: "DIFERENCIAL 02",
          title: "IA Aplicada & Automação",
          accent: "glitch",
          description:
            "Engenharia de IA prática pensada para produtos reais: desenho de agentes de LLM, recuperação aumentada (RAG), guardrails determinísticos, suítes de avaliação e observabilidade LLMOps com transparência total.",
          highlights: [
            "Arquitetura de Agentes de LLM, ferramentas e orquestração de fluxos",
            "RAG com citações verificáveis, guardrails de entrada/saída e fallback",
            "Avaliações contínuas em CI e rastreabilidade sob política verified-only",
          ],
          stack: [
            "LLM Agents",
            "RAG",
            "Guardrails",
            "Evaluations",
            "LLMOps",
            "Automação",
          ],
          proof: "flowstock",
          proofAnchor: "#ai-profile",
        },
      ],
    },
    principles: {
      eyebrow: "03 // PRINCÍPIOS DE ENGENHARIA",
      title: "Como eu trabalho",
      description:
        "Quatro princípios práticos que guiam cada decisão de código, arquitetura e operação.",
      proofLabel: "Aplicado em",
      items: [
        {
          title: "Verificar faz parte da entrega",
          text: 'Uma feature ou deploy só termina quando o sistema prova saúde, contratos e observabilidade. "Subiu local" não é critério de pronto.',
          proof: "projeto-korp",
        },
        {
          title: "Menor privilégio por padrão",
          text: "Sessões seguras, RBAC, OIDC no lugar de chaves estáticas, produção sem SSH e containers read-only. Segurança nasce no design.",
          proof: "aws-multi-environment-iac",
        },
        {
          title: "Produção só depois de provar",
          text: "Cada etapa é um gate automatizado: testes antes do build, ambiente dev validado antes de prod. Falhar cedo custa menos.",
          proof: "aws-ci-cd-pipeline",
        },
        {
          title: "Toda decisão tem um porquê escrito",
          text: "ADRs, trade-offs, limites conhecidos e runbooks versionados junto ao código, mantendo transparência radical sobre o que foi verificado.",
          proof: "flowstock",
        },
      ],
    },
    stack: {
      eyebrow: "04 // RADAR TÉCNICO",
      title: "Stack Matrix & Evidências",
      description:
        "Sem barras arbitrárias de proficiência. Cada tecnologia está conectada diretamente aos repositórios públicos e à operação real onde foi aplicada.",
      caption: "Ferramentas por projeto",
      toolColumn: "Tecnologia",
      experienceColumn: "VDSNET",
      used: "usada em",
      groups: stackGroups({
        application: "Fullstack & Aplicação",
        cloud: "Cloud & IaC",
        containers: "Containers & Orquestração",
        delivery: "CI/CD & Supply Chain",
        observability: "Observabilidade",
        operations: "Operação & Redes",
        networks: "Redes TCP/IP",
      }),
    },
    journey: {
      eyebrow: "05 // TRAJETÓRIA",
      title: "Experiência & Formação",
      description:
        "Operar sistemas reais sob pressão ensina a isolar causas raiz, comunicar com precisão e construir software pensado para quem vai mantê-lo.",
      experienceTitle: "Experiência profissional",
      since: "desde",
      educationTitle: "Formação acadêmica e técnica",
      transparency:
        "Transparência (verified-only): inclui o site real em produção da VDS.NET (vdstelecom.com.br) desenvolvido na empresa onde atuo, além de cinco projetos públicos auditáveis em Fullstack, DevOps e arquitetura de IA.",
    },
    contact: {
      eyebrow: "06 // CONEXÃO DIRETA",
      title: "Vamos construir juntos",
      text: "Disponível para posições como Desenvolvedor Fullstack (com forte diferencial em DevOps/Cloud e IA Aplicada), remoto ou híbrido. Se o seu time valoriza código limpo, autonomia ponta a ponta e entregas verificáveis, vamos conversar.",
      availability: "Disponível para oportunidades remotas e híbridas",
      email: "E-mail direto",
      copy: "Copiar",
      copied: "Copiado",
      copyFailed: "Não foi possível copiar",
      whatsapp: "WhatsApp",
      linkedin: "LinkedIn",
      github: "GitHub",
      resume: "Currículo",
      resumeFile: "PDF em português",
    },
    index: {
      label: "índice",
      items: [
        { id: "projects", label: "Projetos", hint: "6 cases no laptop" },
        { id: "pillars", label: "Especialidades", hint: "o que eu faço" },
        { id: "stack", label: "Stack em 3D", hint: "gire e abra" },
        { id: "principles", label: "Princípios", hint: "como eu trabalho" },
        { id: "journey", label: "Trajetória", hint: "experiência e formação" },
        { id: "contact", label: "Contato", hint: "me liga" },
      ],
    },
    lab: {
      title: "Full-stack, literalmente.",
      description:
        "Seis camadas, da interface à segurança. Abra uma delas para ver as tecnologias e os repositórios públicos onde cada uma foi usada.",
      hint: "Arraste para girar, escolha uma camada para abrir",
      repositories: (count) =>
        count === 1 ? "1 repositório" : `${count} repositórios`,
      layers: {
        frontend: { name: "Frontend", role: "O que a pessoa vê e toca" },
        backend: { name: "Backend", role: "Regras, APIs e dados" },
        infra: { name: "Infra", role: "Onde tudo isso roda" },
        ci_cd: { name: "CI/CD", role: "Como o código chega em produção" },
        observability: {
          name: "Observabilidade",
          role: "Como eu sei que está de pé",
        },
        security: { name: "Segurança", role: "O que sustenta todo o resto" },
      },
    },
    footer: {
      build: "Build",
      localBuild: "Build local",
      source: "Código-fonte do site",
    },
  },
  "en-US": {
    rail: {
      status: "Open to Fullstack roles and projects",
      statusBadge: "ONLINE // FULLSTACK",
      contact: "Contact",
      cta: "Get in touch",
    },
    hero: {
      eyebrow: "AVAILABLE // FULLSTACK · CLOUD · APPLIED AI",
      headlinePrefix: "",
      headlineAccent: "Fullstack",
      headlineSuffix:
        " Developer building end-to-end products, from UI to cloud and AI.",
      lede: "I design and build web applications, scalable APIs and relational databases with clean architecture. As strategic differentiators, I take software all the way to production with DevOps/Cloud (AWS, Azure, Docker, Kubernetes, Terraform) and applied AI engineering (Agents, RAG, Guardrails and LLMOps). Everything public and verifiable.",
      primaryCta: "Explore projects",
      githubCta: "GitHub",
      contactCta: "Contact",
      resumeCta: "Resume PDF",
      pillars: [
        {
          label: "Fullstack Engineering",
          tag: "CORE",
          accent: "signal",
        },
        {
          label: "DevOps & Cloud",
          tag: "PROD",
          accent: "pulse",
        },
        {
          label: "AI & LLMOps",
          tag: "APPLIED",
          accent: "glitch",
        },
      ],
      record: {
        title: "Deploy record for this page",
        commit: "Commit",
        branch: "Branch",
        builtAt: "Built",
        run: "Run",
        published: "Published to GitHub Pages",
        checkOnly: "Pull request check, not published",
        ciNote:
          "Every deploy of this site goes through these gates. If one fails, nothing is published.",
        localTitle: "Local build, outside CI",
        localNote:
          "On the published site, this record shows the commit and the GitHub Actions run that produced the page.",
        gates: [
          "Lint",
          "Typecheck",
          "Formatting",
          "Unit tests",
          "Static build",
          "E2E and accessibility",
          "Lighthouse",
        ],
      },
    },
    projects: {
      eyebrow: "01 // INTERACTIVE SHOWCASE",
      title: "Projects & Case Studies",
      description:
        "Five public, auditable systems bridging Fullstack engineering, Cloud/DevOps and planned AI architecture. Filter by stack layers, domains or AI capabilities and inspect real decisions, trade-offs and runbooks.",
      diagramHint:
        "Select a component to see what it does and the file that proves it.",
      read: "Read case study",
      repository: "Repository",
      problem: "Problem",
      proves: "What it proves",
      architectureLabel: "Inspect architecture",
      emptyTitle: "No projects match the active filters.",
      emptyHint:
        "Some AI capabilities are still in the planned stage (verified-only policy). Reset filters to explore the complete catalog.",
    },
    pillars: {
      eyebrow: "02 // SPECIALTIES",
      title: "Engineering Pillars",
      description:
        "Fullstack engineering as the core product-delivery engine, amplified by hands-on Cloud/DevOps ownership and applied AI automation.",
      proofLabel: "Evidence in",
      items: [
        {
          code: "01",
          badge: "CORE FOCUS",
          title: "Fullstack Engineering",
          accent: "signal",
          description:
            "End-to-end web and mobile-first applications: modern accessible interfaces, scalable REST APIs, relational data modeling and clean modular architecture built for performance and maintainability.",
          highlights: [
            "Modern frontend with TypeScript, React, Next.js, HTML5 and CSS3",
            "Clean backend and APIs in Python (FastAPI), Java and Go",
            "Relational persistence, migrations and session security (PostgreSQL / MySQL)",
          ],
          stack: [
            "TypeScript",
            "JavaScript",
            "React / Next.js",
            "Python / FastAPI",
            "Java",
            "PostgreSQL / MySQL",
          ],
          proof: "flowstock",
        },
        {
          code: "02",
          badge: "DIFFERENTIATOR 01",
          title: "DevOps & Cloud",
          accent: "pulse",
          description:
            "Never just coding and throwing over the wall: I architect reproducible infrastructure, automate supply-chain-safe CI/CD pipelines and instrument observability to run reliably in production.",
          highlights: [
            "Multi-environment Cloud and IaC across AWS, Microsoft Azure and Terraform",
            "Hardened containers and orchestration with Docker, Kubernetes and Linux",
            "Keyless CI/CD (OIDC), Trivy, SBOM, Prometheus and Grafana",
          ],
          stack: [
            "AWS",
            "Microsoft Azure",
            "Docker",
            "Kubernetes",
            "Terraform",
            "CI/CD & Linux",
          ],
          proof: "aws-multi-environment-iac",
        },
        {
          code: "03",
          badge: "DIFFERENTIATOR 02",
          title: "Applied AI & Automation",
          accent: "glitch",
          description:
            "Practical AI engineering designed for real products: LLM agents, retrieval-augmented generation (RAG), deterministic guardrails, evaluation suites and LLMOps observability with strict honesty.",
          highlights: [
            "LLM Agent architecture, tool integration and intelligent workflow orchestration",
            "RAG with verifiable citations, input/output guardrails and safe fallbacks",
            "Continuous CI evaluations and tracing under a strict verified-only policy",
          ],
          stack: [
            "LLM Agents",
            "RAG",
            "Guardrails",
            "Evaluations",
            "LLMOps",
            "Automation",
          ],
          proof: "flowstock",
          proofAnchor: "#ai-profile",
        },
      ],
    },
    principles: {
      eyebrow: "03 // ENGINEERING PRINCIPLES",
      title: "How I work",
      description:
        "Four practical principles guiding every code, architecture and operations decision.",
      proofLabel: "Applied in",
      items: [
        {
          title: "Verification is part of shipping",
          text: 'A feature or deploy finishes only when the system proves health, contracts and observability. "It runs locally" is never done.',
          proof: "projeto-korp",
        },
        {
          title: "Least privilege by default",
          text: "Server-side sessions, RBAC, keyless OIDC instead of static keys, SSH-free production and read-only containers. Security starts at design.",
          proof: "aws-multi-environment-iac",
        },
        {
          title: "Production only after proof",
          text: "Every stage is an automated gate: tests before build, verified dev before prod. Failing early costs far less than failing in production.",
          proof: "aws-ci-cd-pipeline",
        },
        {
          title: "Every decision has a written why",
          text: "ADRs, trade-offs, known limits and runbooks versioned alongside the code, keeping radical transparency about what is verified.",
          proof: "flowstock",
        },
      ],
    },
    stack: {
      eyebrow: "04 // TECHNICAL RADAR",
      title: "Stack Matrix & Evidence",
      description:
        "No arbitrary proficiency bars. Every technology maps directly to the public repositories and live operations where it was used.",
      caption: "Tools by project",
      toolColumn: "Technology",
      experienceColumn: "VDSNET",
      used: "used in",
      groups: stackGroups({
        application: "Fullstack & Application",
        cloud: "Cloud & IaC",
        containers: "Containers & Orchestration",
        delivery: "CI/CD & Supply Chain",
        observability: "Observability",
        operations: "Operations & Networking",
        networks: "TCP/IP networking",
      }),
    },
    journey: {
      eyebrow: "05 // JOURNEY",
      title: "Experience & Education",
      description:
        "Operating live systems under pressure teaches root-cause isolation, precise communication and how to build software that teams can actually maintain.",
      experienceTitle: "Professional experience",
      since: "since",
      educationTitle: "Academic and technical education",
      transparency:
        "Transparency (verified-only): includes the live production VDS.NET ISP website (vdstelecom.com.br) built at my current company, alongside five public auditable Fullstack, DevOps and AI architecture projects.",
    },
    contact: {
      eyebrow: "06 // DIRECT CHANNEL",
      title: "Let's build together",
      text: "Open to Fullstack Developer roles (with strong DevOps/Cloud and Applied AI depth), remote or hybrid. If your team values clean code, end-to-end ownership and verifiable shipping, let's talk.",
      availability: "Available for remote and hybrid opportunities",
      email: "Direct email",
      copy: "Copy",
      copied: "Copied",
      copyFailed: "Could not copy",
      whatsapp: "WhatsApp",
      linkedin: "LinkedIn",
      github: "GitHub",
      resume: "Resume",
      resumeFile: "PDF in English",
    },
    index: {
      label: "index",
      items: [
        { id: "projects", label: "Projects", hint: "6 cases on the laptop" },
        { id: "pillars", label: "Specialties", hint: "what I do" },
        { id: "stack", label: "3D stack", hint: "spin it, open it" },
        { id: "principles", label: "Principles", hint: "how I work" },
        { id: "journey", label: "Journey", hint: "experience and education" },
        { id: "contact", label: "Contact", hint: "call me" },
      ],
    },
    lab: {
      title: "Full-stack, literally.",
      description:
        "Six layers, from interface to security. Open one to see its technologies and the public repositories where each was used.",
      hint: "Drag to spin, pick a layer to open it",
      repositories: (count) =>
        count === 1 ? "1 repository" : `${count} repositories`,
      layers: {
        frontend: { name: "Frontend", role: "What people see and touch" },
        backend: { name: "Backend", role: "Rules, APIs and data" },
        infra: { name: "Infra", role: "Where all of it runs" },
        ci_cd: { name: "CI/CD", role: "How code reaches production" },
        observability: {
          name: "Observability",
          role: "How I know it is up",
        },
        security: { name: "Security", role: "What holds up the rest" },
      },
    },
    footer: {
      build: "Build",
      localBuild: "Local build",
      source: "Site source code",
    },
  },
};

const ptCaseCopy = {
  back: "Todos os estudos de caso",
  onThisPage: "Nesta página",
  problem: "Problema",
  proves: "O que este projeto prova",
  architecture: "Arquitetura",
  architectureHint:
    "Selecione um componente para ver o que ele faz e o arquivo que comprova.",
  highlights: "Evidência verificada no repositório",
  decisions: "Decisões de arquitetura",
  context: "Contexto",
  decision: "Decisão",
  alternatives: "Alternativas consideradas",
  consequence: "Consequência",
  tradeoffs: "Trade-offs e limites conhecidos",
  failureModes: "Modos de falha e runbook",
  symptom: "Sintoma",
  cause: "Causa provável",
  diagnose: "Como diagnosticar",
  fix: "Correção",
  productionNext: "Em produção, eu faria",
  evidence: "Arquivos que comprovam",
  repository: "Ver repositório",
  openFile: "Abrir arquivo",
  stack: "Stack",
  previous: "Anterior",
  next: "Próximo",
  diagramLabel: "Diagrama de arquitetura interativo",
  componentList: "Componentes",
} as const;

const enCaseCopy: Record<keyof typeof ptCaseCopy, string> = {
  back: "All case studies",
  onThisPage: "On this page",
  problem: "Problem",
  proves: "What this project proves",
  architecture: "Architecture",
  architectureHint:
    "Select a component to see what it does and the file that proves it.",
  highlights: "Evidence verified in the repository",
  decisions: "Architecture decisions",
  context: "Context",
  decision: "Decision",
  alternatives: "Alternatives considered",
  consequence: "Consequence",
  tradeoffs: "Trade-offs and known limits",
  failureModes: "Failure modes and runbook",
  symptom: "Symptom",
  cause: "Likely cause",
  diagnose: "How to diagnose",
  fix: "Fix",
  productionNext: "In production, I would",
  evidence: "Files that prove it",
  repository: "View repository",
  openFile: "Open file",
  stack: "Stack",
  previous: "Previous",
  next: "Next",
  diagramLabel: "Interactive architecture diagram",
  componentList: "Components",
};

export type CaseCopy = Record<keyof typeof ptCaseCopy, string>;

export const caseCopy: Record<Locale, CaseCopy> = {
  "pt-BR": ptCaseCopy,
  "en-US": enCaseCopy,
};
