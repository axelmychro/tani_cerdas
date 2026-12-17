const API_BASE = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:7457"
).replace(/\/+$/, "");

export const CATEGORIES = [
  {
    id: "pengolahan-lahan",
    title: "Pengolahan Lahan & Air",
    desc: "Penyiapan bedengan/petakan, pemerataan tanah, dan pengaturan tinggi air."
  },
  {
    id: "pemupukan",
    title: "Pemupukan Berimbang",
    desc: "Waktu aplikasi, takaran sesuai fase tumbuh, dan efisiensi hara."
  },
  {
    id: "hama-penyakit",
    title: "Pengendalian Hama & Penyakit",
    desc: "Pengamatan gejala daun/batang dan tindakan pencegahan terpadu."
  },
  {
    id: "pasca-panen",
    title: "Panen & Pasca-Panen",
    desc: "Penentuan umur panen tepat, perontokan, dan penanganan gabah."
  }
];

export async function fetchCourses({ status = "published", category, q } = {}) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (category && category !== "Semua") params.set("category", category);
  if (q) params.set("q", q);

  const query = params.toString();
  const url = `${API_BASE}/api/courses${query ? `?${query}` : ""}`;
  const res = await fetch(url);
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || "Gagal memuat daftar materi.");
  }
  return payload.data ?? [];
}

export async function fetchCourseBySlug(slug) {
  const res = await fetch(
    `${API_BASE}/api/courses/${encodeURIComponent(slug)}`
  );
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || "Materi tidak ditemukan.");
  }
  return payload.data;
}

export async function fetchVideos({ category, published = true } = {}) {
  const params = new URLSearchParams();
  if (category && category !== "Semua") params.set("category", category);
  if (published) params.set("published", "1");

  const query = params.toString();
  const url = `${API_BASE}/api/videos${query ? `?${query}` : ""}`;
  const res = await fetch(url);
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || "Gagal memuat daftar video.");
  }
  return payload.data ?? [];
}

export async function fetchCategories() {
  const res = await fetch(`${API_BASE}/api/categories`);
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || "Gagal memuat daftar kategori.");
  }
  return (payload.data ?? []).map((row) => row.name).filter(Boolean);
}
