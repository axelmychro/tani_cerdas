import RiceIllustration from "../components/RiceIllustration";
import { Link, useParams } from "react-router-dom";
import { articles } from "../data/content";

export default function MateriDetail() {
  const { id } = useParams();
  const article = articles.find((a) => a.id === id);

  if (!article) {
    return (
      <section className="mx-auto max-w-3xl px-5 py-24 text-center">
        <h1 className="text-2xl font-extrabold">Materi tidak ditemukan</h1>
        <Link to="/materi" className="mt-6 inline-block font-semibold text-maroon">Kembali ke materi</Link>
      </section>
    );
  }

  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <Link to="/materi" className="text-sm font-semibold text-maroon">← Semua materi</Link>
      <p className="mt-6 text-xs font-bold uppercase tracking-wider text-maroon">{article.category} · {article.level} · {article.duration} baca</p>
      <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">{article.title}</h1>
      <div className="mt-8 aspect-video overflow-hidden rounded-2xl"><RiceIllustration className="h-full w-full" /></div>
      <div className="mt-10 space-y-5 text-lg leading-relaxed text-brand-800">
        {article.body.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <div className="mt-10 rounded-2xl bg-leaf-soft p-6">
        <p className="font-bold">Ingat satu hal ini:</p>
        <p className="mt-2 text-brand-800">{article.summary}</p>
      </div>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link to="/video" className="rounded-full border-2 border-brand-800/20 px-6 py-3 text-center font-semibold text-brand-800">Tonton videonya</Link>
      </div>
    </article>
  );
}
