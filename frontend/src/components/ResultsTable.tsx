"use client";

import { useState } from "react";
import { ImportResult, CrmRecord } from "../lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { HiOutlineDownload, HiRefresh } from "react-icons/hi";
import VirtualizedTable from "./VirtualizedTable";

interface ResultsTableProps {
  result: ImportResult;
  onReset: () => void;
}

const CRM_FIELDS: { key: keyof CrmRecord; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "country_code", label: "Code" },
  { key: "mobile_without_country_code", label: "Mobile" },
  { key: "company", label: "Company" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "country", label: "Country" },
  { key: "lead_owner", label: "Lead Owner" },
  { key: "crm_status", label: "Status" },
  { key: "crm_note", label: "Notes" },
  { key: "data_source", label: "Source" },
  { key: "created_at", label: "Created At" },
  { key: "possession_time", label: "Possession" },
  { key: "description", label: "Description" },
];

export default function ResultsTable({ result, onReset }: ResultsTableProps) {
  const { records, skipped, totalImported, totalSkipped } = result.data;

  const handleExportCsv = () => {
    if (records.length === 0) return;
    const headers = CRM_FIELDS.map((f) => f.key);
    const csvHeader = headers.join(",");
    const csvRows = records.map((record) =>
      headers.map((h) => {
        const val = record[h as keyof CrmRecord] || "";
        if (val.includes(",") || val.includes('"') || val.includes("\n")) {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val;
      }).join(",")
    );
    const csvContent = [csvHeader, ...csvRows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "csv2crm_ai_import.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="text-center">
          <CardContent className="pt-5 pb-4">
            <p className="text-3xl font-bold text-emerald-500 mb-1">{totalImported}</p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Imported</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-5 pb-4">
            <p className="text-3xl font-bold text-amber-500 mb-1">{totalSkipped}</p>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Skipped</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Card>
        <CardContent className="pt-5">
          <Tabs defaultValue="imported">
            <TabsList className="mb-4 w-full sm:w-auto">
              <TabsTrigger value="imported" className="gap-2">
                Imported
                <Badge variant="secondary" className="text-xs">{totalImported}</Badge>
              </TabsTrigger>
              {totalSkipped > 0 && (
                <TabsTrigger value="skipped" className="gap-2">
                  Skipped
                  <Badge variant="secondary" className="text-xs">{totalSkipped}</Badge>
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="imported">
              <div className="rounded-lg border overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b">
                  <span className="text-sm font-medium">CRM Records</span>
                  <Badge variant="outline">{totalImported} records</Badge>
                </div>
                {records.length > 0 ? (
                  <div className="overflow-x-auto">
                    <VirtualizedTable
                      id="results-imported-table"
                      items={records}
                      headers={[
                        <th key="#" className="text-xs text-center w-10">#</th>,
                        ...CRM_FIELDS.map((f) => (
                          <th key={f.key} className="text-xs text-left whitespace-nowrap">{f.label}</th>
                        )),
                      ]}
                      renderRow={(record, i) => (
                        <tr key={i}>
                          <td className="text-xs text-center text-muted-foreground">{i + 1}</td>
                          {CRM_FIELDS.map((field) => (
                            <td key={field.key} title={record[field.key] || ""} className="text-sm max-w-[200px] truncate">
                              {record[field.key] || "—"}
                            </td>
                          ))}
                        </tr>
                      )}
                    />
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <p className="text-3xl mb-2">📭</p>
                    <p className="text-sm">No records were imported</p>
                  </div>
                )}
              </div>
            </TabsContent>

            {totalSkipped > 0 && (
              <TabsContent value="skipped">
                <div className="rounded-lg border overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b">
                    <span className="text-sm font-medium">Skipped Records</span>
                    <Badge variant="outline">{totalSkipped} records</Badge>
                  </div>
                  <div className="overflow-x-auto">
                    <VirtualizedTable
                      id="results-skipped-table"
                      items={skipped}
                      headers={[
                        <th key="#" className="text-xs text-center w-10">#</th>,
                        <th key="reason" className="text-xs text-left">Reason</th>,
                        <th key="original" className="text-xs text-left">Original Data</th>,
                      ]}
                      renderRow={(item, i) => (
                        <tr key={i}>
                          <td className="text-xs text-center text-muted-foreground">{i + 1}</td>
                          <td className="text-sm text-amber-600 dark:text-amber-400">{item.reason}</td>
                          <td className="text-sm text-muted-foreground max-w-xs truncate" title={JSON.stringify(item.original)}>
                            {JSON.stringify(item.original).substring(0, 100)}
                            {JSON.stringify(item.original).length > 100 ? "..." : ""}
                          </td>
                        </tr>
                      )}
                    />
                  </div>
                </div>
              </TabsContent>
            )}
          </Tabs>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={handleExportCsv}
          disabled={records.length === 0}
          id="export-csv-btn"
          className="gap-2"
        >
          <HiOutlineDownload className="h-4 w-4" />
          Export as CSV
        </Button>
        <Button variant="outline" onClick={onReset} id="import-another-btn" className="gap-2">
          <HiRefresh className="h-4 w-4" />
          Import Another File
        </Button>
      </div>
    </div>
  );
}
