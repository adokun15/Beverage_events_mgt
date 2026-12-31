//Extenal Package
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import path from "node:path";

//Middlewares
import {
  errorLoggingMiddleWare,
  errorResponseHandler,
  RouteNotFoundHandler,
} from "./utils/middleware/error.js";

//Routes
import AuthRouter from "./auth/auth.route.js";
import EventRoute from "./events/events.route.js";
import BeverageRoute from "./beverages/beverages.routes.js";
import UserRouter from "./users/users.route.js";
import { AuthorizationClientRequest } from "./utils/middleware/auth.js";
import { createServer } from "node:http";
import pool from "./utils/database/index.js";

//dotenv.config({ path: ".env.local" });
dotenv.config({
  path: path.resolve("apps/api/.env.local"),
});

const app = express();
//const PORT = 8080;

app.use(cookieParser());
app.use(cors());
app.use(express.json());

//Auth
app.use("/v0.1/auth", AuthRouter);

//User
app.use("/v0.1/user", AuthorizationClientRequest, UserRouter);

//Events
app.use("/v0.1/events", AuthorizationClientRequest, EventRoute);

//all drinks
app.use("/v0.1/beverages", BeverageRoute);

app.get("/", (req, res) => {
  res.send("Welcome to BEMGS API!");
});

// 404 handler
app.use(RouteNotFoundHandler);
//app.use(methodNotAllowedHandler(['GET', 'POST', 'PUT', 'DELETE']));

// Global error handler - must be last middleware
app.use(errorResponseHandler);

//Log SomeEles
app.use(errorLoggingMiddleWare);



const PORT = Number(process.env.PORT) || 8080;

let server: ReturnType<typeof createServer> | undefined;
let isShuttingDown = false;

async function bootstrap() {
  try {
    // Verify database connectivity before starting.
    await pool.query("SELECT 1");
    console.log("Database connected.");

    server = createServer(app);

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Application startup failed:", error);

    await pool.end().catch(console.error);
    process.exitCode = 1;
  }
}

const gracefulShutdown = async (signal: string) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`${signal} received. Starting graceful shutdown...`);

  const timeout = setTimeout(() => {
    console.error("Shutdown timed out. Forcing exit.");

    server?.closeAllConnections();
    process.exit(1);
  }, 15000);

  try {
    if (server?.listening) {
      await new Promise<void>((resolve, reject) => {
        server!.close((error) => {
          if (error) reject(error);
          else resolve();
        });
      });
    }

    await pool.end();

    console.log("PostgreSQL pool disconnected.");
    console.log("Application shutdown completed.");

    process.exitCode = 0;
  } catch (error) {
    console.error("Graceful shutdown failed:", error);
    process.exitCode = 1;
  } finally {
    clearTimeout(timeout);
  }
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

bootstrap();

