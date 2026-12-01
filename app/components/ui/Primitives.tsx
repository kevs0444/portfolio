import type { ButtonHTMLAttributes, HTMLAttributes } from "react";
import { cn } from "./cn";

export type ButtonVariant = "default" | "secondary" | "outline" | "ghost";
export type ButtonSize = "default" | "sm" | "icon";

export function buttonClasses({
  variant = "default",
  size = "default",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(
    "ui-btn",
    `ui-btn--${variant}`,
    size !== "default" ? `ui-btn--${size}` : undefined,
    className,
  );
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = "default",
  size = "default",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    />
  );
}

export type BadgeVariant = "default" | "secondary" | "outline" | "live";

export function Badge({
  variant = "secondary",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return <span className={cn("ui-badge", `ui-badge--${variant}`, className)} {...props} />;
}

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("panel ui-card", className)} {...props} />;
}

export function Separator({
  orientation = "horizontal",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { orientation?: "horizontal" | "vertical" }) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={cn("ui-separator", `ui-separator--${orientation}`, className)}
      {...props}
    />
  );
}
