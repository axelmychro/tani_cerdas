import { authenticateRequest } from "./auth.js";

export default async function progressRoutes(fastify, options) {
  const { database } = options;

  function requireLogin(request, reply) {
    authenticateRequest(database, request, reply);
    return !reply.sent;
  }

  function addActivity(userId, type, description, referenceId = null) {
    database.prepare(`
      INSERT INTO learning_activity
      (user_id, activity_type, description, reference_id)
      VALUES (?, ?, ?, ?)
    `).run(userId, type, description, referenceId);
  }

  // Mengambil ringkasan progres pengguna yang sedang login
  fastify.get("/api/progress/summary", function (request, reply) {
    if (!requireLogin(request, reply)) return;

    const userId = request.user.id;

    const materials = database.prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(is_completed) AS completed
      FROM material_progress
      WHERE user_id = ?
    `).get(userId);

    const videos = database.prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(is_completed) AS completed,
        SUM(watch_seconds) AS watch_seconds
      FROM video_progress
      WHERE user_id = ?
    `).get(userId);

    const quizzes = database.prepare(`
      SELECT COUNT(*) AS total,
             AVG(score) AS average_score
      FROM quiz_attempts
      WHERE user_id = ?
    `).get(userId);

    const sessions = database.prepare(`
      SELECT COUNT(DISTINCT date(created_at)) AS total
      FROM learning_activity
      WHERE user_id = ?
    `).get(userId);

    return reply.send({
      materials: {
        total: materials.total || 0,
        completed: materials.completed || 0
      },
      videos: {
        total: videos.total || 0,
        completed: videos.completed || 0,
        watchSeconds: videos.watch_seconds || 0
      },
      quizzes: {
        total: quizzes.total || 0,
        averageScore: quizzes.average_score
          ? Math.round(quizzes.average_score)
          : 0
      },
      learningSessions: sessions.total || 0
    });
  });

  // Mengambil riwayat aktivitas belajar
  fastify.get("/api/progress/activities", function (request, reply) {
    if (!requireLogin(request, reply)) return;

    const activities = database.prepare(`
      SELECT activity_type, description, reference_id, created_at
      FROM learning_activity
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 30
    `).all(request.user.id);

    return reply.send({ data: activities });
  });


  // Mengambil status progres satu materi
  fastify.get("/api/progress/material/:courseId", function (request, reply) {
    if (!requireLogin(request, reply)) return;

    const courseId = Number(request.params.courseId);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return reply.code(400).send({ error: "ID materi tidak valid." });
    }

    const progress = database.prepare(`
      SELECT is_completed, last_read_at, completed_at
      FROM material_progress
      WHERE user_id = ? AND course_id = ?
    `).get(request.user.id, courseId);

    return reply.send({
      data: progress
        ? {
            isCompleted: progress.is_completed === 1,
            lastReadAt: progress.last_read_at,
            completedAt: progress.completed_at
          }
        : {
            isCompleted: false,
            lastReadAt: null,
            completedAt: null
          }
    });
  });

  // Mencatat ketika pengguna membuka materi
  fastify.post("/api/progress/material/:courseId/open", function (request, reply) {
    if (!requireLogin(request, reply)) return;

    const courseId = Number(request.params.courseId);
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return reply.code(400).send({ error: "ID materi tidak valid." });
    }

    const course = database.prepare(
      "SELECT id, title FROM course WHERE id = ?"
    ).get(courseId);

    if (!course) {
      return reply.code(404).send({ error: "Materi tidak ditemukan." });
    }

    const userId = request.user.id;

    database.prepare(`
      INSERT INTO material_progress (user_id, course_id)
      VALUES (?, ?)
      ON CONFLICT(user_id, course_id)
      DO UPDATE SET last_read_at = CURRENT_TIMESTAMP
    `).run(userId, courseId);

    addActivity(
      userId,
      "material_opened",
      `Membuka materi ${course.title}`,
      courseId
    );

    return reply.send({ success: true });
  });

  // Menandai materi selesai
  fastify.post("/api/progress/material/:courseId/complete", function (request, reply) {
    if (!requireLogin(request, reply)) return;

    const courseId = Number(request.params.courseId);
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return reply.code(400).send({ error: "ID materi tidak valid." });
    }

    const course = database.prepare(
      "SELECT id, title FROM course WHERE id = ?"
    ).get(courseId);

    if (!course) {
      return reply.code(404).send({ error: "Materi tidak ditemukan." });
    }

    const userId = request.user.id;

    database.prepare(`
      INSERT INTO material_progress
        (user_id, course_id, is_completed, completed_at)
      VALUES (?, ?, 1, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id, course_id)
      DO UPDATE SET
        is_completed = 1,
        completed_at = COALESCE(completed_at, CURRENT_TIMESTAMP)
    `).run(userId, courseId);

    addActivity(
      userId,
      "material_completed",
      `Menyelesaikan materi ${course.title}`,
      courseId
    );

    return reply.send({ success: true });
  });

  // Mencatat progres menonton video
  fastify.post("/api/progress/video/:videoId", function (request, reply) {
    if (!requireLogin(request, reply)) return;

    const videoId = Number(request.params.videoId);
    const watchSeconds = Number(request.body?.watchSeconds ?? 0);
    const completed = request.body?.completed === true;

    if (
      !Number.isInteger(videoId) || videoId <= 0 ||
      !Number.isFinite(watchSeconds) || watchSeconds < 0
    ) {
      return reply.code(400).send({ error: "Data progres video tidak valid." });
    }

    const video = database.prepare(
      "SELECT id, title FROM videos WHERE id = ?"
    ).get(videoId);

    if (!video) {
      return reply.code(404).send({ error: "Video tidak ditemukan." });
    }

    const userId = request.user.id;

    database.prepare(`
      INSERT INTO video_progress
        (user_id, video_id, watch_seconds, is_completed, completed_at)
      VALUES (?, ?, ?, ?, CASE WHEN ? = 1 THEN CURRENT_TIMESTAMP ELSE NULL END)
      ON CONFLICT(user_id, video_id)
      DO UPDATE SET
        watch_seconds = MAX(video_progress.watch_seconds, excluded.watch_seconds),
        is_completed = MAX(video_progress.is_completed, excluded.is_completed),
        completed_at = CASE
          WHEN excluded.is_completed = 1
          THEN COALESCE(video_progress.completed_at, CURRENT_TIMESTAMP)
          ELSE video_progress.completed_at
        END,
        last_watched_at = CURRENT_TIMESTAMP
    `).run(
      userId,
      videoId,
      Math.floor(watchSeconds),
      completed ? 1 : 0,
      completed ? 1 : 0
    );

    addActivity(
      userId,
      completed ? "video_completed" : "video_watched",
      completed
        ? `Menyelesaikan video ${video.title}`
        : `Menonton video ${video.title}`,
      videoId
    );

    return reply.send({ success: true });
  });

  // Menyimpan hasil pengerjaan kuis
  fastify.post("/api/progress/quiz", function (request, reply) {
    if (!requireLogin(request, reply)) return;

    const { quizName, score, totalQuestions } = request.body ?? {};

    if (
      !quizName ||
      !Number.isInteger(score) ||
      !Number.isInteger(totalQuestions) ||
      totalQuestions <= 0 ||
      score < 0 ||
      score > totalQuestions
    ) {
      return reply.code(400).send({ error: "Data hasil kuis tidak valid." });
    }

    const userId = request.user.id;

    database.prepare(`
      INSERT INTO quiz_attempts
        (user_id, quiz_name, score, total_questions)
      VALUES (?, ?, ?, ?)
    `).run(userId, String(quizName), score, totalQuestions);

    addActivity(
      userId,
      "quiz_completed",
      `Mengerjakan kuis ${quizName}: ${score}/${totalQuestions}`
    );

    return reply.send({ success: true });
  });
}