import { vdsTelecomCase } from "@/data/production-cases";
import { caseMetadata } from "@/lib/metadata";
import { CaseStudyPage } from "@/sections/case-study";

export const metadata = caseMetadata(vdsTelecomCase, "pt-BR");

export default function Page() {
  return <CaseStudyPage caseStudy={vdsTelecomCase} locale="pt-BR" />;
}
