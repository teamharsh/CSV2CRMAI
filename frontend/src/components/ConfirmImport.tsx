"use client";

import { ParsedCsvData } from "../lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface ConfirmImportProps {
  csvData: ParsedCsvData;
  fileName: string;
  fileSize: number;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading: boolean;
}

export default function ConfirmImport({
  csvData,
  fileName,
  fileSize,
  onConfirm,
  onCancel,
  isLoading,
}: ConfirmImportProps) {
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const stats = [
    { label: "Rows", value: csvData.totalRows.toLocaleString() },
    { label: "Columns", value: csvData.headers.length },
    { label: "File Size", value: formatFileSize(fileSize) },
    { label: "File Name", value: fileName, mono: true },
  ];

  return (
    <Card className="mt-6">
      <CardHeader className="pb-4">
        <CardTitle className="text-base">Import Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center p-3 rounded-xl bg-muted/50">
              <p
                className={`font-bold text-primary mb-0.5 ${stat.mono ? "text-xs break-all leading-relaxed" : "text-2xl"}`}
              >
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <Separator />

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            className="flex-1"
            onClick={onConfirm}
            disabled={isLoading}
            id="confirm-import-btn"
          >
            {isLoading ? "Processing..." : "Confirm & Import"}
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={onCancel}
            disabled={isLoading}
            id="cancel-import-btn"
          >
            Go Back
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
