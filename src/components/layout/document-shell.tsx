"use client";

import { usePathname } from "next/navigation";

import { Footer } from "@/components/layout/footer";
import { Rail } from "@/components/layout/rail";
import type { BuildInfo } from "@/lib/build-info";
import type { Locale } from "@/types";

const HOME_PATHS = new Set(["/", "/en", "/en/"]);

type DocumentShellProps = {
  locale: Locale;
  build: BuildInfo;
  children: React.ReactNode;
};

export function DocumentShell({ locale, build, children }: DocumentShellProps) {
  const pathname = usePathname() ?? "/";
  const isHomeStage = HOME_PATHS.has(pathname);

  if (isHomeStage) {
    return (
      <>
        <main id="main" tabIndex={-1} className="w-full outline-none">
          {children}
        </main>
        <Footer locale={locale} build={build} />
      </>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <Rail />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1200px] flex-1 px-5 outline-none sm:px-8 lg:px-10"
      >
        {children}
      </main>
      <Footer locale={locale} build={build} />
    </div>
  );
}
