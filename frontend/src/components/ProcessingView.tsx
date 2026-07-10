"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MdPsychology } from "react-icons/md";

interface ProcessingViewProps {
  progress: number;
  importedCount: number;
  skippedCount: number;
  totalBatches: number;
  currentBatch: number;
}

export default function ProcessingView({
  progress,
  importedCount,
  skippedCount,
  totalBatches,
  currentBatch,
}: ProcessingViewProps) {
  return (
    <div className="text-center py-10 sm:py-16 px-4">
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6 text-primary">
        <MdPsychology size={40} className="sm:text-5xl" />
      </div>

      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight mb-2">
        Processing Your Data
      </h2>
      <p className="text-muted-foreground text-sm mb-8">
        AI is intelligently mapping your CSV to your CRM format
      </p>

      <div className="max-w-sm mx-auto mb-4">
        <Progress value={progress} className="h-2 mb-3" />
        <p className="text-xs text-muted-foreground">
          {totalBatches > 0
            ? `Batch ${currentBatch} of ${totalBatches} — ${progress}%`
            : "Extracting records..."}
        </p>
      </div>

      {totalBatches > 0 && (
        <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto mt-8">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-emerald-500">{importedCount}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mt-1">Imported</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-amber-500">{skippedCount}</p>
              <p className="text-xs text-muted-foreground uppercase tracking-wide mt-1">Skipped</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
