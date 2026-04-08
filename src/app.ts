import express from "express";
import { pinoHttp } from "pino-http";
import pino from "pino";
import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import { searchRouter } from "./routes/search.route.js";
import { buildOpenApiSpec } from "./swagger.js";
import { z } from "zod";

export function createApp() {
  const app = express();

  const logger = pino({ level: process.env.LOG_LEVEL ?? "info" });
  app.use(
    pinoHttp({
      logger,
      genReqId: (req) => req.headers["x-request-id"]?.toString() ?? crypto.randomUUID()
    })
  );

  app.use(
    express.json({
      limit: "32kb"
    })
  );

  app.use(
    rateLimit({
      windowMs: 60_000,
      limit: 60,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  const openapi = buildOpenApiSpec();
  app.get("/docs.json", (_req, res) => res.json(openapi));
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

  app.use(searchRouter);

  // Centralized error handling (avoid leaking internals)
  // eslint-disable-next-line no-unused-vars
  app.use((err: unknown, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const requestId = req.id;

    if (err instanceof z.ZodError) {
      return res.status(400).json({
        error: {
          code: "INVALID_REQUEST",
          message: "Invalid request",
          request_id: requestId,
          details: err.errors
        }
      });
    }

    req.log.error({ err }, "Unhandled error");
    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Unexpected error",
        request_id: requestId
      }
    });
  });

  return app;
}

