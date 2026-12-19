import type { ReactNode } from "react";
import type {
  ExtractedContent,
  ExtractedField,
} from "@/types/analysis";

function NotDetected() {
  return (
    <span className="text-muted-foreground/70 bg-muted rounded px-1.5 py-0.5 text-xs">
      Not detected
    </span>
  );
}

function ConfidenceHint({
  confidence,
}: {
  confidence: ExtractedField<string>["confidence"];
}) {
  if (confidence !== "low" && confidence !== "medium") return null;
  return (
    <span className="text-muted-foreground/70 ml-2 text-xs">
      · {confidence} confidence
    </span>
  );
}

function FieldRow({
  label,
  field,
}: {
  label: string;
  field: ExtractedField<string>;
}) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
      <span className="text-muted-foreground w-28 shrink-0 text-xs font-medium uppercase tracking-wide">
        {label}
      </span>
      <span className="text-sm break-words">
        {field.value ? (
          <>
            {field.value}
            <ConfidenceHint confidence={field.confidence} />
          </>
        ) : (
          <NotDetected />
        )}
      </span>
    </div>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item, i) => (
        <span
          key={`${item}-${i}`}
          className="border-border bg-muted/50 rounded-md border px-2 py-1 text-xs"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function Block({
  title,
  empty,
  children,
}: {
  title: string;
  empty?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold">{title}</h4>
      {empty ? <NotDetected /> : children}
    </div>
  );
}

export function ContentOverview({ content }: { content: ExtractedContent }) {
  const c = content.contact;
  return (
    <div className="space-y-6">
      <p className="text-muted-foreground text-sm">
        This is what we extracted from your PDF. Anything marked{" "}
        <span className="text-muted-foreground/70 bg-muted rounded px-1.5 py-0.5 text-xs">
          Not detected
        </span>{" "}
        was not confidently found — verify it rather than assuming it&apos;s
        missing from your resume.
      </p>

      <div className="grid gap-2">
        <FieldRow label="Name" field={c.name} />
        <FieldRow label="Email" field={c.email} />
        <FieldRow label="Phone" field={c.phone} />
        <FieldRow label="Location" field={c.location} />
        <FieldRow label="LinkedIn" field={c.linkedin} />
        <FieldRow label="GitHub" field={c.github} />
        <FieldRow label="Website" field={c.website} />
      </div>

      <Block title="Professional Summary" empty={!content.summary.value}>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {content.summary.value}
        </p>
      </Block>

      <Block title="Work Experience" empty={content.experience.length === 0}>
        <ul className="space-y-3">
          {content.experience.map((e, i) => (
            <li key={i} className="border-border rounded-lg border p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-medium">
                  {e.title ?? "Role"}
                  {e.company ? (
                    <span className="text-muted-foreground font-normal">
                      {" "}
                      · {e.company}
                    </span>
                  ) : null}
                </span>
                {e.startDate || e.endDate ? (
                  <span className="text-muted-foreground text-xs">
                    {[e.startDate, e.endDate].filter(Boolean).join(" – ")}
                  </span>
                ) : null}
              </div>
              {e.bullets.length > 0 ? (
                <ul className="text-muted-foreground mt-2 list-disc space-y-1 pl-4 text-sm">
                  {e.bullets.map((b, bi) => (
                    <li key={bi}>{b}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Skills" empty={content.skills.length === 0}>
        <Chips items={content.skills} />
      </Block>

      <Block title="Projects" empty={content.projects.length === 0}>
        <ul className="space-y-2">
          {content.projects.map((p, i) => (
            <li key={i} className="text-sm">
              <span className="font-medium">{p.name ?? "Project"}</span>
              {p.description ? (
                <span className="text-muted-foreground"> — {p.description}</span>
              ) : null}
            </li>
          ))}
        </ul>
      </Block>

      <div className="grid gap-6 sm:grid-cols-2">
        <Block title="Education" empty={content.education.length === 0}>
          <ul className="space-y-2">
            {content.education.map((e, i) => (
              <li key={i} className="text-sm">
                <span className="font-medium">{e.degree ?? "Qualification"}</span>
                {e.institution ? (
                  <span className="text-muted-foreground block text-xs">
                    {e.institution}
                    {e.endDate ? ` · ${e.endDate}` : ""}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </Block>

        <Block
          title="Certifications"
          empty={content.certifications.length === 0}
        >
          <Chips items={content.certifications} />
        </Block>
      </div>
    </div>
  );
}
