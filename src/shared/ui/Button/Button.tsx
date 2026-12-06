import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /**
   * Repassa os estilos e props do botão para o elemento filho (ex.: <a>),
   * evitando aninhamento inválido de elementos interativos.
   */
  asChild?: boolean;
}

const baseStyles =
  "inline-flex items-center justify-center font-heading font-semibold rounded-md transition-colors duration-micro ease-standard motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed cursor-pointer";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-brand-primary text-foreground hover:bg-brand-secondary focus-visible:outline-brand-accent",
  secondary:
    "bg-surface-elevated text-foreground hover:bg-surface-muted focus-visible:outline-brand-accent",
  outline:
    "border border-border text-foreground hover:bg-surface-elevated hover:border-brand-accent focus-visible:outline-brand-accent",
  ghost:
    "text-foreground-muted hover:text-foreground hover:bg-surface-elevated focus-visible:outline-brand-accent",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-3 text-xs gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-12 min-h-[48px] px-7 text-base gap-2.5",
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

/**
 * Resolve as classes visuais do botão. Reutilizável por elementos que
 * precisam da mesma aparência sem o elemento <button> (ex.: <a>).
 */
export const buttonStyles = ({
  variant = "primary",
  size = "md",
  className,
}: ButtonStyleOptions = {}) =>
  twMerge(clsx(baseStyles, variantStyles[variant], sizeStyles[size], className));

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", asChild = false, children, ...props }, ref) => {
    const classes = buttonStyles({ variant, size, className });

    if (asChild) {
      const child = React.Children.only(children) as React.ReactElement<Record<string, unknown>>;
      const childClassName = child.props.className as string | undefined;

      return React.cloneElement(child, {
        ...props,
        className: twMerge(clsx(childClassName, classes)),
      } as Partial<Record<string, unknown>>);
    }

    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
