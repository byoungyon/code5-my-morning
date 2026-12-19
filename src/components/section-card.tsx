export function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="sheet px-5 py-5">
      <h2 className="text-[1.0625rem] font-semibold leading-none tracking-[-0.02em] text-ink">
        {title}
      </h2>
      <div className="mt-3.5">{children}</div>
    </section>
  );
}
