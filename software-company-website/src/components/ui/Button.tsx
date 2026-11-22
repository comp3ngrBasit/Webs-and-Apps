import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "group relative inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 disabled:opacity-60 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-blue text-white shadow-[0_8px_30px_-6px_rgb(57_135_255/0.55)] hover:shadow-[0_10px_40px_-4px_rgb(57_135_255/0.75)] hover:-translate-y-0.5 before:absolute before:inset-0 before:rounded-full before:bg-gradient-to-r before:from-blue before:via-[#5a76ff] before:to-violet before:opacity-0 before:transition-opacity hover:before:opacity-100 [&>*]:relative",
  secondary:
    "border border-line-strong bg-white/[0.03] text-fg backdrop-blur hover:bg-white/[0.07] hover:border-white/25 hover:-translate-y-0.5",
  ghost: "text-muted hover:text-fg",
};

const sizes = { md: "h-11 px-5 text-sm", lg: "h-13 px-7 text-[15px]" };

type Common = { variant?: Variant; size?: keyof typeof sizes; children: ReactNode; className?: string };

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: Common & { href: string } & Omit<ComponentProps<typeof Link>, "href" | "className">) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: Common & Omit<ComponentProps<"button">, "className">) {
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  );
}
