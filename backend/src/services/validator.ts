import {
  CrmRecord,
  CrmRecordSchema,
  SkippedRecord,
  CRM_STATUS_VALUES,
  DATA_SOURCE_VALUES,
} from "../types/crm";
import { logger } from "../utils/logger";


export function validateRecords(
  records: CrmRecord[],
  skipped: any[],
  originalRecords: Record<string, string>[]
): { validRecords: CrmRecord[]; allSkipped: SkippedRecord[] } {
  const validRecords: CrmRecord[] = [];
  const allSkipped: SkippedRecord[] = [];
  const processedRowIds = new Set<string>();

  
  for (const item of skipped) {
    const rowId = item && item.__row_id !== undefined ? String(item.__row_id) : "";
    if (!rowId) continue;

    const rowIndex = parseInt(rowId, 10);
    if (!isNaN(rowIndex) && rowIndex >= 0 && rowIndex < originalRecords.length) {
      if (!processedRowIds.has(rowId)) {
        processedRowIds.add(rowId);
        allSkipped.push({
          original: originalRecords[rowIndex],
          reason: item.reason || "Skipped by AI",
        });
      }
    }
  }

  for (const raw of records) {
    try {
      if (!raw) continue;

      
      let rawStatus = raw.crm_status;
      if (
        rawStatus &&
        !CRM_STATUS_VALUES.includes(rawStatus as any)
      ) {
        logger.warn("Invalid crm_status from AI, defaulting", {
          got: rawStatus,
        });
        rawStatus = "GOOD_LEAD_FOLLOW_UP";
      }

      
      let rawSource = raw.data_source;
      if (
        rawSource &&
        !DATA_SOURCE_VALUES.includes(rawSource as any)
      ) {
        logger.warn("Invalid data_source from AI, clearing", {
          got: rawSource,
        });
        rawSource = "";
      }

      
      const record = CrmRecordSchema.parse({
        ...raw,
        crm_status: rawStatus,
        data_source: rawSource,
      });
      const rowId = record.__row_id;

      const rowIndex = parseInt(rowId, 10);
      const original = (!isNaN(rowIndex) && rowIndex >= 0 && rowIndex < originalRecords.length)
        ? originalRecords[rowIndex]
        : (raw as unknown as Record<string, string>);

      
      if (rowId && processedRowIds.has(rowId)) {
        continue;
      }

      
      if (!record.email && !record.mobile_without_country_code) {
        if (rowId) processedRowIds.add(rowId);
        allSkipped.push({
          original,
          reason: "No email or mobile number found",
        });
        continue;
      }

      
      if (record.created_at) {
        const date = new Date(record.created_at);
        if (isNaN(date.getTime())) {
          logger.warn("Invalid created_at date from AI, clearing", {
            got: record.created_at,
          });
          record.created_at = "";
        }
      }

      
      for (const key of Object.keys(record) as (keyof CrmRecord)[]) {
        const val = record[key];
        if (typeof val === "string" && (val.includes("\n") || val.includes("\r"))) {
          (record as any)[key] = val.replace(/[\r\n]+/g, " ").trim();
        }
      }

      
      if (record.mobile_without_country_code) {
        record.mobile_without_country_code =
          record.mobile_without_country_code.replace(/[^\d]/g, "");
      }

      if (rowId) processedRowIds.add(rowId);
      validRecords.push(record);
    } catch (err) {
      logger.warn("Record failed Zod validation", {
        error: err instanceof Error ? err.message : String(err),
      });

      const rowId = (raw as any).__row_id;
      const rowIndex = typeof rowId === "string" ? parseInt(rowId, 10) : NaN;
      const original = (!isNaN(rowIndex) && rowIndex >= 0 && rowIndex < originalRecords.length)
        ? originalRecords[rowIndex]
        : (raw as unknown as Record<string, string>);

      if (!rowId || !processedRowIds.has(rowId)) {
        if (rowId) processedRowIds.add(rowId);
        allSkipped.push({
          original,
          reason: `Validation failed: ${err instanceof Error ? err.message : "Unknown error"}`,
        });
      }
    }
  }

  
  for (let idx = 0; idx < originalRecords.length; idx++) {
    const rowId = String(idx);
    if (!processedRowIds.has(rowId)) {
      processedRowIds.add(rowId);
      allSkipped.push({
        original: originalRecords[idx],
        reason: "Missed by AI extraction",
      });
    }
  }

  logger.info("Validation complete", {
    valid: validRecords.length,
    skipped: allSkipped.length,
  });

  return { validRecords, allSkipped };
}
