import http from "http";
import { Server } from "socket.io";
import app from "./app";
import { ENV } from "./config/env";
import { connectDB } from "./config/db";
import { logger } from "./utils/logger";
import { setupSockets } from "./sockets";
import { startExpiryMonitor } from "./jobs/expiry";
import { startCleanupScheduler } from "./jobs/cleanup";

const startServer = async (): Promise<void> => {
  try {
    // 1. Establish Database Connection
    await connectDB();

    // 2. Initialize HTTP server around express app instance
    const server = http.createServer(app);

    // 3. Attach Socket.IO
    const io = new Server(server, {
      cors: {
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true,
      },
    });

    // 4. Configure Socket event listeners
    setupSockets(io);

    // 5. Spin up Automated Background Schedulers (Crons)
    startExpiryMonitor();
    startCleanupScheduler();

    // 6. Listen
    server.listen(ENV.PORT, () => {
      logger.info(`===============================================`);
      logger.info(` SPARESHARE BACKEND SERVER ACTIVE `);
      logger.info(` Port: ${ENV.PORT} `);
      logger.info(` Environment: ${ENV.NODE_ENV} `);
      logger.info(` API docs/entry: http://localhost:${ENV.PORT}/api `);
      logger.info(`===============================================`);
    });

    // Handle Graceful Termination
    const gracefulShutdown = () => {
      logger.info("Termination signal received. Shutting down server gracefully...");
      server.close(() => {
        logger.info("HTTP Server closed.");
        process.exit(0);
      });
    };

    process.on("SIGTERM", gracefulShutdown);
    process.on("SIGINT", gracefulShutdown);

  } catch (error) {
    logger.error("Fatal exception during server startup initialization: %O", error);
    process.exit(1);
  }
};

startServer();
