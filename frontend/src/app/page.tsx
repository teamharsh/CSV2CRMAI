import Link from "next/link";
import Image from "next/image";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";
import {
  RiTableLine,
  RiArrowRightLine,
  RiBrainLine,
  RiUploadCloud2Line,
  RiShieldCheckLine,
  RiSpeedLine,
  RiCheckLine,
  RiGithubLine,
} from "react-icons/ri";
import { MdOutlineAutoFixHigh, MdArrowDownward } from "react-icons/md";

const features = [
  {
    icon: <RiBrainLine className="h-6 w-6" />,
    title: "AI Field Mapping",
    description:
      "Gemini AI automatically detects and maps your CSV columns to CRM fields — no manual configuration needed.",
    iconBg: "bg-violet-500/10",
    iconColor: "text-violet-600 dark:text-violet-400",
  },
  {
    icon: <RiSpeedLine className="h-6 w-6" />,
    title: "Batch Processing",
    description:
      "Large files are split into optimized batches and processed in parallel, with real-time progress tracking.",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-600 dark:text-blue-400",
  },
  {
    icon: <RiShieldCheckLine className="h-6 w-6" />,
    title: "Smart Validation",
    description:
      "Automatically skips invalid or duplicate records and provides a detailed skip report with reasons.",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
  {
    icon: <MdOutlineAutoFixHigh className="h-6 w-6" />,
    title: "Any CSV Format",
    description:
      "Works with Facebook Leads, Google Ads exports, Excel CSVs, and any other format — headers don't need to match.",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-600 dark:text-amber-400",
  },
  {
    icon: <RiUploadCloud2Line className="h-6 w-6" />,
    title: "Drag & Drop Upload",
    description:
      "Simple drag-and-drop interface. No complex configuration screens or field mapping wizards.",
    iconBg: "bg-pink-500/10",
    iconColor: "text-pink-600 dark:text-pink-400",
  },
  {
    icon: <RiCheckLine className="h-6 w-6" />,
    title: "Export Results",
    description:
      "Download the mapped CRM data as a clean CSV after import — perfect for review or backup.",
    iconBg: "bg-cyan-500/10",
    iconColor: "text-cyan-600 dark:text-cyan-400",
  },
];

const steps = [
  {
    number: "01",
    title: "Upload your CSV",
    description: "Drag & drop any CSV file — Facebook Leads, Google Ads, Excel exports, anything.",
  },
  {
    number: "02",
    title: "AI maps your data",
    description: "Gemini AI reads your column headers and intelligently maps them to CRM fields.",
  },
  {
    number: "03",
    title: "Done. Review & export.",
    description: "Instantly see what was imported vs skipped, then export the clean CRM CSV.",
  },
];

const stats = [
  { value: "Any", label: "CSV format" },
  { value: "AI", label: "Auto-mapping" },
  { value: "0", label: "Manual config" },
  { value: "10x", label: "Faster imports" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl overflow-hidden bg-muted flex items-center justify-center relative">
              <Image
                src="/logo.png"
                alt="CSV2CRM AI Logo"
                fill
                className="object-cover"
                sizes="32px"
                priority
              />
            </div>
            <span className="font-semibold text-sm text-foreground">CSV2CRM AI</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/import"
              className={cn(buttonVariants({ size: "sm" }))}
            >
              Start Importing
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-20 pb-24 sm:pt-28 sm:pb-32 px-4">
        {/* Background blobs */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 -right-32 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-32 w-96 h-96 rounded-full bg-violet-500/10 blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center">
          <Badge variant="secondary" className="mb-6 gap-1.5 px-3 py-1.5 text-xs font-medium">
            <MdOutlineAutoFixHigh className="h-3.5 w-3.5" />
            Powered by Gemini AI
          </Badge>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-6 leading-[1.15]">
            Import Any CSV Into Your{" "}
            <span className="bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent">
              CRM
            </span>
            <br className="hidden sm:block" /> in Seconds
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload any CSV file and let AI intelligently map your columns to CRM fields.
            Works with Facebook Leads, Google Ads, Excel exports — no manual setup required.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/import"
              className={cn(
                buttonVariants({ size: "lg" }),
                "gap-2 text-base px-8 h-12 rounded-xl w-full sm:w-auto"
              )}
            >
              Start Importing Free
              <RiArrowRightLine className="h-4 w-4" />
            </Link>
            <a
              href="#how-it-works"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "gap-2 text-base h-12 rounded-xl w-full sm:w-auto"
              )}
            >
              See How It Works
              <MdArrowDownward className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Mock UI preview */}
        <div className="max-w-2xl mx-auto mt-16 px-4">
          <div className="rounded-2xl border bg-card shadow-2xl overflow-hidden">
            <div className="flex items-center gap-1.5 px-4 py-3 border-b bg-muted/50">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
              <span className="ml-3 text-xs text-muted-foreground font-mono">csv2crm-ai.app/import</span>
            </div>
            <div className="p-8 text-center">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <RiUploadCloud2Line className="h-7 w-7 text-primary" />
              </div>
              <p className="font-semibold mb-1">Drop your CSV here</p>
              <p className="text-sm text-muted-foreground mb-4">Any format supported</p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
                <RiUploadCloud2Line className="h-4 w-4" />
                Choose File
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y bg-muted/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl sm:text-4xl font-bold text-primary mb-1">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 sm:py-28 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <Badge variant="outline" className="mb-4 text-xs">Features</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Everything you need for CSV imports
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              No more wrestling with column names or manual data mapping. CSV2CRM AI handles all the complexity.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature) => (
              <Card key={feature.title} className="hover:shadow-md transition-shadow duration-200">
                <CardContent className="pt-6">
                  <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center mb-4", feature.iconBg)}>
                    <span className={feature.iconColor}>{feature.icon}</span>
                  </div>
                  <h3 className="font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-20 sm:py-28 px-4 bg-muted/20 border-y">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <Badge variant="outline" className="mb-4 text-xs">How It Works</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Three steps. That&apos;s it.
            </h2>
            <p className="text-muted-foreground">
              No accounts. No complex setup. Just upload and import.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 sm:gap-8">
            {steps.map((step, i) => (
              <div key={step.number} className="relative text-center sm:text-left">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-lg flex-shrink-0">
                    {step.number}
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                  </div>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden sm:block absolute top-6 left-full -translate-x-1/2 text-muted-foreground">
                    <RiArrowRightLine className="h-5 w-5" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-muted flex items-center justify-center mx-auto mb-6 relative">
            <Image
              src="/logo.png"
              alt="CSV2CRM AI Logo"
              fill
              className="object-cover"
              sizes="64px"
            />
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Ready to import your data?
          </h2>
          <p className="text-muted-foreground mb-8">
            Free to use. No account required. Just upload and let AI do the work.
          </p>
          <Link
            href="/import"
            className={cn(
              buttonVariants({ size: "lg" }),
              "gap-2 text-base px-10 h-12 rounded-xl"
            )}
          >
            Start Importing Now
            <RiArrowRightLine className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Developer Section */}
      <section className="py-16 px-4 bg-muted/30 border-t">
        <div className="max-w-2xl mx-auto text-center">
          <Badge variant="outline" className="mb-4 text-xs">Developer</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">
            Meet the Developer
          </h2>
          <div className="flex flex-col items-center gap-4 mt-6">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center border text-primary">
              <span className="font-semibold text-2xl">B</span>
            </div>
            <div>
              <p className="font-bold text-lg text-foreground">Beru</p>
              <p className="text-sm text-muted-foreground mb-4">Software Developer & Builder</p>
            </div>
            <div className="flex items-center gap-3">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
              >
                <RiGithubLine size={16} />
                GitHub
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg overflow-hidden bg-muted flex items-center justify-center relative">
              <Image
                src="/logo.png"
                alt="CSV2CRM AI Logo"
                fill
                className="object-cover"
                sizes="28px"
              />
            </div>
            <span className="text-sm text-muted-foreground">CSV2CRM AI</span>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Designed & Developed by Beru. Built with Next.js + shadcn/ui.
          </p>
        </div>
      </footer>
    </div>
  );
}
