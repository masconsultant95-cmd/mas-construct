interface Props { eyebrow?: string; title: string; subtitle?: string; align?: "left" | "center"; light?: boolean; }
export function SectionHeading({ eyebrow, title, subtitle, align = "left", light }: Props) {
  return (
    <div className={align === "center" ? "text-center max-w-3xl mx-auto" : "max-w-3xl"}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 className={"section-title " + (light ? "text-white" : "text-foreground")}>{title}</h2>
      {subtitle && (
        <p className={"mt-4 text-base md:text-lg " + (light ? "text-white/70" : "text-muted-foreground")}>{subtitle}</p>
      )}
    </div>
  );
}