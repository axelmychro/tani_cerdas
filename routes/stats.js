export default async function statsRoutes(fastify, options) {
  const { database } = options;

  fastify.get("/api/stats", function (request, reply) {
    const coursesTotal = database
      .prepare("SELECT COUNT(*) AS count FROM course")
      .get().count;
    const coursesPublished = database
      .prepare(
        "SELECT COUNT(*) AS count FROM course WHERE status = 'published'"
      )
      .get().count;

    const videosTotal = database
      .prepare("SELECT COUNT(*) AS count FROM videos")
      .get().count;
    const videosPublished = database
      .prepare("SELECT COUNT(*) AS count FROM videos WHERE is_published = 1")
      .get().count;

    const usersTotal = database
      .prepare("SELECT COUNT(*) AS count FROM users")
      .get().count;

    reply.send({
      data: {
        courses: { total: coursesTotal, published: coursesPublished },
        videos: { total: videosTotal, published: videosPublished },
        users: { total: usersTotal }
      }
    });
  });
}
