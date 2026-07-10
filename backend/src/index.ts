import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import importRouter from "./routes/import";
import { logger } from "./utils/logger";


dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || "8000", 10);



app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json({ limit: "10mb" }));



app.use("/api/import", importRouter);


app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});



app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    logger.error("Unhandled error", { error: err.message, stack: err.stack });
    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
);



app.listen(PORT, () => {
  logger.info(`🚀 GrowEasy CSV Importer API running on port ${PORT}`);
  logger.info(`   Health check: http://localhost:${PORT}/api/health`);
  logger.info(`   Import API:   POST http://localhost:${PORT}/api/import`);
});

export default app;
