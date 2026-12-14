import fs from "node:fs";
import Database from "better-sqlite3";
import Fastify from "fastify";

const local_package = JSON.parse(
  fs.readFileSync(new URL("./package.json", import.meta.url), "utf8")
);

/*
 * Database
 */

const db = new Database(`${local_package.name}.db`, { verbose: console.log });

/*
 * REST API
 */

const fastify = Fastify({
  logger: true
});
// Declare a route
fastify.get("/", function (request, reply) {
  reply.send({ hello: "world" });
});
// Run the server!
fastify.listen({ port: 7457 }, function (err, address) {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  // Server is now listening on ${address}
});
