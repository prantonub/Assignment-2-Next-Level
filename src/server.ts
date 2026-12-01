
import app from "./app";
import pool from "./config/db";
import { env } from "./config/env";

const startServer = async (): Promise<void> => {
  try {
    // Verify database connection
    await pool.query("SELECT 1");

    console.log("Neon PostgreSQL connected successfully");

    // Start Express server
    const server = app.listen(env.PORT, "0.0.0.0", () => {
      console.log(`EventHive API running on port ${env.PORT}`);
    });

    // Graceful shutdown
    const shutdown = async () => {
      console.log("Shutting down EventHive API...");

      server.close(async () => {
        await pool.end();
        console.log("Server and database pool closed");
        process.exit(0);
      });
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
  } catch (error) {
    console.error("Failed to start EventHive:", error);
    await pool.end();
    process.exit(1);
  }
};

startServer();
