import { CrmRecord, SkippedRecord } from "../types/crm";
import { logger } from "./logger";

interface BatchResult {
  records: CrmRecord[];
  skipped: SkippedRecord[];
}

type BatchProcessor = (
  batch: Record<string, string>[],
  headers: string[],
  batchIndex: number
) => Promise<BatchResult>;

interface BatchOptions {
  batchSize: number;
  maxRetries: number;
  baseDelayMs: number;
}

const DEFAULT_OPTIONS: BatchOptions = {
  batchSize: 25,
  maxRetries: 5,
  baseDelayMs: 30000,
};


export async function processBatches(
  records: Record<string, string>[],
  headers: string[],
  processor: BatchProcessor,
  options: Partial<BatchOptions> = {},
  onBatchComplete?: (batchIndex: number, totalBatches: number, result: BatchResult) => void
): Promise<BatchResult> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const totalBatches = Math.ceil(records.length / opts.batchSize);
  const allRecords: CrmRecord[] = [];
  const allSkipped: SkippedRecord[] = [];

  logger.info("Starting batch processing", {
    totalRecords: records.length,
    batchSize: opts.batchSize,
    totalBatches,
  });

  for (let i = 0; i < totalBatches; i++) {
    const start = i * opts.batchSize;
    const end = Math.min(start + opts.batchSize, records.length);
    const batch = records.slice(start, end);

    let lastError: Error | null = null;
    let batchResult: BatchResult = { records: [], skipped: [] };

    for (let attempt = 1; attempt <= opts.maxRetries; attempt++) {
      try {
        logger.info(`Processing batch ${i + 1}/${totalBatches}`, {
          attempt,
          batchSize: batch.length,
        });

        batchResult = await processor(batch, headers, i);
        allRecords.push(...batchResult.records);
        allSkipped.push(...batchResult.skipped);
        if (onBatchComplete) {
          onBatchComplete(i, totalBatches, batchResult);
        }
        lastError = null;
        break;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));

        
        const isRateLimit =
          lastError.message.includes("429") ||
          lastError.message.toLowerCase().includes("quota") ||
          lastError.message.toLowerCase().includes("rate limit") ||
          lastError.message.toLowerCase().includes("exhausted");

        logger.warn(`Batch ${i + 1} attempt ${attempt} failed`, {
          error: lastError.message.substring(0, 200),
          isRateLimit,
        });

        if (attempt < opts.maxRetries) {
          
          let delay: number;
          if (isRateLimit) {
            const retryMatch = lastError.message.match(/retry in ([\d.]+)s/);
            delay = retryMatch
              ? Math.ceil(parseFloat(retryMatch[1]) * 1000) + 2000 
              : opts.baseDelayMs;
          } else {
            delay = opts.baseDelayMs * Math.pow(2, attempt - 1);
          }
          logger.info(`Retrying in ${Math.round(delay / 1000)}s...`);
          await sleep(delay);
        }
      }
    }

    if (lastError) {
      logger.error(`Batch ${i + 1} failed after ${opts.maxRetries} retries`, {
        error: lastError.message,
      });
      
      const isQuotaError =
        lastError.message.includes("429") ||
        lastError.message.toLowerCase().includes("quota") ||
        lastError.message.toLowerCase().includes("rate limit") ||
        lastError.message.toLowerCase().includes("exhausted");
      if (isQuotaError) {
        throw new Error(
          "Model API rate limit or token quota exceeded. " +
          "Your free tier daily quota may be exhausted, or you have hit rate limits. " +
          "Please wait a few minutes and try again."
        );
      }

      
      const failedRecords: SkippedRecord[] = [];
      for (const record of batch) {
        const skippedItem = {
          original: record,
          reason: `AI extraction failed after ${opts.maxRetries} retries`,
        };
        allSkipped.push(skippedItem);
        failedRecords.push(skippedItem);
      }
      if (onBatchComplete) {
        onBatchComplete(i, totalBatches, { records: [], skipped: failedRecords });
      }
    }
  }

  logger.info("Batch processing complete", {
    totalImported: allRecords.length,
    totalSkipped: allSkipped.length,
  });

  return { records: allRecords, skipped: allSkipped };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
