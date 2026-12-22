import { vdsTelecomCase } from "@/data/production-cases";
import { caseMetadata } from "@/lib/metadata";
import { CaseStudyPage } from "@/sections/case-study";

export const metadata = caseMetadata(vdsTelecomCase, "en-US");

export default function Page() {
  return <CaseStudyPage caseStudy={vdsTelecomCase} locale="en-US" />;
}
