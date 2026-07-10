"use client";

import { ParsedCsvData } from "../lib/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HiOutlineClipboardList } from "react-icons/hi";
import VirtualizedTable from "./VirtualizedTable";

interface CsvPreviewProps {
  data: ParsedCsvData;
  fileName: string;
  onChangeFile: () => void;
}

export default function CsvPreview({ data, fileName, onChangeFile }: CsvPreviewProps) {
  return (
    <Card className="mb-6">
      <CardHeader className="flex flex-row items-center justify-between gap-3 flex-wrap pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <HiOutlineClipboardList className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <span className="font-medium text-sm truncate max-w-[200px] sm:max-w-xs">{fileName}</span>
          <Badge variant="secondary" className="flex-shrink-0 text-xs">
            {data.totalRows} × {data.headers.length}
          </Badge>
        </div>
        <Button variant="outline" size="sm" onClick={onChangeFile} id="change-file-btn">
          Change File
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <VirtualizedTable
            id="preview-table"
            items={data.rows}
            headers={[
              <th key="row-num" className="text-xs text-center w-10">#</th>,
              ...data.headers.map((header, i) => (
                <th key={i} className="text-left text-xs whitespace-nowrap">{header}</th>
              )),
            ]}
            renderRow={(row, rowIndex) => (
              <tr key={rowIndex}>
                <td className="text-xs text-center text-muted-foreground">{rowIndex + 1}</td>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} title={cell} className="text-sm">
                    {cell || "—"}
                  </td>
                ))}
              </tr>
            )}
          />
        </div>
      </CardContent>
    </Card>
  );
}
