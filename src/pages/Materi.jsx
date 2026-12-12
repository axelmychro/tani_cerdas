import { useMemo, useState } from "react";
import SectionHeader from "../components/SectionHeader";
import ArticleCard from "../components/ArticleCard";
import { articles, categories } from "../data/content";

export default function Materi() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");

  const filtered = useMemo(
    () =>
      articles.filter(
        (a) =>
          (category === "Semua" || a.category === category) &&
          a.title.toLowerCase().includes(query.toLowerCase())
      ),
    [query, category]
  );

  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <SectionHeader eyebrow="Pusat belajar" title="Semua Materi" desc="Mulai dari dasar hingga praktik pertanian modern." />

      <div className="mb-10 grid gap-4 rounded-2xl border border-brand-800/10 bg-white p-5 md:grid-cols-[1fr_260px]">
        <div>
          <label htmlFor="kata" className="text-sm font-semibold text-brand-800">Kata kunci</label>
          <input id="kata" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Contoh: irigasi, bibit, hama" className="mt-2 w-full rounded-xl border border-brand-800/20 bg-cream px-4 py-3 outline-none focus:border-gold" />
        </div>
        <div>
          <label htmlFor="kategori" className="text-sm font-semibold text-brand-800">Kategori</label>
          <select id="kategori" value={category} onChange={(e) => setCategory(e.target.value)} className="mt-2 w-full rounded-xl border border-brand-800/20 bg-cream px-4 py-3 outline-none focus:border-gold">
            <option>Semua</option>
            {categories.map((c) => <option key={c.id}>{c.title}</option>)}
          </select>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => <ArticleCard key={a.id} article={a} />)}
        </div>
      ) : (
        <p className="rounded-2xl bg-sand p-8 text-center text-brand-800">Materi belum ditemukan. Coba kata kunci lain.</p>
      )}
    </section>
  );
}
