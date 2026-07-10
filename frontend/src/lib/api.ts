import { ImportResult } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";


export async function importCsv(file: File): Promise<ImportResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/api/import`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(
      errorData?.error || `Server error: ${response.status} ${response.statusText}`
    );
  }

  const data: ImportResult = await response.json();

  if (!data.success) {
    throw new Error(data.error || "Import failed");
  }

  return data;
}

export interface StreamProgressEvent {
  type: "progress";
  batchIndex: number;
  totalBatches: number;
  progress: number;
  imported: number;
  skipped: number;
}


export async function importCsvStream(
  file: File,
  onProgress: (event: StreamProgressEvent) => void
): Promise<ImportResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/api/import?stream=true`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(
      errorData?.error || `Server error: ${response.status} ${response.statusText}`
    );
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("Response body is not readable");
  }

  const decoder = new TextDecoder();
  let buffer = "";
  let finalResult: ImportResult | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const cleanLine = line.trim();
      if (!cleanLine.startsWith("data: ")) continue;

      const dataStr = cleanLine.slice(6).trim();
      if (!dataStr) continue;

      try {
        const event = JSON.parse(dataStr);
        if (event.type === "progress") {
          onProgress(event as StreamProgressEvent);
        } else if (event.type === "complete") {
          finalResult = {
            success: true,
            data: event.data,
          };
        } else if (event.type === "error") {
          throw new Error(event.error);
        }
      } catch (err) {
        if (err instanceof Error && err.message) {
          throw err;
        }
        throw new Error("Failed to parse stream event");
      }
    }
  }

  if (!finalResult) {
    throw new Error("Stream closed without receiving completion event");
  }

  return finalResult;
}


export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/api/health`);
    return response.ok;
  } catch {
    return false;
  }
}
