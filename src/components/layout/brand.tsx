import Link from "next/link";
import { ScanLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/config/constants";

/** Product wordmark + glyph. Links home by default. */
export function Brand({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 font-semibold tracking-tight",
        className,
      )}
      aria-label={`${APP_NAME} home`}
    >
      <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-lg">
        <ScanLine className="size-4" aria-hidden />
      </span>
      <span className="text-base">{APP_NAME}</span>
    </Link>
  );
}
