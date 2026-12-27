import { StudioNav } from "@/components/home/studio-nav";
import type { BuildInfo } from "@/lib/build-info";
import { Contact } from "@/sections/home/contact";
import { Journey } from "@/sections/home/journey";
import { LaptopDive } from "@/sections/home/laptop-dive";
import { Pillars } from "@/sections/home/pillars";
import { Principles } from "@/sections/home/principles";
import { StackEvidence } from "@/sections/home/stack-evidence";
import { StackLab } from "@/sections/home/stack-lab";
import type { Locale } from "@/types";

type HomePageProps = { locale: Locale; build: BuildInfo };

export function HomePage({ locale, build }: HomePageProps) {
  return (
    <>
      <StudioNav locale={locale} />
      <LaptopDive locale={locale} />
      <Pillars locale={locale} />
      <StackLab locale={locale} />
      <div className="st-lab st-lab-foot">
        <div className="st-wrap">
          <StackEvidence locale={locale} />
        </div>
      </div>
      <Principles locale={locale} />
      <Journey locale={locale} build={build} />
      <Contact locale={locale} />
    </>
  );
}
