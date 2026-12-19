"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ScanLine } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useScanContext } from "@/components/scan/scan-context";

const NAV_LINKS = [
  { label: "How it works", target: "how-it-works" },
  { label: "Features", target: "features" },
  { label: "FAQ", target: "faq" },
];

function scrollToTarget(target: string | null) {
  if (!target) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  // Wait for the landing view to render after a reset, then scroll.
  requestAnimationFrame(() => {
    const el = document.getElementById(target);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

export function SiteHeader() {
  const scan = useScanContext();
  const router = useRouter();
  const [pending, setPending] = React.useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const showingResults = scan?.status === "done";

  // Navigate to a landing section (or top when target is null).
  const go = React.useCallback(
    (target: string | null) => {
      // Not on the home route context → just route home with a hash.
      if (!scan) {
        router.push(target ? `/#${target}` : "/");
        return;
      }
      if (showingResults) {
        setPending(target);
        setConfirmOpen(true);
        return;
      }
      scrollToTarget(target);
    },
    [scan, showingResults, router],
  );

  const confirmLeave = React.useCallback(() => {
    setConfirmOpen(false);
    scan?.reset();
    scrollToTarget(pending);
    setPending(null);
  }, [scan, pending]);

  return (
    <header className="border-border/60 bg-background/80 sticky top-0 z-40 border-b backdrop-blur-md">
      <Container className="flex h-14 items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => go(null)}
          className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          aria-label="Go to home"
        >
          <Brand asButton />
        </button>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Button
              key={link.target}
              variant="ghost"
              size="sm"
              onClick={() => go(link.target)}
            >
              {link.label}
            </Button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button size="sm" onClick={() => go("upload")}>
            <ScanLine aria-hidden />
            Scan resume
          </Button>
        </div>
      </Container>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Leave your analysis?</DialogTitle>
            <DialogDescription>
              This will clear your current results and take you back to the home
              page. Your resume isn&apos;t stored, so you&apos;d need to scan it
              again.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Stay on results
            </Button>
            <Button onClick={confirmLeave}>Leave</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
