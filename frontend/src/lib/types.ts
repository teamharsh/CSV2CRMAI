

export interface CrmRecord {
  created_at: string;
  name: string;
  email: string;
  country_code: string;
  mobile_without_country_code: string;
  company: string;
  city: string;
  state: string;
  country: string;
  lead_owner: string;
  crm_status: string;
  crm_note: string;
  data_source: string;
  possession_time: string;
  description: string;
}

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
  error?: string;
}

export interface ParsedCsvData {
  headers: string[];
  rows: string[][];
  totalRows: number;
}

export type AppStep = "upload" | "preview" | "processing" | "results";
