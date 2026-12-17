import { authenticateRequest } from "./auth.js";

export default async function progressRoutes(fastify, options) {
  const { database } = options;

  function checkUser(request, reply) {
    authenticateRequest(database, request, reply);
    if (reply.sent) return null;
    return request.user;
  }

// Mengambil status progres satu materi
  fastify.get("/api/progress/materials/:id", async (request, reply) => {
    const user = checkUser(request, reply);
    if (!user) return;

    const courseId = Number(request.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return reply.code(400).send({ message: "ID materi tidak valid." });
    }

    const progress = database.prepare(`
      SELECT is_completed
      FROM material_progress
      WHERE user_id = ? AND course_id = ?
    `).get(user.id, courseId);

    return {
      data: {
        isCompleted: progress?.is_completed === 1
      }
    };
  });

  // Mengambil seluruh progres belajar pengguna
  fastify.get("/api/progress", async (request, reply) => {
    const user = checkUser(request, reply);
    if (!user) return;

    const materials = database.prepare(`
      SELECT
        COUNT(*) AS total,
        COALESCE(SUM(is_completed), 0) AS completed
      FROM material_progress
      WHERE user_id = ?
    `).get(user.id);

    const videos = database.prepare(`
      SELECT
        COUNT(*) AS total,
        COALESCE(SUM(is_completed), 0) AS completed,
        COALESCE(SUM(watch_seconds), 0) AS watch_seconds
      FROM video_progress
      WHERE user_id = ?
    `).get(user.id);

    const quizzes = database.prepare(`
      SELECT
        COUNT(*) AS attempts,
        COALESCE(AVG(
          CASE
            WHEN total_questions > 0
            THEN score * 100.0 / total_questions
          END
        ), 0) AS average_score
      FROM quiz_attempts
      WHERE user_id = ?
    `).get(user.id);

    const categories = database.prepare(`
    SELECT
        c.category AS name,
        COUNT(c.id) AS total,
        COALESCE(
        SUM(CASE WHEN mp.is_completed = 1 THEN 1 ELSE 0 END),
        0
        ) AS completed
    FROM course c
    LEFT JOIN material_progress mp
        ON mp.course_id = c.id
        AND mp.user_id = ?
    GROUP BY c.category
    `).all(user.id);

    const activities = database.prepare(`
      SELECT activity_type, description, created_at
      FROM learning_activity
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 100
    `).all(user.id);

    return {
      data: {
        materials,
        videos,
        quizzes,
        categories,
        activities
      }
    };
  });

  // Mencatat ketika materi dibuka
  fastify.post("/api/progress/materials/:id/open", async (request, reply) => {
    const user = checkUser(request, reply);
    if (!user) return;

    const courseId = Number(request.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return reply.code(400).send({ message: "ID materi tidak valid." });
    }

    const course = database.prepare(
      "SELECT id, title FROM course WHERE id = ?"
    ).get(courseId);

    if (!course) {
      return reply.code(404).send({ message: "Materi tidak ditemukan." });
    }

    database.prepare(`
      INSERT INTO material_progress (user_id, course_id, is_completed, last_read_at)
      VALUES (?, ?, 0, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id, course_id)
      DO UPDATE SET last_read_at = CURRENT_TIMESTAMP
    `).run(user.id, courseId);

    database.prepare(`
      INSERT INTO learning_activity
        (user_id, activity_type, description, reference_id)
      VALUES (?, 'material_open', ?, ?)
    `).run(user.id, `Membuka materi ${course.title}`, courseId);

    return { success: true };
  });

  // Menandai materi selesai
  fastify.post("/api/progress/materials/:id/complete", async (request, reply) => {
    const user = checkUser(request, reply);
    if (!user) return;

    const courseId = Number(request.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return reply.code(400).send({ message: "ID materi tidak valid." });
    }

    const course = database.prepare(
      "SELECT id, title FROM course WHERE id = ?"
    ).get(courseId);

    if (!course) {
      return reply.code(404).send({ message: "Materi tidak ditemukan." });
    }

    const previous = database.prepare(`
      SELECT is_completed FROM material_progress
      WHERE user_id = ? AND course_id = ?
    `).get(user.id, courseId);

    database.prepare(`
      INSERT INTO material_progress
        (user_id, course_id, is_completed, last_read_at, completed_at)
      VALUES (?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id, course_id)
      DO UPDATE SET
        is_completed = 1,
        last_read_at = CURRENT_TIMESTAMP,
        completed_at = COALESCE(material_progress.completed_at, CURRENT_TIMESTAMP)
    `).run(user.id, courseId);

    if (!previous?.is_completed) {
      database.prepare(`
        INSERT INTO learning_activity
          (user_id, activity_type, description, reference_id)
        VALUES (?, 'material_complete', ?, ?)
      `).run(user.id, `Menyelesaikan materi ${course.title}`, courseId);
    }

    return { success: true, message: "Progres materi berhasil disimpan." };
  });

  // Menyimpan posisi tontonan video
  fastify.post("/api/progress/videos/:id/watch", async (request, reply) => {
    const user = checkUser(request, reply);
    if (!user) return;

    const videoId = Number(request.params.id);
    const watchSeconds = request.body?.watch_seconds;

    if (!Number.isInteger(videoId) || videoId <= 0) {
      return reply.code(400).send({ message: "ID video tidak valid." });
    }

    if (!Number.isInteger(watchSeconds) || watchSeconds < 0) {
      return reply.code(400).send({ message: "Durasi tontonan tidak valid." });
    }

    const video = database.prepare(`
      SELECT id, duration_seconds FROM videos WHERE id = ?
    `).get(videoId);

    if (!video) {
      return reply.code(404).send({ message: "Video tidak ditemukan." });
    }

    const safeSeconds = video.duration_seconds
      ? Math.min(watchSeconds, video.duration_seconds)
      : watchSeconds;

    database.prepare(`
      INSERT INTO video_progress
        (user_id, video_id, watch_seconds, last_watched_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id, video_id)
      DO UPDATE SET
        watch_seconds = MAX(video_progress.watch_seconds, excluded.watch_seconds),
        last_watched_at = CURRENT_TIMESTAMP
    `).run(user.id, videoId, safeSeconds);

    return { success: true };
  });

  // Menandai video selesai
  fastify.post("/api/progress/videos/:id/complete", async (request, reply) => {
    const user = checkUser(request, reply);
    if (!user) return;

    const videoId = Number(request.params.id);

    if (!Number.isInteger(videoId) || videoId <= 0) {
      return reply.code(400).send({ message: "ID video tidak valid." });
    }

    const video = database.prepare(
      "SELECT id, title FROM videos WHERE id = ?"
    ).get(videoId);

    if (!video) {
      return reply.code(404).send({ message: "Video tidak ditemukan." });
    }

    const previous = database.prepare(`
      SELECT is_completed FROM video_progress
      WHERE user_id = ? AND video_id = ?
    `).get(user.id, videoId);

    database.prepare(`
      INSERT INTO video_progress
        (user_id, video_id, is_completed, completed_at)
      VALUES (?, ?, 1, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id, video_id)
      DO UPDATE SET
        is_completed = 1,
        completed_at = COALESCE(video_progress.completed_at, CURRENT_TIMESTAMP)
    `).run(user.id, videoId);

    if (!previous?.is_completed) {
      database.prepare(`
        INSERT INTO learning_activity
          (user_id, activity_type, description, reference_id)
        VALUES (?, 'video_complete', ?, ?)
      `).run(user.id, `Menyelesaikan video ${video.title}`, videoId);
    }

    return { success: true, message: "Progres video berhasil disimpan." };
  });

  // Menyimpan hasil kuis
  fastify.post("/api/progress/quizzes", async (request, reply) => {
    const user = checkUser(request, reply);
    if (!user) return;

    const { quiz_name, score, total_questions } = request.body ?? {};

    if (
      typeof quiz_name !== "string" ||
      !quiz_name.trim() ||
      !Number.isInteger(score) ||
      !Number.isInteger(total_questions) ||
      total_questions <= 0 ||
      score < 0 ||
      score > total_questions
    ) {
      return reply.code(400).send({ message: "Data hasil kuis tidak valid." });
    }

    const result = database.prepare(`
      INSERT INTO quiz_attempts
        (user_id, quiz_name, score, total_questions)
      VALUES (?, ?, ?, ?)
    `).run(user.id, quiz_name.trim(), score, total_questions);

    database.prepare(`
      INSERT INTO learning_activity
        (user_id, activity_type, description)
      VALUES (?, 'quiz_complete', ?)
    `).run(
      user.id,
      `Mengerjakan kuis ${quiz_name.trim()}: ${score}/${total_questions}`
    );

    return reply.code(201).send({
      success: true,
      id: Number(result.lastInsertRowid),
      message: "Hasil kuis berhasil disimpan."
    });
  });
}