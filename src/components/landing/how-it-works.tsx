import { Upload, ScanLine, ListChecks } from "lucide-react";
import { Container } from "@/components/layout/container";
import { MAX_FILE_SIZE_LABEL } from "@/lib/config/constants";

const STEPS = [
  {
    icon: Upload,
    title: "Upload your PDF",
    body: `Drag and drop or browse. PDF only, up to ${MAX_FILE_SIZE_LABEL}. No account, no setup.`,
  },
  {
    icon: ScanLine,
    title: "We analyze it in real time",
    body: "We extract the text, detect sections, and run a transparent, rule-based score across nine categories — watching the real progress as it happens.",
  },
  {
    icon: ListChecks,
    title: "Get actionable results",
    body: "See your score, strengths, issues ranked by severity, and specific fixes with before-and-after examples.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-border/60 border-t py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight">How it works</h2>
          <p className="text-muted-foreground mt-3">
            From PDF to a detailed report in seconds — no sign-up required.
          </p>
        </div>

        <ol className="mt-12 grid gap-8 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative">
              <div className="flex items-center gap-3">
                <span className="bg-primary text-primary-foreground flex size-9 items-center justify-center rounded-xl">
                  <step.icon className="size-4" aria-hidden />
                </span>
                <span className="text-muted-foreground text-sm font-medium tabular-nums">
                  Step {i + 1}
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold">{step.title}</h3>
              <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
