import {
  ShieldCheck,
  Gauge,
  FileSearch,
  Lightbulb,
  GraduationCap,
  Zap,
} from "lucide-react";
import { Container } from "@/components/layout/container";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Private by design",
    body: "Your resume is processed in memory and never sent to third-party AI services.",
  },
  {
    icon: Gauge,
    title: "Transparent scoring",
    body: "A deterministic, rule-based engine — every category score comes with a plain-language explanation. No black box.",
  },
  {
    icon: FileSearch,
    title: "ATS compatibility checks",
    body: "Heuristic checks for multi-column layouts, tables, standard headings, and readability.",
  },
  {
    icon: Lightbulb,
    title: "Actionable fixes",
    body: "Specific, prioritized recommendations with before-and-after examples — not generic advice.",
  },
  {
    icon: GraduationCap,
    title: "Fresher-aware",
    body: "Scoring adapts to your profile, so students aren't judged like 10-year veterans.",
  },
  {
    icon: Zap,
    title: "Free & instant",
    body: "No account, no payment, no waiting — just upload and get your report.",
  },
];

export function Features() {
  return (
    <section id="features" className="border-border/60 border-t py-20">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Everything you need to strengthen your resume
          </h2>
          <p className="text-muted-foreground mt-3">
            Built for accuracy, privacy, and transparency.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="border-border bg-card rounded-2xl border p-6"
            >
              <span className="bg-muted text-foreground flex size-10 items-center justify-center rounded-xl">
                <feature.icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold">{feature.title}</h3>
              <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
                {feature.body}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
