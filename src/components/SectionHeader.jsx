export default function SectionHeader({ eyebrow, title, desc, action }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <p className="text-xs font-bold uppercase tracking-[0.18em] text-maroon">{eyebrow}</p>}
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-brand-900 md:text-3xl">{title}</h2>
        {desc && <p className="mt-2 max-w-xl text-brand-700">{desc}</p>}
      </div>
      {action}
    </div>
  );
}
