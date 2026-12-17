import Fastify from "fastify";
import cors from "@fastify/cors";
import database from "./database.js";
import progressRoutes from "./routes/progress.js";
import authRoutes from "./routes/auth.js";
import coursesRoutes from "./routes/courses.js";
import videosRoutes from "./routes/videos.js";
import categoriesRoutes from "./routes/categories.js";
import statsRoutes from "./routes/stats.js";

const isDevEnv = process.env.NODE_DEV === "1";

if (isDevEnv) {
  console.log("Hello, world. This is a development environment.");
}

const fastify = Fastify({
  logger: true
});

await fastify.register(cors, {
  origin: isDevEnv ? true : ["http://localhost:5173"],
  methods: ["GET", "HEAD", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"]
});

fastify.get("/api/health", function (request, reply) {
  const row = database.prepare("SELECT 1 AS ok").get();
  reply.send({ status: "ok", db: row?.ok === 1 });
});

await fastify.register(authRoutes, { database });
await fastify.register(coursesRoutes, { database });
await fastify.register(videosRoutes, { database });
await fastify.register(categoriesRoutes, { database });
await fastify.register(statsRoutes, { database });
await fastify.register(progressRoutes, { database });

fastify.get("/", function (request, reply) {
  reply.send({ environment: isDevEnv ? "development" : "production" });
});

fastify.listen({ port: 7457 }, function (err, address) {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  if (isDevEnv) {
    fastify.log.info(`Server listening at ${address}`);
  }
});
