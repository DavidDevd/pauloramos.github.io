import type { BuildInfo } from "@/lib/build-info";
import { LaptopDive } from "@/sections/home/laptop-dive";
import type { Locale } from "@/types";

type HomePageProps = { locale: Locale; build: BuildInfo };

export function HomePage({ locale, build }: HomePageProps) {
  return <LaptopDive locale={locale} build={build} />;
}
