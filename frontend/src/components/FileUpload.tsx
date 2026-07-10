"use client";

import { useRef, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MdOutlineCloudUpload } from "react-icons/md";
import { HiCheckCircle } from "react-icons/hi";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

export default function FileUpload({ onFileSelect, isLoading }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.name.toLowerCase().endsWith(".csv")) {
        alert("Please upload a CSV file (.csv)");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert("File size exceeds 10MB limit");
        return;
      }
      setSelectedFile(file);
      onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div>
      <div
        className={cn(
          "border-2 border-dashed rounded-2xl p-10 sm:p-14 text-center cursor-pointer transition-all duration-200",
          "bg-card hover:bg-accent/30",
          isDragOver
            ? "border-primary bg-primary/5 scale-[1.01]"
            : "border-border hover:border-primary/50"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <div className="flex flex-col items-center gap-4">
          <div className={cn(
            "w-16 h-16 rounded-2xl flex items-center justify-center transition-colors",
            isDragOver ? "bg-primary/10 text-primary" : "bg-muted text-primary"
          )}>
            <MdOutlineCloudUpload size={36} />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-foreground mb-1">
              {isLoading ? "Parsing your file..." : "Upload your CSV file"}
            </h3>
            <p className="text-sm text-muted-foreground">
              Drag and drop your file here, or click to browse
            </p>
          </div>

          <Button
            variant="default"
            disabled={isLoading}
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.click();
            }}
            className="gap-2"
          >
            <MdOutlineCloudUpload className="h-4 w-4" />
            {isLoading ? "Parsing..." : "Choose File"}
          </Button>

          <p className="text-xs text-muted-foreground">
            Supported: .csv files up to 10MB
          </p>
        </div>

        {selectedFile && !isLoading && (
          <div
            className="flex items-center gap-3 mt-6 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30"
            onClick={(e) => e.stopPropagation()}
          >
            <HiCheckCircle className="text-emerald-500 flex-shrink-0 h-5 w-5" />
            <div className="flex-1 text-left min-w-0">
              <p className="font-medium text-sm text-foreground truncate">{selectedFile.name}</p>
              <p className="text-xs text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
            </div>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          onChange={handleInputChange}
          className="hidden"
        />
      </div>
    </div>
  );
}
