import fs from "node:fs";
import { createApp } from "./app.js";
import { config } from "./config/index.js";
import { logger } from "./config/logger.js";
import "./config/prisma.js";
import { ensureDatabaseSeeded } from "./config/seed.js";

fs.mkdirSync(config.app.uploadDir, { recursive: true });

const app = createApp();
const PORT = Number(process.env.PORT) || config.app.port || 4000;

const server = app.listen(PORT, "0.0.0.0", () => {
  logger.info(
    {
      port: PORT,
      host: "0.0.0.0",
      env: config.app.env,
      apiPrefix: config.app.apiPrefix,
    },
    "Smart Support Desk backend started",
  );
  void ensureDatabaseSeeded();
});

process.on("unhandledRejection", (err: unknown) => {
  logger.error(err, "Unhandled rejection");
  process.exit(1);
});

process.on("uncaughtException", (err: unknown) => {
  logger.error(err, "Uncaught exception");
  process.exit(1);
});

export default server;
