import { CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AtsSignals, ExtractedContent } from "@/types/analysis";

interface Check {
  label: string;
  pass: boolean;
  note: string;
}

export function AtsReport({
  ats,
  content,
}: {
  ats: AtsSignals;
  content: ExtractedContent;
}) {
  const contactVisible =
    content.contact.email.value != null || content.contact.phone.value != null;

  const checks: Check[] = [
    {
      label: "Text is machine-readable",
      pass: ats.textExtractable && !ats.likelyScanned,
      note: ats.textExtractable
        ? "Your resume text can be extracted by parsers."
        : "Little or no text could be extracted.",
    },
    {
      label: "Standard section headings",
      pass: ats.standardHeadingCount >= 3,
      note: `${ats.standardHeadingCount} standard heading(s) detected. ATS relies on conventional headings.`,
    },
    {
      label: "Single-column layout",
      pass: !ats.multiColumnRisk,
      note: ats.multiColumnRisk
        ? "A multi-column layout may be read out of order by some parsers."
        : "A single-column flow reads predictably.",
    },
    {
      label: "No complex tables",
      pass: !ats.tableRisk,
      note: ats.tableRisk
        ? "Table-like layout detected, which can be flattened unpredictably."
        : "No risky table layouts detected.",
    },
    {
      label: "Contact details visible",
      pass: contactVisible,
      note: contactVisible
        ? "Email/phone were found in the text layer."
        : "No contact details were found in the text layer.",
    },
  ];

  return (
    <div className="space-y-4">
      <ul className="space-y-2.5">
        {checks.map((check) => (
          <li key={check.label} className="flex items-start gap-3">
            {check.pass ? (
              <CheckCircle2 className="text-success mt-0.5 size-5 shrink-0" aria-hidden />
            ) : (
              <AlertTriangle className="text-warning mt-0.5 size-5 shrink-0" aria-hidden />
            )}
            <div className="space-y-0.5">
              <p className={cn("text-sm font-medium")}>{check.label}</p>
              <p className="text-muted-foreground text-sm">{check.note}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="text-muted-foreground border-border flex items-start gap-2 rounded-lg border border-dashed p-3 text-xs">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>
          These are heuristic checks, not a simulation of any specific ATS. Real
          systems vary — treat this as guidance for making your resume easier to
          parse.
        </p>
      </div>
    </div>
  );
}
