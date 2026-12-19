import { Container } from "@/components/layout/container";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MAX_FILE_SIZE_LABEL } from "@/lib/config/constants";

const FAQS = [
  {
    q: "Is it free?",
    a: "Yes — completely free, with no account, sign-up, or payment required.",
  },
  {
    q: "Do you store my resume?",
    a: "We never store your PDF file, and we never send your resume to third-party AI services or use it to train models. To make repeat scans instant, we do cache the analysis result (the report — not your file) keyed by a one-way fingerprint of the file's contents, and delete it after 90 days.",
  },
  {
    q: "Is this an ATS?",
    a: "No. We run heuristic checks that approximate how ATS-friendly your resume is (layout, headings, readability), but we don't simulate any specific applicant tracking system. Real systems vary.",
  },
  {
    q: "What files are supported?",
    a: `Text-based PDF files up to ${MAX_FILE_SIZE_LABEL}. Scanned or image-only PDFs aren't supported yet because we don't run OCR — export a text-based PDF for best results.`,
  },
  {
    q: "How is the score calculated?",
    a: "A deterministic, rule-based engine scores nine weighted categories (contact, structure, ATS readability, summary, experience, skills, projects, education, achievements). Every category shows its own explanation — there's no AI guessing your score.",
  },
  {
    q: "Will a high score guarantee interviews?",
    a: "No. The score is a tool to help you strengthen your resume — it is not a prediction of interview or hiring outcomes.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="border-border/60 border-t py-20">
      <Container className="max-w-3xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            Frequently asked questions
          </h2>
          <p className="text-muted-foreground mt-3">
            Everything else you might be wondering.
          </p>
        </div>

        <Accordion type="single" collapsible className="mt-10 w-full">
          {FAQS.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left text-sm font-medium">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-sm leading-relaxed">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Container>
    </section>
  );
}
