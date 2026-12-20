import type React from "react";
import Link from "next/link";

const linkStyles = {
  inline: "underline",
  pill: "inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors duration-micro ease-standard hover:border-brand-accent hover:bg-surface-elevated focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus motion-reduce:transition-none",
};

export interface DestinationLinkProps {
  href: string;
  children: React.ReactNode;
  /** `inline` para a lista discreta da home; `pill` para blocos de destinos relacionados. */
  variant?: keyof typeof linkStyles;
}

/** Link compartilhado para variantes de destino (home e landings). */
export function DestinationLink({ href, children, variant = "inline" }: DestinationLinkProps) {
  return (
    <Link href={href} className={linkStyles[variant]}>
      {children}
    </Link>
  );
}
