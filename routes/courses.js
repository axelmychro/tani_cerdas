export default async function coursesRoutes(fastify, options) {
  const { database } = options;

  fastify.get("/api/courses", function (request, reply) {
    const { status, category, q } = request.query;
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push("status = ?");
      params.push(status);
    }
    if (category && category !== "Semua") {
      conditions.push("category = ?");
      params.push(category);
    }
    if (q) {
      conditions.push("(title LIKE ? OR excerpt LIKE ?)");
      params.push(`%${q}%`, `%${q}%`);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const rows = database
      .prepare(
        `SELECT id, title, slug, excerpt, body_markdown, category, status, author_id, created_at, updated_at
         FROM course
         ${whereClause}
         ORDER BY created_at DESC, id DESC`
      )
      .all(...params);

    reply.send({ data: rows });
  });

  fastify.get("/api/courses/:slug", function (request, reply) {
    const { slug } = request.params;
    const row = database
      .prepare(
        `SELECT id, title, slug, excerpt, body_markdown, category, status, author_id, created_at, updated_at
         FROM course
         WHERE slug = ?`
      )
      .get(slug);

    if (!row) {
      return reply.code(404).send({ error: "Materi tidak ditemukan" });
    }

    reply.send({ data: row });
  });

  fastify.post("/api/courses", function (request, reply) {
    const {
      title,
      slug,
      excerpt = "",
      body_markdown,
      category = null,
      status = "draft",
      author_id = null
    } = request.body ?? {};

    if (!title || !slug || !body_markdown) {
      return reply
        .code(400)
        .send({ error: "Field title, slug, dan body_markdown wajib diisi" });
    }

    try {
      const info = database
        .prepare(
          `INSERT INTO course (title, slug, excerpt, body_markdown, category, status, author_id)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(title, slug, excerpt, body_markdown, category, status, author_id);

      const created = database
        .prepare("SELECT * FROM course WHERE id = ?")
        .get(info.lastInsertRowid);

      return reply.code(201).send({ data: created });
    } catch (err) {
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return reply.code(409).send({ error: "Slug materi sudah digunakan" });
      }
      throw err;
    }
  });

  fastify.put("/api/courses/:id", function (request, reply) {
    const id = Number(request.params.id);
    const existing = database
      .prepare("SELECT * FROM course WHERE id = ?")
      .get(id);

    if (!existing) {
      return reply.code(404).send({ error: "Materi tidak ditemukan" });
    }

    const {
      title = existing.title,
      slug = existing.slug,
      excerpt = existing.excerpt,
      body_markdown = existing.body_markdown,
      category = existing.category,
      status = existing.status
    } = request.body ?? {};

    try {
      database
        .prepare(
          `UPDATE course
           SET title = ?, slug = ?, excerpt = ?, body_markdown = ?, category = ?, status = ?,
               updated_at = CURRENT_TIMESTAMP
           WHERE id = ?`
        )
        .run(title, slug, excerpt, body_markdown, category, status, id);

      const updated = database
        .prepare("SELECT * FROM course WHERE id = ?")
        .get(id);
      return reply.send({ data: updated });
    } catch (err) {
      if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
        return reply.code(409).send({ error: "Slug materi sudah digunakan" });
      }
      throw err;
    }
  });

  fastify.delete("/api/courses/:id", function (request, reply) {
    const id = Number(request.params.id);
    const info = database.prepare("DELETE FROM course WHERE id = ?").run(id);

    if (info.changes === 0) {
      return reply.code(404).send({ error: "Materi tidak ditemukan" });
    }

    return reply.send({ deleted: true, id });
  });
}
