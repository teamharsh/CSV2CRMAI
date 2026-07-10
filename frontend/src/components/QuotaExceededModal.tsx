"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { MdWarningAmber } from "react-icons/md";

interface QuotaExceededModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function QuotaExceededModal({ isOpen, onClose }: QuotaExceededModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm sm:max-w-md" id="quota-modal-container">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-950 border border-amber-300 dark:border-amber-700 flex items-center justify-center flex-shrink-0">
              <MdWarningAmber className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <DialogTitle className="text-base">AI Token Quota Reached</DialogTitle>
          </div>
          <DialogDescription className="text-sm leading-relaxed">
            Your request could not be processed because the AI model's token quota or rate limit has been exceeded.
            This typically happens with free-tier API keys (Gemini or Groq) that hit their request limits.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg bg-muted p-4 text-sm space-y-2.5 text-muted-foreground">
          <p className="font-medium text-foreground">What you can do:</p>
          <ol className="list-decimal list-inside space-y-1.5">
            <li><strong className="text-foreground">Wait a few minutes</strong> — free tier limits reset automatically after 1–5 minutes.</li>
            <li><strong className="text-foreground">Reduce CSV size</strong> — try smaller files or fewer rows per batch.</li>
            <li>
              <strong className="text-foreground">Configure API Keys</strong> — ensure{" "}
              <code className="bg-background px-1.5 py-0.5 rounded text-xs">GEMINI_API_KEY</code> or{" "}
              <code className="bg-background px-1.5 py-0.5 rounded text-xs">GROQ_API_KEY</code>{" "}
              is set with sufficient credits.
            </li>
          </ol>
        </div>

        <DialogFooter>
          <Button onClick={onClose} className="w-full sm:w-auto" id="dismiss-quota-modal-btn">
            Got It
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
