import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Link } from "react-router-dom";

type Variant = "primary" | "dark" | "yellow" | "ghost" | "ghostLight";
interface Shared {
  variant?: Variant;
  size?: "md" | "lg";
  block?: boolean;
  children: ReactNode;
}

const cls = ({ variant = "primary", size = "md", block }: Shared, extra?: string) =>
  ["btn", `btn--${variant}`, size === "lg" && "btn--lg", block && "btn--block", extra].filter(Boolean).join(" ");

export function Button({ variant, size, block, children, className, type = "button", ...rest }: Shared & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={cls({ variant, size, block, children }, className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  to,
  href,
  variant,
  size,
  block,
  children,
  className,
  ...rest
}: Shared & { to?: string; href?: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const c = cls({ variant, size, block, children }, className);
  if (to) return <Link to={to} className={c} {...rest}>{children}</Link>;
  const external = href?.startsWith("http");
  return (
    <a
      href={href}
      className={c}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {children}
    </a>
  );
}
