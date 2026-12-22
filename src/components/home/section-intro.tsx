type SectionIntroProps = {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
};

export function SectionIntro({
  id,
  eyebrow,
  title,
  description,
}: SectionIntroProps) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? (
        <p className="mb-3 inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.16em] text-signal">
          <span
            aria-hidden="true"
            className="inline-block size-1.5 rounded-[1px] bg-pulse"
          />
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className="font-display text-[clamp(1.875rem,3.4vw,2.75rem)] font-bold leading-[1.08] text-fg"
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-4 max-w-prose text-base leading-relaxed text-muted sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}
