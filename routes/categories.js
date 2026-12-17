
export default async function categoriesRoutes(fastify, options) {
  const { database } = options;

  fastify.get("/api/categories", function (request, reply) {
    const rows = database
      .prepare("SELECT * FROM categories ORDER BY name ASC")
      .all();

    return reply.send({ data: rows });
  });

  fastify.post("/api/categories", function (request, reply) {
    const { name } = request.body ?? {};

    if (!name || !name.trim()) {
      return reply.code(400).send({ error: "Nama kategori wajib diisi" });
    }

    const cleanName = name.trim();
    const slug = cleanName
      .toLowerCase()
      .replace(/&/g, "dan")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    try {
      const info = database
        .prepare("INSERT INTO categories (name, slug) VALUES (?, ?)")
        .run(cleanName, slug);

      const created = database
        .prepare("SELECT * FROM categories WHERE id = ?")
        .get(info.lastInsertRowid);

      return reply.code(201).send({ data: created });
    } catch (err) {
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return reply.code(409).send({ error: "Kategori sudah tersedia" });
      }
      throw err;
    }
  });

  // Mengubah nama kategori
  fastify.put("/api/categories/:id", function (request, reply) {
    const id = Number(request.params.id);
    const existing = database
      .prepare("SELECT * FROM categories WHERE id = ?")
      .get(id);

    if (!existing) {
      return reply.code(404).send({ error: "Kategori tidak ditemukan" });
    }

    const { name } = request.body ?? {};

    if (!name || !name.trim()) {
      return reply.code(400).send({ error: "Nama kategori wajib diisi" });
    }

    const cleanName = name.trim();
    const slug = cleanName
      .toLowerCase()
      .replace(/&/g, "dan")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    try {
      database.exec("BEGIN IMMEDIATE");

      try {
        database
          .prepare("UPDATE categories SET name = ?, slug = ? WHERE id = ?")
          .run(cleanName, slug, id);

        database
          .prepare("UPDATE course SET category = ? WHERE category = ?")
          .run(cleanName, existing.name);

        database
          .prepare("UPDATE videos SET category = ? WHERE category = ?")
          .run(cleanName, existing.name);

        database.exec("COMMIT");
      } catch (error) {
        database.exec("ROLLBACK");
        throw error;
      }

      const updated = database
        .prepare("SELECT * FROM categories WHERE id = ?")
        .get(id);

      return reply.send({ data: updated });
    } catch (err) {
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return reply.code(409).send({ error: "Kategori sudah tersedia" });
      }
      throw err;
    }
  });

  // Menghapus kategori
  fastify.delete("/api/categories/:id", function (request, reply) {
    const id = Number(request.params.id);
    const existing = database
      .prepare("SELECT * FROM categories WHERE id = ?")
      .get(id);

    if (!existing) {
      return reply.code(404).send({ error: "Kategori tidak ditemukan" });
    }

    const usedInCourses = database
      .prepare("SELECT COUNT(*) AS total FROM course WHERE category = ?")
      .get(existing.name).total;

    const usedInVideos = database
      .prepare("SELECT COUNT(*) AS total FROM videos WHERE category = ?")
      .get(existing.name).total;

    if (usedInCourses > 0 || usedInVideos > 0) {
      return reply.code(409).send({
        error: "Kategori masih digunakan oleh materi atau video. Pindahkan isinya terlebih dahulu."
      });
    }

    database.prepare("DELETE FROM categories WHERE id = ?").run(id);

    return reply.send({ deleted: true, id });
  });
}
