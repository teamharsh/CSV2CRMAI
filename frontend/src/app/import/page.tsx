"use client";

import { useCsvImport } from "../../hooks/useCsvImport";
import ThemeToggle from "../../components/ThemeToggle";
import StepIndicator from "../../components/StepIndicator";
import FileUpload from "../../components/FileUpload";
import CsvPreview from "../../components/CsvPreview";
import ConfirmImport from "../../components/ConfirmImport";
import ProcessingView from "../../components/ProcessingView";
import ResultsTable from "../../components/ResultsTable";
import QuotaExceededModal from "../../components/QuotaExceededModal";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MdErrorOutline } from "react-icons/md";
import { HiX } from "react-icons/hi";
import { RiTableLine } from "react-icons/ri";
import Link from "next/link";
import Image from "next/image";

export default function ImportPage() {
  const {
    step,
    file,
    csvData,
    result,
    error,
    isLoading,
    handleFileSelect,
    handleConfirm,
    handleReset,
    clearError,
    progress,
    importedCount,
    skippedCount,
    totalBatches,
    currentBatch,
    showQuotaModal,
    closeQuotaModal,
  } = useCsvImport();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14 sm:h-16 gap-3">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden bg-muted flex items-center justify-center relative flex-shrink-0">
              <Image
                src="/logo.png"
                alt="CSV2CRM AI Logo"
                fill
                className="object-cover"
                sizes="36px"
                priority
              />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm sm:text-base text-foreground truncate leading-tight">
                CSV2CRM AI
              </p>
              <p className="text-xs text-muted-foreground hidden sm:block">
                AI-Powered CRM Data Import
              </p>
            </div>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6 flex items-start gap-3">
            <MdErrorOutline className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <AlertDescription className="flex-1">{error}</AlertDescription>
            <button onClick={clearError} className="flex-shrink-0 opacity-70 hover:opacity-100">
              <HiX className="h-4 w-4" />
            </button>
          </Alert>
        )}

        {/* Step Indicator */}
        <div className="mb-8 sm:mb-10">
          <StepIndicator currentStep={step} />
        </div>

        {/* Step Content */}
        <div>
          {step === "upload" && (
            <div className="max-w-xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-semibold tracking-tight mb-2">Import Your Data</h2>
                <p className="text-muted-foreground text-sm">
                  Upload a CSV file to get started with AI-powered mapping
                </p>
              </div>
              <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
            </div>
          )}

          {step === "preview" && csvData && file && (
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-semibold tracking-tight mb-2">Review Your Data</h2>
                <p className="text-muted-foreground text-sm">Verify the CSV content before importing</p>
              </div>
              <CsvPreview data={csvData} fileName={file.name} onChangeFile={handleReset} />
              <ConfirmImport
                csvData={csvData}
                fileName={file.name}
                fileSize={file.size}
                onConfirm={handleConfirm}
                onCancel={handleReset}
                isLoading={isLoading}
              />
            </div>
          )}

          {step === "processing" && (
            <div className="max-w-xl mx-auto">
              <ProcessingView
                progress={progress}
                importedCount={importedCount}
                skippedCount={skippedCount}
                totalBatches={totalBatches}
                currentBatch={currentBatch}
              />
            </div>
          )}

          {step === "results" && result && (
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-semibold tracking-tight mb-2">Import Complete</h2>
                <p className="text-muted-foreground text-sm">Your data has been successfully processed</p>
              </div>
              <ResultsTable result={result} onReset={handleReset} />
            </div>
          )}
        </div>
      </main>

      <QuotaExceededModal isOpen={showQuotaModal} onClose={closeQuotaModal} />
    </div>
  );
}
