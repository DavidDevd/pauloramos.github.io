import type { Locale } from "@/domain";

export function aiLabels(locale: Locale) {
  const pt = locale === "pt-BR";
  return {
    name: pt ? "IA" : "AI",
    layers: {
      agents: pt ? "Agentes" : "Agents",
      rag: "RAG",
      evaluations: pt ? "Avaliações" : "Evaluations",
      guardrails: "Guardrails",
      llmops: "LLMOps",
    },
    statuses: {
      verified: pt ? "Verificada" : "Verified",
      partial: pt ? "Parcial" : "Partial",
      planned: pt ? "Planejada" : "Planned",
      none: pt ? "Ausente" : "None",
    },
  };
}
