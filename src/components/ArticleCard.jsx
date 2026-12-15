import { Link } from "react-router-dom";

export default function ArticleCard({ article }) {
  return (
    <Link
      to={`/materi/${article.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-brand-800/10 bg-white transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-800/10"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-sand">
        {article.image ? (
          <img
            src={article.image}
            alt={article.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center bg-brand-800 px-4 text-center text-xs font-medium text-cream/80">
            Foto materi belum diatur
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-maroon">
          {article.category} · {article.level}
        </p>
        <h3 className="mt-2 text-lg font-bold leading-snug text-brand-900 group-hover:text-maroon">
          {article.title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-700">
          {article.summary}
        </p>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-brand-700/80">{article.duration} baca</span>
          <span className="font-semibold text-maroon">Baca materi</span>
        </div>
      </div>
    </Link>
  );
}