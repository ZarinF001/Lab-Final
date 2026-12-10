import app from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import { config } from "./config/env.js";

await connectDatabase();
const server = app.listen(config.port, () => {
  console.log(`API listening at http://localhost:${config.port}`);
});

async function shutdown() {
  server.close(async () => {
    await disconnectDatabase();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
