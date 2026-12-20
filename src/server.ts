
import app from "./app.js";
import config from "./config/env.js";
import { initDb } from "./config/db.js";

const server = async () => {
  try {
    await initDb();

    app.listen(config.port, () => {
      console.log(`EventHive server running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

void server();