export function ChalkboardPanel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`chalkboard rounded-[14px] ${className}`}>{children}</div>
  );
}

/** Section heading with an optional hand-lettered chalk sublabel. */
export function SectionHeading({
  title,
  chalkLabel,
  className = "",
}: {
  title: string;
  chalkLabel?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      {chalkLabel && (
        <p className="font-chalk text-2xl text-sage-500">{chalkLabel}</p>
      )}
      <h2 className="font-display text-3xl font-bold tracking-tight text-chalk md:text-4xl">
        {title}
      </h2>
    </div>
  );
}
