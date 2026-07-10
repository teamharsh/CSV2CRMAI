import { z } from "zod";



export const CRM_STATUS_VALUES = [
  "GOOD_LEAD_FOLLOW_UP",
  "DID_NOT_CONNECT",
  "BAD_LEAD",
  "SALE_DONE",
] as const;

export const DATA_SOURCE_VALUES = [
  "leads_on_demand",
  "meridian_tower",
  "eden_park",
  "varah_swamy",
  "sarjapur_plots",
] as const;

export type CrmStatus = (typeof CRM_STATUS_VALUES)[number];
export type DataSource = (typeof DATA_SOURCE_VALUES)[number];



export const CrmRecordSchema = z.object({
  __row_id: z.string().default(""),
  created_at: z.string().default(""),
  name: z.string().default(""),
  email: z.string().default(""),
  country_code: z.string().default(""),
  mobile_without_country_code: z.string().default(""),
  company: z.string().default(""),
  city: z.string().default(""),
  state: z.string().default(""),
  country: z.string().default(""),
  lead_owner: z.string().default(""),
  crm_status: z
    .enum([...CRM_STATUS_VALUES, ""])
    .default(""),
  crm_note: z.string().default(""),
  data_source: z
    .enum([...DATA_SOURCE_VALUES, ""])
    .default(""),
  possession_time: z.string().default(""),
  description: z.string().default(""),
});

export type CrmRecord = z.infer<typeof CrmRecordSchema>;



export interface SkippedRecord {
  original: Record<string, string>;
  reason: string;
}



export interface ImportResult {
  success: boolean;
  data: {
    records: CrmRecord[];
    skipped: SkippedRecord[];
    totalImported: number;
    totalSkipped: number;
  };
}



export interface ParsedCsv {
  headers: string[];
  records: Record<string, string>[];
}
