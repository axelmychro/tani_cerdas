export default function BarChart({ data, labels, highlight }) {
  const max = Math.max(...data);
  return (
    <div className="flex h-44 items-end gap-3">
      {data.map((v, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-2">
          <div
            className={`w-full rounded-t-md ${i === highlight ? "bg-maroon" : "bg-brand-700/25"}`}
            style={{ height: `${(v / max) * 100}%` }}
            title={`${labels[i]}: ${v}`}
          />
          <span className="text-xs font-semibold text-brand-700">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
