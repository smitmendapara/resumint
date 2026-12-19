import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { Container } from "@/components/layout/container";
import { CopyrightYear } from "@/components/layout/copyright-year";
import { APP_NAME } from "@/lib/config/constants";

export function SiteFooter() {
  return (
    <footer className="border-border/60 mt-auto border-t">
      <Container className="flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <Brand />
          <p className="text-muted-foreground max-w-sm text-sm">
            A free, private resume analyzer. Your file is processed in memory and
            never stored.
          </p>
        </div>

        <div className="flex flex-col gap-3 text-sm">
          <Link
            href="/privacy"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="size-4" aria-hidden />
            Privacy
          </Link>
          <p className="text-muted-foreground">
            © <CopyrightYear /> {APP_NAME}
          </p>
        </div>
      </Container>
    </footer>
  );
}
