import Link from "next/link";
import { ScanLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/config/constants";

function BrandMark() {
  return (
    <>
      <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-lg">
        <ScanLine className="size-4" aria-hidden />
      </span>
      <span className="text-base">{APP_NAME}</span>
    </>
  );
}

/**
 * Product wordmark + glyph. Renders as a Link by default, or as an inert span
 * (`asButton`) when the caller wraps it in its own interactive element.
 */
export function Brand({
  className,
  href = "/",
  asButton = false,
}: {
  className?: string;
  href?: string;
  asButton?: boolean;
}) {
  const classes = cn(
    "group inline-flex items-center gap-2 font-semibold tracking-tight",
    className,
  );

  if (asButton) {
    return (
      <span className={classes}>
        <BrandMark />
      </span>
    );
  }

  return (
    <Link href={href} className={classes} aria-label={`${APP_NAME} home`}>
      <BrandMark />
    </Link>
  );
}
