export default async function videosRoutes(fastify, options) {
  const { database } = options;

  fastify.get("/api/videos", function (request, reply) {
    const { category, published } = request.query;
    const conditions = [];
    const params = [];

    if (category && category !== "Semua") {
      conditions.push("category = ?");
      params.push(category);
    }
    if (published === "1" || published === "true") {
      conditions.push("is_published = 1");
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const rows = database
      .prepare(
        `SELECT id, title, slug, youtube_id, description, category, duration_seconds, is_published, author_id, created_at
         FROM videos
         ${whereClause}
         ORDER BY created_at DESC, id DESC`
      )
      .all(...params);

    reply.send({ data: rows });
  });

  fastify.post("/api/videos", function (request, reply) {
    const {
      title,
      slug,
      youtube_id,
      description = "",
      category = null,
      duration_seconds = null,
      is_published = 0,
      author_id = null
    } = request.body ?? {};

    if (!title || !slug || !youtube_id) {
      return reply
        .code(400)
        .send({ error: "Field title, slug, dan youtube_id wajib diisi" });
    }

    try {
      const info = database
        .prepare(
          `INSERT INTO videos (title, slug, youtube_id, description, category, duration_seconds, is_published, author_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          title,
          slug,
          youtube_id,
          description,
          category,
          duration_seconds,
          is_published ? 1 : 0,
          author_id
        );

      const created = database
        .prepare("SELECT * FROM videos WHERE id = ?")
        .get(info.lastInsertRowid);

      return reply.code(201).send({ data: created });
    } catch (err) {
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return reply.code(409).send({ error: "Slug video sudah digunakan" });
      }
      throw err;
    }
  });

  fastify.put("/api/videos/:id", function (request, reply) {
    const id = Number(request.params.id);
    const existing = database
      .prepare("SELECT * FROM videos WHERE id = ?")
      .get(id);

    if (!existing) {
      return reply.code(404).send({ error: "Video tidak ditemukan" });
    }

    const {
      title = existing.title,
      slug = existing.slug,
      youtube_id = existing.youtube_id,
      description = existing.description,
      category = existing.category,
      duration_seconds = existing.duration_seconds,
      is_published = existing.is_published
    } = request.body ?? {};

    try {
      database
        .prepare(
          `UPDATE videos
           SET title = ?, slug = ?, youtube_id = ?, description = ?, category = ?, duration_seconds = ?, is_published = ?
           WHERE id = ?`
        )
        .run(
          title,
          slug,
          youtube_id,
          description,
          category,
          duration_seconds,
          is_published ? 1 : 0,
          id
        );

      const updated = database
        .prepare("SELECT * FROM videos WHERE id = ?")
        .get(id);
      return reply.send({ data: updated });
    } catch (err) {
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return reply.code(409).send({ error: "Slug video sudah digunakan" });
      }
      throw err;
    }
  });

  fastify.delete("/api/videos/:id", function (request, reply) {
    const id = Number(request.params.id);
    const info = database.prepare("DELETE FROM videos WHERE id = ?").run(id);

    if (info.changes === 0) {
      return reply.code(404).send({ error: "Video tidak ditemukan" });
    }

    return reply.send({ deleted: true, id });
  });
}
