import { parse } from "csv-parse/sync";
import { ParsedCsv } from "../types/crm";
import { logger } from "../utils/logger";


export function parseCsvBuffer(buffer: Buffer): ParsedCsv {
  const content = buffer.toString("utf-8").trim();

  if (!content) {
    throw new Error("CSV file is empty");
  }

  try {
    const records: Record<string, string>[] = parse(content, {
      columns: true, 
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true, 
      relax_quotes: true, 
      cast: false, 
    });

    if (records.length === 0) {
      throw new Error("CSV file contains no data rows");
    }

    
    const headers = Object.keys(records[0]);

    logger.info("CSV parsed successfully", {
      headers: headers.length,
      records: records.length,
    });

    return { headers, records };
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("CSV file")) {
      throw err;
    }
    logger.error("CSV parsing failed", {
      error: err instanceof Error ? err.message : String(err),
    });
    throw new Error(
      `Failed to parse CSV: ${err instanceof Error ? err.message : "Unknown error"}`
    );
  }
}
