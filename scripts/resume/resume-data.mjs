/**
 * Resume content, versioned with the site and aligned with the live portfolio
 * (Fullstack · DevOps & Cloud · Applied AI) and GitHub profile. Every claim is
 * verified against live production routes (vdstelecom.com.br), public repos or
 * Paulo's documented credentials. Rebuild the PDFs with `pnpm resume`.
 */

const contact = {
  name: "Paulo Davi Pinto Ramos",
  phone: "+55 71 99269-3940",
  email: "davifd642@gmail.com",
  links: {
    linkedin: {
      label: "linkedin.com/in/paulo-ramos-b605a9209",
      href: "https://linkedin.com/in/paulo-ramos-b605a9209",
    },
    portfolio: {
      label: "daviddevd.github.io/pauloramos.github.io",
      href: "https://daviddevd.github.io/pauloramos.github.io/",
    },
    github: {
      label: "github.com/DavidDevd",
      href: "https://github.com/DavidDevd",
    },
    live: {
      label: "vdstelecom.com.br",
      href: "https://vdstelecom.com.br/",
    },
  },
};

export const resumes = {
  "pt-BR": {
    file: "public/curriculo.pdf",
    rootCopy: "curriculo-paulo-ramos.pdf",
    lang: "pt-BR",
    contact: {
      ...contact,
      location: "Simões Filho, BA · Remoto / Híbrido",
      linkLabels: {
        portfolio: "Portfólio",
        github: "GitHub",
        live: "Produção",
      },
    },
    title: "Desenvolvedor Fullstack  ·  DevOps & Cloud  ·  IA Aplicada",
    stackLine:
      "TypeScript · React / Next.js · Python / FastAPI · Go · Java · PostgreSQL · AWS · Docker · Kubernetes · Terraform · CI/CD",
    sections: {
      summary: "Resumo Profissional",
      experience: "Experiência Profissional",
      projects: "Projetos Auditáveis & Arquitetura",
      skills: "Competências Técnicas",
      education: "Formação, Certificações & Idiomas",
    },
    summary:
      "Desenvolvedor Fullstack com entrega real em produção na VDSNET (site comercial vdstelecom.com.br e operação de redes N2) e portfólio público auditável conectando engenharia de produto (TypeScript, React/Next.js, Python/FastAPI, Go, Java, PostgreSQL) à prática de plataforma e nuvem (AWS, Docker, Kubernetes, Terraform, CI/CD keyless via OIDC e observabilidade) e automação com IA aplicada. Foco em arquitetura limpa, segurança desde o design e entregas verificáveis ponta a ponta.",
    proofStrip: [
      { value: "vdstelecom.com.br", label: "Site comercial em produção" },
      { value: "5 Estudos de Caso", label: "Auditáveis c/ ADRs e runbooks" },
      { value: "46 Testes · 84,97%", label: "Cobertura + Trivy & SBOM" },
      { value: "7 Gates CI · 0 Chaves", label: "Playwright/axe + AWS OIDC" },
    ],
    experience: [
      {
        company: "VDSNET (VDS Telecom)",
        role: "Suporte Técnico N2 & Desenvolvimento Web em Produção",
        period: "Out 2024 – Atual",
        place: "Simões Filho, BA",
        link: {
          label: "vdstelecom.com.br",
          href: "https://vdstelecom.com.br/",
        },
        bullets: [
          "Desenvolveu e publicou o site oficial em produção da provedora (vdstelecom.com.br) com Next.js App Router, React, TypeScript e Tailwind CSS, estruturando planos dinâmicos (100 MB a 1 GB) para 3 municípios (Simões Filho, São Caetano e Camaçari), consulta de cobertura por CEP (/cobertura), roteamento regional via WhatsApp, SEO OpenGraph e PWA.",
          "Diagnostica e resolve incidentes de conectividade em ambiente produtivo envolvendo redes TCP/IP, roteadores e ONTs/ONUs (remoto e presencial), isolando causas raiz e documentando ordens de serviço com evidências técnicas.",
        ],
      },
      {
        company: "americanas s.a.",
        role: "Operador de Logística",
        period: "Fev 2024 – Set 2024",
        place: "Simões Filho, BA",
        bullets: [
          "Execução de rotinas operacionais críticas, organização de fluxo e colaboração multidisciplinar orientada a produtividade e SLA.",
        ],
      },
    ],
    projects: [
      {
        name: "FlowStock",
        tag: "Fullstack SaaS & DevSecOps",
        stack:
          "Python · FastAPI · React · TypeScript · PostgreSQL 17 · Caddy · Docker",
        link: {
          label: "github.com/DavidDevd/flowstock-public",
          href: "https://github.com/DavidDevd/flowstock-public",
        },
        bullets: [
          "Monólito modular fullstack com autenticação por sessões server-side opacas, RBAC, auditoria, redes Docker segmentadas, container API non-root com rootfs read-only e 3 ADRs versionados.",
          "46 testes automatizados (24 backend com 84,97% de cobertura + 22 frontend), CI em 3 trilhas no GitHub Actions, gate bloqueante Trivy (HIGH/CRITICAL), SBOM SPDX (Syft) e observabilidade com Prometheus e Grafana.",
        ],
      },
      {
        name: "Portfólio Evidence-First",
        tag: "Sistema Web em Produção",
        stack:
          "Next.js 15 · React 19 · TypeScript · Vitest · Playwright · Lighthouse CI",
        link: {
          label: "daviddevd.github.io/pauloramos.github.io",
          href: "https://daviddevd.github.io/pauloramos.github.io/",
        },
        bullets: [
          "Plataforma bilíngue operada com 7 gates automatizados no GitHub Actions (ESLint, tsc --strict, Prettier, Vitest, build estático, Playwright E2E + axe-core WCAG 2.2 AA e Lighthouse CI), promovendo o mesmo artefato testado com proveniência real de commit e execução.",
        ],
      },
      {
        name: "Cloud AWS, IaC & CI/CD Keyless",
        tag: "Infraestrutura & Orquestração",
        stack:
          "Terraform · AWS · GitHub Actions OIDC · ECR · App Runner · Kubernetes",
        link: {
          label: "Estudos de Caso AWS & K8s",
          href: "https://daviddevd.github.io/pauloramos.github.io/projects/aws-multi-environment-iac/",
        },
        bullets: [
          "Terraform multiambiente (dev, staging, prod) com 4 módulos reutilizáveis (VPC, SG, ALB, EC2 ASG), state remoto em S3 criptografado com lock em DynamoDB, IMDSv2 obrigatório e produção sem SSH via AWS SSM.",
          "Pipeline CI/CD em 6 jobs com federação OIDC (0 chaves AWS estáticas), imagens imutáveis por SHA no ECR e gate /health em dev antes de prod; stack FastAPI + PostgreSQL 15 em Kubernetes (Kind 3 nós, DNS cross-namespace, PV/PVC e HPA 65% CPU / 1–5 réplicas).",
        ],
      },
      {
        name: "Projeto Korp",
        tag: "Plataforma, Hardening & Observabilidade",
        stack: "Go · NGINX · Docker Compose · Ansible · Prometheus · Grafana",
        link: {
          label: "github.com/DavidDevd/http-server-projeto-korp",
          href: "https://github.com/DavidDevd/http-server-projeto-korp",
        },
        bullets: [
          "Serviço HTTP em Go hardened (binário estático, non-root, rootfs read-only, graceful shutdown) atrás de NGINX com 4/4 healthchecks, Grafana provisionado como código e playbook Ansible idempotente validando /health, contrato JSON e target up==1 no Prometheus.",
        ],
      },
      {
        name: "IA Aplicada & Automação",
        tag: "Agentes LLM, RAG & Workflows",
        stack:
          "Python · LLMs · CrewAI · RAG · n8n · Integrações API · Guardrails",
        link: {
          label: "github.com/DavidDevd/ai-development-team",
          href: "https://github.com/DavidDevd/ai-development-team",
        },
        bullets: [
          "Arquitetura modular multi-agente em Python com papéis explícitos, handoffs e gates de qualidade; fluxos com LLMs, RAG, n8n e APIs para triagem e automação, aliados a especificação de guardrails, avaliações em CI e LLMOps sobre controles de plataforma verificados.",
        ],
      },
    ],
    skills: [
      [
        "Fullstack & Dados",
        "TypeScript, JavaScript, React, Next.js, Tailwind CSS, Python, FastAPI, Go, Java (Spring Boot), Node.js, PostgreSQL, MySQL, REST APIs, RBAC",
      ],
      [
        "DevOps & Cloud",
        "AWS (VPC, ALB, EC2 ASG, ECR, App Runner, IAM, SSM, S3, DynamoDB, CloudWatch), Azure, Terraform, Ansible, Docker, Docker Compose, Kubernetes (Kind)",
      ],
      [
        "CI/CD & Segurança",
        "GitHub Actions, OIDC, Trivy, Syft (SBOM SPDX), SHA Digest Pinning, Pytest, Vitest, Playwright, axe-core (WCAG 2.2 AA), Lighthouse CI, Clean Architecture, SOLID",
      ],
      [
        "Observabilidade & IA",
        "Prometheus, Grafana, NGINX, Caddy, Linux, TCP/IP, Incident Response · LLMs, Agentes (CrewAI), RAG, n8n, Prompt Engineering, Guardrails & LLMOps",
      ],
    ],
    education: [
      [
        "Análise e Desenvolvimento de Sistemas",
        "UNINTER",
        "Fev 2025 – Jul 2027 (em andamento)",
      ],
      [
        "Formação DevOps",
        "Rocketseat",
        "Concluída em 2026 (Kubernetes, CI/CD, Terraform, Docker)",
      ],
    ],
    certifications:
      "Certificações: DevOps, Kubernetes, Pipelines CI/CD com GitHub Actions, IaC com Terraform e Docker/Compose (Rocketseat) · Fundamentos de Computação em Nuvem e Java Spring (Kipper Dev).",
    languages: "Português (Nativo) · Inglês (Técnico Intermediário)",
  },
  "en-US": {
    file: "public/resume.pdf",
    lang: "en-US",
    contact: {
      ...contact,
      location: "Simões Filho, Bahia, Brazil (UTC−3) · Remote / Hybrid",
      links: {
        ...contact.links,
        portfolio: {
          label: "daviddevd.github.io/pauloramos.github.io/en",
          href: "https://daviddevd.github.io/pauloramos.github.io/en/",
        },
      },
      linkLabels: {
        portfolio: "Portfolio",
        github: "GitHub",
        live: "Live Prod",
      },
    },
    title: "Fullstack Developer  ·  DevOps & Cloud  ·  Applied AI",
    stackLine:
      "TypeScript · React / Next.js · Python / FastAPI · Go · Java · PostgreSQL · AWS · Docker · Kubernetes · Terraform · CI/CD",
    sections: {
      summary: "Executive Summary",
      experience: "Professional Experience",
      projects: "Auditable Case Studies & Engineering",
      skills: "Technical Stack",
      education: "Education, Certifications & Languages",
    },
    summary:
      "Fullstack Developer with live production delivery at VDSNET (commercial ISP platform vdstelecom.com.br and Tier 2 network operations) and an auditable public portfolio bridging product engineering (TypeScript, React/Next.js, Python/FastAPI, Go, Java, PostgreSQL) with cloud/platform ownership (AWS, Docker, Kubernetes, Terraform, keyless OIDC CI/CD, observability) and applied AI automation. Focused on clean architecture, security by design and verifiable end-to-end shipping.",
    proofStrip: [
      { value: "vdstelecom.com.br", label: "Live production ISP platform" },
      { value: "5 Case Studies", label: "Auditable w/ ADRs & runbooks" },
      { value: "46 Tests · 84.97%", label: "Coverage + Trivy & SBOM" },
      { value: "7 CI Gates · 0 Keys", label: "Playwright/axe + AWS OIDC" },
    ],
    experience: [
      {
        company: "VDSNET (VDS Telecom)",
        role: "Tier 2 Technical Support & Production Web Delivery",
        period: "Oct 2024 – Present",
        place: "Simões Filho, BA, Brazil",
        link: {
          label: "vdstelecom.com.br",
          href: "https://vdstelecom.com.br/",
        },
        bullets: [
          "Built and shipped the ISP's live production website (vdstelecom.com.br) using Next.js App Router, React, TypeScript and Tailwind CSS, delivering dynamic fiber plans (100 MB–1 GB) across 3 municipalities, interactive ZIP coverage checks (/cobertura), regional WhatsApp routing, SEO OpenGraph and PWA metadata.",
          "Diagnoses and resolves production connectivity incidents across TCP/IP networks, routers and ONTs/ONUs (remote and on-site), isolating root causes and documenting service orders with technical evidence.",
        ],
      },
      {
        company: "americanas s.a.",
        role: "Logistics Operator",
        period: "Feb 2024 – Sep 2024",
        place: "Simões Filho, BA, Brazil",
        bullets: [
          "Executed high-volume operational routines, workflow organization and cross-team collaboration focused on throughput and SLA compliance.",
        ],
      },
    ],
    projects: [
      {
        name: "FlowStock",
        tag: "Fullstack SaaS & DevSecOps",
        stack:
          "Python · FastAPI · React · TypeScript · PostgreSQL 17 · Caddy · Docker",
        link: {
          label: "github.com/DavidDevd/flowstock-public",
          href: "https://github.com/DavidDevd/flowstock-public",
        },
        bullets: [
          "Modular full-stack monolith featuring opaque server-side sessions, RBAC, auditing, segmented Docker networks, non-root/read-only API container and 3 versioned ADRs.",
          "46 automated tests (24 backend at 84.97% coverage + 22 frontend), 3-track GitHub Actions CI, blocking Trivy HIGH/CRITICAL gate, SPDX SBOM (Syft) and Prometheus/Grafana observability.",
        ],
      },
      {
        name: "Evidence-First Portfolio",
        tag: "Production Web System",
        stack:
          "Next.js 15 · React 19 · TypeScript · Vitest · Playwright · Lighthouse CI",
        link: {
          label: "daviddevd.github.io/pauloramos.github.io/en",
          href: "https://daviddevd.github.io/pauloramos.github.io/en/",
        },
        bullets: [
          "Bilingual site operated through 7 automated GitHub Actions gates (ESLint, tsc --strict, Prettier, Vitest, static build, Playwright E2E + axe-core WCAG 2.2 AA and Lighthouse CI), deploying the exact tested artifact with live commit and workflow run provenance.",
        ],
      },
      {
        name: "AWS Cloud, IaC & Keyless CI/CD",
        tag: "Infrastructure & Orchestration",
        stack:
          "Terraform · AWS · GitHub Actions OIDC · ECR · App Runner · Kubernetes",
        link: {
          label: "AWS & K8s Case Studies",
          href: "https://daviddevd.github.io/pauloramos.github.io/en/projects/aws-multi-environment-iac/",
        },
        bullets: [
          "Multi-environment Terraform (dev, staging, prod) with 4 reusable modules (VPC, SG, ALB, EC2 ASG), encrypted S3 remote state with DynamoDB locking, mandatory IMDSv2 and SSH-free production via AWS SSM.",
          "6-job CI/CD pipeline with OIDC federation (0 static AWS keys), immutable short-SHA ECR images and dev /health gate before App Runner prod; FastAPI + PostgreSQL 15 on Kind Kubernetes (3 nodes, cross-namespace DNS, PV/PVC and HPA 65% CPU / 1–5 replicas).",
        ],
      },
      {
        name: "Project Korp",
        tag: "Platform, Hardening & Observability",
        stack: "Go · NGINX · Docker Compose · Ansible · Prometheus · Grafana",
        link: {
          label: "github.com/DavidDevd/http-server-projeto-korp",
          href: "https://github.com/DavidDevd/http-server-projeto-korp",
        },
        bullets: [
          "Hardened Go HTTP service (static binary, non-root, read-only rootfs, graceful shutdown) behind NGINX with 4/4 health checks, Grafana provisioned as code and idempotent Ansible playbook verifying /health, JSON contract and Prometheus target up==1.",
        ],
      },
      {
        name: "Applied AI & Automation",
        tag: "LLM Agents, RAG & Workflows",
        stack:
          "Python · LLMs · CrewAI · RAG · n8n · API Integrations · Guardrails",
        link: {
          label: "github.com/DavidDevd/ai-development-team",
          href: "https://github.com/DavidDevd/ai-development-team",
        },
        bullets: [
          "Modular Python multi-agent workflow architecture with explicit roles, handoffs and quality gates; LLM, RAG and n8n API automation pipelines paired with guardrail, CI evaluation and LLMOps specifications built on verified platform controls.",
        ],
      },
    ],
    skills: [
      [
        "Fullstack & Data",
        "TypeScript, JavaScript, React, Next.js, Tailwind CSS, Python, FastAPI, Go, Java (Spring Boot), Node.js, PostgreSQL, MySQL, REST APIs, RBAC",
      ],
      [
        "DevOps & Cloud",
        "AWS (VPC, ALB, EC2 ASG, ECR, App Runner, IAM, SSM, S3, DynamoDB, CloudWatch), Azure, Terraform, Ansible, Docker, Docker Compose, Kubernetes (Kind)",
      ],
      [
        "CI/CD & Security",
        "GitHub Actions, OIDC, Trivy, Syft (SPDX SBOM), SHA Digest Pinning, Pytest, Vitest, Playwright, axe-core (WCAG 2.2 AA), Lighthouse CI, Clean Architecture, SOLID",
      ],
      [
        "Observability & AI",
        "Prometheus, Grafana, NGINX, Caddy, Linux, TCP/IP, Incident Response · LLMs, AI Agents (CrewAI), RAG, n8n, Prompt Engineering, Guardrails & LLMOps",
      ],
    ],
    education: [
      [
        "Systems Analysis and Development (Associate Degree)",
        "UNINTER",
        "Feb 2025 – Jul 2027 (in progress)",
      ],
      [
        "DevOps Engineering Program",
        "Rocketseat",
        "Completed in 2026 (Kubernetes, CI/CD, Terraform, Docker)",
      ],
    ],
    certifications:
      "Certifications: DevOps, Kubernetes, CI/CD Pipelines with GitHub Actions, IaC with Terraform & Docker/Compose (Rocketseat) · Cloud Computing Fundamentals & Java Spring (Kipper Dev).",
    languages: "Portuguese (Native) · English (Intermediate Technical)",
  },
};
