import { app } from "./app.js";
import { connectToDatabase } from "./config/database.js";
import { env } from "./config/env.js";

await connectToDatabase();

const server = app.listen(env.PORT, () => {
  console.log(`TaskFlow API listening on port ${env.PORT}`);
});

async function shutdown() {
  server.close(async () => {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
