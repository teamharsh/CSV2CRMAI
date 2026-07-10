import { Router, Request, Response } from "express";
import multer from "multer";
import { parseCsvBuffer } from "../services/csvParser";
import { extractBatch } from "../services/aiExtractor";
import { validateRecords } from "../services/validator";
import { processBatches } from "../utils/batchProcessor";
import { ImportResult } from "../types/crm";
import { logger } from "../utils/logger";

const router = Router();


const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, 
  fileFilter: (_req, file, cb) => {
    
    const allowed = [
      "text/csv",
      "text/plain",
      "application/csv",
      "application/vnd.ms-excel",
      "application/octet-stream", 
    ];
    if (
      allowed.includes(file.mimetype) ||
      file.originalname.toLowerCase().endsWith(".csv")
    ) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type: ${file.mimetype}. Only CSV files are accepted.`));
    }
  },
});


router.post(
  "/",
  upload.single("file"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      
      if (!req.file) {
        res.status(400).json({
          success: false,
          error: "No file uploaded. Please upload a CSV file.",
        });
        return;
      }

      logger.info("CSV upload received", {
        filename: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      });

      
      const { headers, records } = parseCsvBuffer(req.file.buffer);

      if (records.length === 0) {
        res.status(400).json({
          success: false,
          error: "CSV file contains no data rows.",
        });
        return;
      }

      
      const recordsWithIds = records.map((record, index) => ({
        ...record,
        __row_id: String(index),
      }));

      logger.info("CSV parsed", {
        headers: headers.length,
        records: records.length,
      });

      const isStreaming = req.query.stream === "true";

      if (isStreaming) {
        
        res.writeHead(200, {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Connection": "keep-alive",
        });

        
        const batchResult = await processBatches(
          recordsWithIds,
          headers,
          extractBatch,
          { batchSize: 25 },
          (batchIndex, totalBatches, result) => {
            const progress = Math.round(((batchIndex + 1) / totalBatches) * 100);
            res.write(
              `data: ${JSON.stringify({
                type: "progress",
                batchIndex,
                totalBatches,
                progress,
                imported: result.records.length,
                skipped: result.skipped.length,
              })}\n\n`
            );
          }
        );

        
        const { validRecords, allSkipped } = validateRecords(
          batchResult.records,
          batchResult.skipped,
          records
        );

        
        res.write(
          `data: ${JSON.stringify({
            type: "complete",
            data: {
              records: validRecords,
              skipped: allSkipped,
              totalImported: validRecords.length,
              totalSkipped: allSkipped.length,
            },
          })}\n\n`
        );
        res.end();
      } else {
        
        const batchResult = await processBatches(
          recordsWithIds,
          headers,
          extractBatch,
          { batchSize: 25 }
        );

        
        const { validRecords, allSkipped } = validateRecords(
          batchResult.records,
          batchResult.skipped,
          records
        );

        
        const result: ImportResult = {
          success: true,
          data: {
            records: validRecords,
            skipped: allSkipped,
            totalImported: validRecords.length,
            totalSkipped: allSkipped.length,
          },
        };

        logger.info("Import complete", {
          totalImported: result.data.totalImported,
          totalSkipped: result.data.totalSkipped,
        });

        res.json(result);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred";
      logger.error("Import failed", { error: message });

      const isStreaming = req.query.stream === "true";
      if (isStreaming) {
        res.write(
          `data: ${JSON.stringify({
            type: "error",
            error: message,
          })}\n\n`
        );
        res.end();
      } else {
        res.status(500).json({
          success: false,
          error: message,
        });
      }
    }
  }
);

export default router;
