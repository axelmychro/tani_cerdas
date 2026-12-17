import { useEffect, useState } from "react";
import RichTextEditor from "../components/RichTextEditor";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:7457"
).replace(/\/+$/, "");

function toSlug(text) {
  return String(text ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export default function Admin() {
  const [categories, setCategories] = useState([]);
  const [categoryRows, setCategoryRows] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingCategoryName, setEditingCategoryName] = useState("");
  const [activeTab, setActiveTab] = useState("courses");

  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [videos, setVideos] = useState([]);
  const [users, setUsers] = useState([]);

  const makeEmptyCourse = (catList) => ({
    id: null,
    title: "",
    slug: "",
    excerpt: "",
    body_markdown: "",
    category: catList[0] ?? "",
    status: "published"
  });

  const makeEmptyVideo = (catList) => ({
    id: null,
    title: "",
    slug: "",
    youtube_id: "",
    description: "",
    category: catList[0] ?? "",
    duration_seconds: 180,
    is_published: true
  });

  const emptyUserForm = {
    id: null,
    name: "",
    email: "",
    role: "petani",
    password: ""
  };
  const [userForm, setUserForm] = useState(emptyUserForm);
  async function handleUserSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const isEdit = Boolean(userForm.id);
      const url = isEdit
        ? `${API_BASE}/api/users/${userForm.id}`
        : `${API_BASE}/api/auth/register`;
      const method = isEdit ? "PUT" : "POST";

      const payload = {
        name: userForm.name.trim(),
        email: userForm.email.trim(),
        role: userForm.role,
        ...(userForm.password ? { password: userForm.password } : {})
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.error ||
            (isEdit
              ? "Gagal memperbarui pengguna."
              : "Gagal menambah pengguna.")
        );
      }

      setUserForm(emptyUserForm);
      setNotice(isEdit ? "Pengguna diperbarui." : "Pengguna baru ditambahkan.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleUserDelete(id) {
    setError("");
    setNotice("");
    try {
      const res = await fetch(`${API_BASE}/api/users/${id}`, {
        method: "DELETE"
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menghapus pengguna.");
      if (userForm.id === id) setUserForm(emptyUserForm);
      setNotice("Pengguna dihapus.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  const [courseForm, setCourseForm] = useState(() =>
    makeEmptyCourse(categories)
  );
  const [videoForm, setVideoForm] = useState(() => makeEmptyVideo(categories));

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadCategories() {
    const res = await fetch(`${API_BASE}/api/categories`);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.error || "Gagal memuat kategori.");
    }

    const rows = data.data ?? [];

    setCategoryRows(rows);
    setCategories(rows.map((item) => item.name));

    return rows;
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    const trimmed = newCategory.trim();
    if (!trimmed) return;

    try {
      const res = await fetch(`${API_BASE}/api/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Gagal menambahkan kategori.");
      }

      await loadCategories();
      setNewCategory("");
      setNotice("Kategori berhasil ditambahkan.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleEditCategory(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!editingCategory) return;

    const trimmed = editingCategoryName.trim();

    if (!trimmed) {
      setError("Nama kategori wajib diisi.");
      return;
    }

    try {
      const res = await fetch(
        `${API_BASE}/api/categories/${editingCategory.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmed })
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Gagal mengedit kategori.");
      }

      await loadCategories();
      setEditingCategory(null);
      setEditingCategoryName("");
      setNotice("Kategori berhasil diperbarui.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemoveCategory(id) {
    setError("");
    setNotice("");

    if (!window.confirm("Yakin ingin menghapus kategori ini?")) return;

    try {
      const res = await fetch(`${API_BASE}/api/categories/${id}`, {
        method: "DELETE"
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Gagal menghapus kategori.");
      }

      await loadCategories();
      setNotice("Kategori berhasil dihapus.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const [statsRes, coursesRes, videosRes, usersRes, categoriesRes] =
        await Promise.all([
          fetch(`${API_BASE}/api/stats`),
          fetch(`${API_BASE}/api/courses`),
          fetch(`${API_BASE}/api/videos`),
          fetch(`${API_BASE}/api/users`),
          fetch(`${API_BASE}/api/categories`)
        ]);

      const [statsJson, coursesJson, videosJson, usersJson, categoriesJson] =
        await Promise.all([
          statsRes.json().catch(() => ({})),
          coursesRes.json().catch(() => ({})),
          videosRes.json().catch(() => ({})),
          usersRes.json().catch(() => ({})),
          categoriesRes.json().catch(() => ({}))
        ]);

      if (!statsRes.ok)
        throw new Error(statsJson.error || "Gagal memuat statistik.");
      if (!coursesRes.ok)
        throw new Error(coursesJson.error || "Gagal memuat materi.");
      if (!videosRes.ok)
        throw new Error(videosJson.error || "Gagal memuat video.");
      if (!usersRes.ok)
        throw new Error(usersJson.error || "Gagal memuat pengguna.");
      if (!categoriesRes.ok)
        throw new Error(categoriesJson.error || "Gagal memuat kategori.");

      setStats(statsJson.data);
      setCourses(coursesJson.data ?? []);
      setVideos(videosJson.data ?? []);
      setUsers(usersJson.data ?? []);
      setCategoryRows(categoriesJson.data ?? []);
      setCategories((categoriesJson.data ?? []).map((item) => item.name));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCourseSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const isEdit = Boolean(courseForm.id);
      const url = isEdit
        ? `${API_BASE}/api/courses/${courseForm.id}`
        : `${API_BASE}/api/courses`;
      const method = isEdit ? "PUT" : "POST";

      const payload = {
        title: courseForm.title.trim(),
        slug: (courseForm.slug || toSlug(courseForm.title)).trim(),
        excerpt: courseForm.excerpt.trim(),
        body_markdown: courseForm.body_markdown.trim(),
        category: courseForm.category,
        status: courseForm.status
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan materi.");

      setCourseForm(makeEmptyCourse(categories));
      setNotice(isEdit ? "Materi diperbarui." : "Materi baru ditambahkan.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleCourseDelete(id) {
    setError("");
    setNotice("");
    try {
      const res = await fetch(`${API_BASE}/api/courses/${id}`, {
        method: "DELETE"
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menghapus materi.");
      if (courseForm.id === id) setCourseForm(makeEmptyCourse(categories));
      setNotice("Materi dihapus.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleVideoSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const isEdit = Boolean(videoForm.id);
      const url = isEdit
        ? `${API_BASE}/api/videos/${videoForm.id}`
        : `${API_BASE}/api/videos`;
      const method = isEdit ? "PUT" : "POST";

      const payload = {
        title: videoForm.title.trim(),
        slug: (videoForm.slug || toSlug(videoForm.title)).trim(),
        youtube_id: videoForm.youtube_id.trim(),
        description: videoForm.description.trim(),
        category: videoForm.category,
        duration_seconds: Number(videoForm.duration_seconds) || null,
        is_published: videoForm.is_published ? 1 : 0
      };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan video.");

      setVideoForm(makeEmptyVideo(categories));
      setNotice(isEdit ? "Video diperbarui." : "Video baru ditambahkan.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleVideoDelete(id) {
    setError("");
    setNotice("");
    try {
      const res = await fetch(`${API_BASE}/api/videos/${id}`, {
        method: "DELETE"
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal menghapus video.");
      if (videoForm.id === id) setVideoForm(makeEmptyVideo(categories));
      setNotice("Video dihapus.");
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  const summaryCards = [
    {
      label: "Total Materi",
      value: stats ? String(stats.courses.total) : "—",
      note: stats ? `${stats.courses.published} dipublikasikan` : "Memuat..."
    },
    {
      label: "Total Video",
      value: stats ? String(stats.videos.total) : "—",
      note: stats ? `${stats.videos.published} dipublikasikan` : "Memuat..."
    },
    {
      label: "Pengguna Terdaftar",
      value: stats ? String(stats.users.total) : "—",
      note: "Dari tabel users"
    }
  ];

  const moduleCards = [
    {
      key: "courses",
      title: "Kelola Materi",
      desc: "Tambah, edit, hapus, dan atur status materi",
      action: "Buka kelola materi"
    },
    {
      key: "videos",
      title: "Kelola Video",
      desc: "Tambah, edit, hapus, dan atur tautan video",
      action: "Buka kelola video"
    },
    {
      key: "categories",
      title: "Kelola Kategori",
      desc: "Daftar kategori untuk filter materi dan video",
      action: "Atur kategori"
    },
    {
      key: "users",
      title: "Kelola Pengguna",
      desc: "Daftar akun terdaftar dan peran pengguna",
      action: "Lihat pengguna"
    }
  ];

  return (
    <section className="bg-brand-950 text-cream py-14">
      <div className="mx-auto max-w-6xl px-5">
        <p className="text-gold text-xs font-bold tracking-[0.18em] uppercase">
          Panel admin
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
          Dashboard Admin
        </h1>
        <p className="text-cream/70 mt-2 max-w-xl">
          Statistik langsung dari database serta pengelolaan materi, video,
          kategori, dan pengguna.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {summaryCards.map((s) => (
            <div key={s.label} className="bg-brand-900 rounded-2xl p-5">
              <p className="text-cream/65 text-sm">{s.label}</p>
              <p className="mt-2 text-3xl font-extrabold">{s.value}</p>
              <p className="text-gold mt-1 text-xs font-semibold">{s.note}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-12 text-xl font-extrabold">Modul kelola konten</h2>
        <p className="text-cream/65 mt-1 text-sm">
          Akses cepat ke modul yang tersedia saat ini.
        </p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {moduleCards.map((m) => (
            <div
              key={m.key}
              className="border-cream/10 bg-brand-900 flex flex-col rounded-2xl border p-5"
            >
              <h3 className="font-bold">{m.title}</h3>
              <p className="text-cream/60 mt-1 flex-1 text-sm">{m.desc}</p>
              <button
                type="button"
                onClick={() => setActiveTab(m.key)}
                className="text-gold mt-5 self-start text-sm font-semibold hover:text-white"
              >
                {m.action} →
              </button>
            </div>
          ))}
        </div>

        {error && (
          <p
            role="alert"
            className="bg-maroon/20 text-cream mt-6 rounded-xl px-4 py-3 text-sm font-semibold"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="bg-leaf-soft text-brand-950 mt-6 rounded-xl px-4 py-3 text-sm font-semibold"
          >
            {notice}
          </p>
        )}

        <div className="mt-10 flex flex-wrap gap-2.5">
          {[
            { key: "courses", label: `Materi (${courses.length})` },
            { key: "videos", label: `Video (${videos.length})` },
            { key: "categories", label: `Kategori (${categories.length})` },
            { key: "users", label: `Pengguna (${users.length})` }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full px-5 py-2 text-sm font-bold ${
                activeTab === tab.key
                  ? "bg-gold text-brand-950"
                  : "bg-brand-900 text-cream/75 hover:text-cream"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-cream/70 mt-6 text-sm">Memuat data...</p>
        ) : activeTab === "courses" ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleCourseSubmit}
              className="border-cream/10 bg-brand-900 space-y-4 rounded-2xl border p-6 lg:col-span-2"
            >
              <h2 className="text-lg font-bold">
                {courseForm.id
                  ? `Edit Materi #${courseForm.id}`
                  : "Tambah Materi"}
              </h2>
              <input
                type="text"
                required
                placeholder="Judul materi"
                value={courseForm.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setCourseForm((prev) => ({
                    ...prev,
                    title,
                    slug: toSlug(title)
                  }));
                }}
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Slug"
                value={courseForm.slug}
                onChange={(e) =>
                  setCourseForm((prev) => ({ ...prev, slug: e.target.value }))
                }
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
              <select
                value={courseForm.category}
                onChange={(e) =>
                  setCourseForm((prev) => ({
                    ...prev,
                    category: e.target.value
                  }))
                }
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={courseForm.status}
                onChange={(e) =>
                  setCourseForm((prev) => ({ ...prev, status: e.target.value }))
                }
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              >
                <option value="published">published</option>
                <option value="draft">draft</option>
              </select>
              <input
                type="text"
                placeholder="Ringkasan singkat"
                value={courseForm.excerpt}
                onChange={(e) =>
                  setCourseForm((prev) => ({
                    ...prev,
                    excerpt: e.target.value
                  }))
                }
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Isi Materi
                </label>

                <RichTextEditor
                  value={courseForm.body_markdown}
                  onChange={(value) =>
                    setCourseForm((prev) => ({
                      ...prev,
                      body_markdown: value
                    }))
                  }
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-gold text-brand-950 rounded-full px-5 py-2.5 text-sm font-extrabold disabled:opacity-60"
                >
                  {saving
                    ? "Menyimpan..."
                    : courseForm.id
                      ? "Simpan Perubahan"
                      : "Tambah Materi"}
                </button>
                {courseForm.id && (
                  <button
                    type="button"
                    onClick={() => setCourseForm(makeEmptyCourse(categories))}
                    className="border-cream/25 rounded-full border px-4 py-2.5 text-sm font-semibold"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="border-cream/10 bg-brand-900 space-y-3 rounded-2xl border p-6 lg:col-span-2">
              <h2 className="text-lg font-bold">Daftar Materi</h2>
              {courses.length === 0 ? (
                <p className="text-cream/65 text-sm">
                  Belum ada materi di database.
                </p>
              ) : (
                courses.map((item) => (
                  <div
                    key={item.id}
                    className="bg-brand-950/60 flex flex-wrap items-center justify-between gap-4 rounded-xl p-4"
                  >
                    <div>
                      <p className="text-gold text-xs font-bold">
                        {item.category || "Tanpa Kategori"} • {item.status}
                      </p>
                      <h3 className="font-bold">{item.title}</h3>
                      <p className="text-cream/60 text-xs">/{item.slug}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCourseForm({
                            id: item.id,
                            title: item.title,
                            slug: item.slug,
                            excerpt: item.excerpt ?? "",
                            body_markdown: item.body_markdown,
                            category: item.category || categories[0] || "",
                            status: item.status || "draft"
                          })
                        }
                        className="border-cream/25 hover:bg-cream/10 rounded-lg border px-3 py-1.5 text-xs font-bold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCourseDelete(item.id)}
                        className="bg-maroon text-cream hover:bg-maroon-dark rounded-lg px-3 py-1.5 text-xs font-bold"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : activeTab === "videos" ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleVideoSubmit}
              className="border-cream/10 bg-brand-900 space-y-4 rounded-2xl border p-6"
            >
              <h2 className="text-lg font-bold">
                {videoForm.id ? `Edit Video #${videoForm.id}` : "Tambah Video"}
              </h2>
              <input
                type="text"
                required
                placeholder="Judul video"
                value={videoForm.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setVideoForm((prev) => ({
                    ...prev,
                    title,
                    slug: prev.id ? prev.slug : toSlug(title)
                  }));
                }}
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Slug"
                value={videoForm.slug}
                onChange={(e) =>
                  setVideoForm((prev) => ({ ...prev, slug: e.target.value }))
                }
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                placeholder="YouTube ID (contoh: dQw4w9WgXcQ)"
                value={videoForm.youtube_id}
                onChange={(e) =>
                  setVideoForm((prev) => ({
                    ...prev,
                    youtube_id: e.target.value
                  }))
                }
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
              <select
                value={videoForm.category}
                onChange={(e) =>
                  setVideoForm((prev) => ({
                    ...prev,
                    category: e.target.value
                  }))
                }
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Durasi (detik)"
                value={videoForm.duration_seconds}
                onChange={(e) =>
                  setVideoForm((prev) => ({
                    ...prev,
                    duration_seconds: e.target.value
                  }))
                }
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={4}
                placeholder="Deskripsi video"
                value={videoForm.description}
                onChange={(e) =>
                  setVideoForm((prev) => ({
                    ...prev,
                    description: e.target.value
                  }))
                }
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={videoForm.is_published}
                  onChange={(e) =>
                    setVideoForm((prev) => ({
                      ...prev,
                      is_published: e.target.checked
                    }))
                  }
                />
                Publikasikan video
              </label>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-gold text-brand-950 rounded-full px-5 py-2.5 text-sm font-extrabold disabled:opacity-60"
                >
                  {saving
                    ? "Menyimpan..."
                    : videoForm.id
                      ? "Simpan Perubahan"
                      : "Tambah Video"}
                </button>
                {videoForm.id && (
                  <button
                    type="button"
                    onClick={() => setVideoForm(makeEmptyVideo(categories))}
                    className="border-cream/25 rounded-full border px-4 py-2.5 text-sm font-semibold"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="border-cream/10 bg-brand-900 space-y-3 rounded-2xl border p-6 lg:col-span-2">
              <h2 className="text-lg font-bold">Daftar Video</h2>
              {videos.length === 0 ? (
                <p className="text-cream/65 text-sm">
                  Belum ada video di database.
                </p>
              ) : (
                videos.map((vid) => (
                  <div
                    key={vid.id}
                    className="bg-brand-950/60 flex flex-wrap items-center justify-between gap-4 rounded-xl p-4"
                  >
                    <div>
                      <p className="text-gold text-xs font-bold">
                        {vid.category || "Tanpa Kategori"} •{" "}
                        {vid.is_published ? "Published" : "Draft"}
                      </p>
                      <h3 className="font-bold">{vid.title}</h3>
                      <p className="text-cream/60 text-xs">
                        YouTube ID: {vid.youtube_id}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setVideoForm({
                            id: vid.id,
                            title: vid.title,
                            slug: vid.slug,
                            youtube_id: vid.youtube_id,
                            description: vid.description ?? "",
                            category: vid.category || categories[0] || "",
                            duration_seconds: vid.duration_seconds ?? 0,
                            is_published: Boolean(vid.is_published)
                          })
                        }
                        className="border-cream/25 hover:bg-cream/10 rounded-lg border px-3 py-1.5 text-xs font-bold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVideoDelete(vid.id)}
                        className="bg-maroon text-cream hover:bg-maroon-dark rounded-lg px-3 py-1.5 text-xs font-bold"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : activeTab === "categories" ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <form
              onSubmit={handleAddCategory}
              className="border-cream/10 bg-brand-900 space-y-4 rounded-2xl border p-6"
            >
              <h2 className="text-lg font-bold">Tambah Kategori</h2>

              <input
                type="text"
                required
                placeholder="Nama kategori baru"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />

              <button
                type="submit"
                className="bg-gold text-brand-950 rounded-full px-5 py-2.5 text-sm font-extrabold"
              >
                Simpan Kategori
              </button>
            </form>

            <div className="border-cream/10 bg-brand-900 space-y-3 rounded-2xl border p-6 lg:col-span-2">
              <h2 className="text-lg font-bold">Daftar Kategori</h2>

              {categoryRows.length === 0 ? (
                <p className="text-cream/65 text-sm">Belum ada kategori.</p>
              ) : (
                categoryRows.map((cat) => (
                  <div
                    key={cat.id}
                    className="bg-brand-950/60 flex flex-wrap items-center justify-between gap-4 rounded-xl p-4"
                  >
                    {editingCategory?.id === cat.id ? (
                      <form
                        onSubmit={handleEditCategory}
                        className="flex flex-1 flex-wrap gap-2"
                      >
                        <input
                          type="text"
                          required
                          value={editingCategoryName}
                          onChange={(e) =>
                            setEditingCategoryName(e.target.value)
                          }
                          className="border-cream/15 bg-brand-900 text-cream min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm"
                        />

                        <button
                          type="submit"
                          className="bg-gold text-brand-950 rounded-lg px-3 py-2 text-xs font-bold"
                        >
                          Simpan
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingCategory(null);
                            setEditingCategoryName("");
                          }}
                          className="bg-brand-800 text-cream rounded-lg px-3 py-2 text-xs font-bold"
                        >
                          Batal
                        </button>
                      </form>
                    ) : (
                      <>
                        <span className="font-semibold">{cat.name}</span>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCategory(cat);
                              setEditingCategoryName(cat.name);
                            }}
                            className="bg-gold text-brand-950 rounded-lg px-3 py-1.5 text-xs font-bold"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveCategory(cat.id)}
                            className="bg-maroon text-cream hover:bg-maroon-dark rounded-lg px-3 py-1.5 text-xs font-bold"
                          >
                            Hapus
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="border-cream/10 bg-brand-900 mt-6 rounded-2xl border p-6">
            <h2 className="text-lg font-bold">Daftar Pengguna</h2>
            {users.length === 0 ? (
              <p className="text-cream/65 mt-3 text-sm">
                Belum ada pengguna terdaftar.
              </p>
            ) : (
              <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <form
                  onSubmit={handleUserSubmit}
                  className="border-cream/10 bg-brand-900 space-y-4 rounded-2xl border p-6"
                >
                  <h2 className="text-lg font-bold">
                    {userForm.id
                      ? `Edit Pengguna #${userForm.id}`
                      : "Tambah Pengguna"}
                  </h2>
                  <input
                    type="text"
                    required
                    placeholder="Nama lengkap"
                    value={userForm.name}
                    onChange={(e) =>
                      setUserForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email"
                    value={userForm.email}
                    onChange={(e) =>
                      setUserForm((prev) => ({
                        ...prev,
                        email: e.target.value
                      }))
                    }
                    className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  />
                  <select
                    value={userForm.role}
                    onChange={(e) =>
                      setUserForm((prev) => ({ ...prev, role: e.target.value }))
                    }
                    className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  >
                    <option value="petani">petani</option>
                    <option value="penyuluh">penyuluh</option>
                    <option value="admin">admin</option>
                  </select>
                  <input
                    type="password"
                    required={!userForm.id}
                    minLength={userForm.password ? 8 : undefined}
                    placeholder={
                      userForm.id
                        ? "Kata sandi baru (kosongkan jika tidak diubah)"
                        : "Kata sandi (minimal 8 karakter)"
                    }
                    value={userForm.password}
                    onChange={(e) =>
                      setUserForm((prev) => ({
                        ...prev,
                        password: e.target.value
                      }))
                    }
                    className="border-cream/15 bg-brand-950 text-cream w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-gold text-brand-950 rounded-full px-5 py-2.5 text-sm font-extrabold disabled:opacity-60"
                    >
                      {saving
                        ? "Menyimpan..."
                        : userForm.id
                          ? "Simpan Perubahan"
                          : "Tambah Pengguna"}
                    </button>
                    {userForm.id && (
                      <button
                        type="button"
                        onClick={() => setUserForm(emptyUserForm)}
                        className="border-cream/25 rounded-full border px-4 py-2.5 text-sm font-semibold"
                      >
                        Batal
                      </button>
                    )}
                  </div>
                </form>

                <div className="border-cream/10 bg-brand-900 space-y-3 rounded-2xl border p-6 lg:col-span-2">
                  <h2 className="text-lg font-bold">Daftar Pengguna</h2>
                  {users.length === 0 ? (
                    <p className="text-cream/65 text-sm">
                      Belum ada pengguna terdaftar.
                    </p>
                  ) : (
                    users.map((u) => (
                      <div
                        key={u.id}
                        className="bg-brand-950/60 flex flex-wrap items-center justify-between gap-4 rounded-xl p-4"
                      >
                        <div>
                          <p className="font-bold">
                            #{u.id} • {u.name}
                          </p>
                          <p className="text-cream/65 text-xs">{u.email}</p>
                          <p className="text-cream/55 mt-1 text-xs">
                            Role:{" "}
                            <span className="text-gold font-bold">
                              {u.role}
                            </span>{" "}
                            • {u.created_at}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setUserForm({
                                id: u.id,
                                name: u.name,
                                email: u.email,
                                role: u.role || "petani",
                                password: ""
                              })
                            }
                            className="border-cream/25 hover:bg-cream/10 rounded-lg border px-3 py-1.5 text-xs font-bold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUserDelete(u.id)}
                            className="bg-maroon text-cream hover:bg-maroon-dark rounded-lg px-3 py-1.5 text-xs font-bold"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
