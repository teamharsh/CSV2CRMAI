"use client";

import { AppStep } from "../lib/types";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Check } from "lucide-react";

interface StepIndicatorProps {
  currentStep: AppStep;
}

const STEPS: { key: AppStep; label: string }[] = [
  { key: "upload", label: "Upload" },
  { key: "preview", label: "Preview" },
  { key: "processing", label: "Processing" },
  { key: "results", label: "Results" },
];

const STEP_ORDER: Record<AppStep, number> = {
  upload: 0,
  preview: 1,
  processing: 2,
  results: 3,
};

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentIndex = STEP_ORDER[currentStep];

  return (
    <div className="flex items-center justify-center overflow-x-auto scrollbar-none -mx-2 px-2">
      {STEPS.map((step, index) => {
        const isActive = index === currentIndex;
        const isCompleted = index < currentIndex;

        return (
          <div key={step.key} className="flex items-center flex-shrink-0">
            {/* Step */}
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300",
                  isActive && "bg-primary text-primary-foreground shadow-md scale-110",
                  isCompleted && "bg-emerald-500 text-white",
                  !isActive && !isCompleted && "bg-muted text-muted-foreground"
                )}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : index + 1}
              </div>
              <span
                className={cn(
                  "text-[10px] sm:text-xs font-medium whitespace-nowrap transition-colors",
                  isActive && "text-foreground",
                  isCompleted && "text-emerald-500",
                  !isActive && !isCompleted && "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
            </div>

            {/* Connector */}
            {index < STEPS.length - 1 && (
              <div className={cn(
                "h-px mx-2 sm:mx-3 flex-shrink-0 transition-all duration-500",
                "w-8 sm:w-12",
                isCompleted ? "bg-emerald-500" : "bg-border"
              )} />
            )}
          </div>
        );
      })}
    </div>
  );
}
