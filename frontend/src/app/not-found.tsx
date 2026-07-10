import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "404 - Page Not Found | CSV2CRM AI",
};

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="text-center px-4">
        <h1 className="text-8xl sm:text-9xl font-extrabold text-muted-foreground mb-4">404</h1>
        <h2 className="text-xl sm:text-2xl font-semibold mb-2">
          Page Not Found
        </h2>
        <p className="text-sm text-muted-foreground mb-8">
          The page you are looking for does not exist.
        </p>
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "default" }))}
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
