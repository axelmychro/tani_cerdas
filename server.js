import Fastify from "fastify";
import cors from "@fastify/cors";
import database from "./database.js";
import coursesRoutes from "./routes/courses.js";

const isDevEnv = process.env.NODE_DEV === "1";

if (isDevEnv) {
  console.log("Hello, world. This is a development environment.");
}

const fastify = Fastify({
  logger: true
});

await fastify.register(cors, {
  origin: isDevEnv ? true : ["http://localhost:5173"]
});

await fastify.register(coursesRoutes, { database });

fastify.get("/", function (request, reply) {
  reply.send({ hello: "world" });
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
