interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  image?: string;
}

export function PageHeader({ eyebrow, title, subtitle, image }: PageHeaderProps) {
  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 dark-section overflow-hidden">
      {image && (
        <>
          <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
          <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
        </>
      )}
      <div className="container-page relative">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight text-white max-w-3xl">
          {title}
        </h1>
        {subtitle && <p className="mt-4 text-white/70 max-w-2xl">{subtitle}</p>}
      </div>
    </section>
  );
}