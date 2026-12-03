import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg" | "wide" | "full";
}

export const Container: React.FC<ContainerProps> = ({
  className,
  size = "lg",
  children,
  ...props
}) => {
  const sizeStyles = {
    sm: "max-w-3xl",
    md: "max-w-5xl",
    lg: "max-w-7xl",
    wide: "max-w-[var(--layout-wide-max)]",
    full: "max-w-full",
  };

  return (
    <div
      className={twMerge(
        clsx("mx-auto w-full px-[var(--layout-gutter)]", sizeStyles[size], className)
      )}
      {...props}
    >
      {children}
    </div>
  );
};
