import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Container } from "@/components/layout/container";
import { APP_NAME, CACHE_RETENTION_DAYS } from "@/lib/config/constants";

export const metadata: Metadata = {
  title: "Privacy",
  description: `How ${APP_NAME} handles your resume and data.`,
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="text-muted-foreground space-y-2 text-sm leading-relaxed">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1 py-16">
        <Container className="max-w-2xl space-y-8">
          <header className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">
              Privacy
            </h1>
            <p className="text-muted-foreground text-sm">
              {APP_NAME} is built to analyze your resume without compromising your
              privacy. Here&apos;s exactly how it works.
            </p>
          </header>

          <Section title="What we process">
            <p>
              When you upload a PDF, we read its text to produce your analysis:
              we extract contact details, sections, experience, skills, and other
              content, then score it with a deterministic, rule-based engine.
            </p>
          </Section>

          <Section title="We don't store your PDF file">
            <p>
              Your uploaded PDF is processed in memory on the server to generate
              your report and is never written to disk or object storage. We
              don&apos;t keep a copy of your resume file.
            </p>
          </Section>

          <Section title="We cache analysis results (not your file)">
            <p>
              To make repeat scans instant, we cache the{" "}
              <strong>analysis result</strong> (the JSON report — scores,
              findings, and the text we extracted) keyed by a one-way fingerprint
              (SHA-256) of your file&apos;s contents. We do not store the file
              itself, and the fingerprint can&apos;t be reversed back into your
              PDF.
            </p>
            <p>
              Cached results are automatically deleted {CACHE_RETENTION_DAYS} days
              after they were last accessed. You can run a self-hosted instance
              without any caching by leaving the database unconfigured.
            </p>
          </Section>

          <Section title="We don't use third-party AI">
            <p>
              Your resume content is <strong>not</strong> sent to any external AI
              provider, and it is never used to train models. All scoring runs on
              our own transparent, rule-based logic.
            </p>
          </Section>

          <Section title="No account, minimal data">
            <p>
              There&apos;s no login or account. We don&apos;t ask for personal
              information beyond the resume you choose to analyze. Basic, non-
              identifying request metadata may be used for rate limiting and
              abuse prevention.
            </p>
          </Section>

          <Section title="Security">
            <p>
              Uploads are validated and size-limited, and we don&apos;t log the
              contents of your resume. No system is perfectly secure, so avoid
              uploading information you aren&apos;t comfortable sharing.
            </p>
          </Section>

          <Section title="This may evolve">
            <p>
              If we change what we store or how we process your data, we will
              update this page and make the behavior clear before it applies to
              you.
            </p>
          </Section>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
