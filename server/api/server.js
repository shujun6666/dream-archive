import "../config/env.js";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createApiServer } from "./http.js";
import { openRepository } from "../db/repository.js";

const dbPath = resolve(process.env.SQLITE_PATH ?? "data/unconscious-theatre.sqlite");
mkdirSync(dirname(dbPath), { recursive: true });

const repository = openRepository(dbPath);
repository.seed();

const port = Number(process.env.PORT ?? 8787);
const server = createApiServer(repository);

server.listen(port, "127.0.0.1", () => {
  console.log(`API listening on http://127.0.0.1:${port}`);
});
