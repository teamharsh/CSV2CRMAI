"use client";

import { useState, useCallback } from "react";
import { AppStep, ParsedCsvData, ImportResult } from "../lib/types";
import { parseCsvFile } from "../lib/csvParser";
import { importCsvStream } from "../lib/api";

interface CsvImportState {
  step: AppStep;
  file: File | null;
  csvData: ParsedCsvData | null;
  result: ImportResult | null;
  error: string | null;
  isLoading: boolean;
  progress: number;
  importedCount: number;
  skippedCount: number;
  totalBatches: number;
  currentBatch: number;
  showQuotaModal: boolean;
}

export function useCsvImport() {
  const [state, setState] = useState<CsvImportState>({
    step: "upload",
    file: null,
    csvData: null,
    result: null,
    error: null,
    isLoading: false,
    progress: 0,
    importedCount: 0,
    skippedCount: 0,
    totalBatches: 0,
    currentBatch: 0,
    showQuotaModal: false,
  });

  const handleFileSelect = useCallback(async (file: File) => {
    setState((prev) => ({
      ...prev,
      file,
      error: null,
      isLoading: true,
    }));

    try {
      const csvData = await parseCsvFile(file);
      setState((prev) => ({
        ...prev,
        step: "preview",
        csvData,
        isLoading: false,
      }));
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: err instanceof Error ? err.message : "Failed to parse CSV",
        isLoading: false,
      }));
    }
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!state.file) return;

    setState((prev) => ({
      ...prev,
      step: "processing",
      error: null,
      isLoading: true,
      progress: 0,
      importedCount: 0,
      skippedCount: 0,
      totalBatches: 0,
      currentBatch: 0,
    }));

    try {
      const result = await importCsvStream(state.file, (event) => {
        setState((prev) => ({
          ...prev,
          progress: event.progress,
          totalBatches: event.totalBatches,
          currentBatch: event.batchIndex + 1,
          importedCount: prev.importedCount + event.imported,
          skippedCount: prev.skippedCount + event.skipped,
        }));
      });
      setState((prev) => ({
        ...prev,
        step: "results",
        result,
        isLoading: false,
      }));
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Import failed";
      const isQuota = 
        errMsg.toLowerCase().includes("quota") || 
        errMsg.toLowerCase().includes("rate limit") || 
        errMsg.includes("429");

      setState((prev) => ({
        ...prev,
        step: "preview", 
        error: isQuota ? null : errMsg,
        showQuotaModal: isQuota,
        isLoading: false,
      }));
    }
  }, [state.file]);

  const handleReset = useCallback(() => {
    setState({
      step: "upload",
      file: null,
      csvData: null,
      result: null,
      error: null,
      isLoading: false,
      progress: 0,
      importedCount: 0,
      skippedCount: 0,
      totalBatches: 0,
      currentBatch: 0,
      showQuotaModal: false,
    });
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  const closeQuotaModal = useCallback(() => {
    setState((prev) => ({ ...prev, showQuotaModal: false }));
  }, []);

  return {
    ...state,
    handleFileSelect,
    handleConfirm,
    handleReset,
    clearError,
    closeQuotaModal,
  };
}
