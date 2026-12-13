import * as React from "react";
import Link from "next/link";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-accent text-white hover:bg-accent/90",
        primary: "bg-accent text-white hover:bg-accent/90",
        secondary: "border border-border bg-surface text-foreground hover:bg-surface-elevated",
        outline: "border border-border-strong bg-transparent text-foreground hover:border-accent hover:text-accent-soft",
        ghost: "text-muted hover:bg-surface-elevated hover:text-foreground",
        danger: "bg-error/10 text-error hover:bg-error/20",
        destructive: "bg-error/10 text-error hover:bg-error/20",
      },
      size: {
        xs: "h-8 rounded-md px-3 text-xs",
        sm: "h-9 rounded-md px-4 text-xs",
        md: "h-11 rounded-md px-6 text-sm",
        lg: "h-12 rounded-md px-8 text-base",
        icon: "h-10 w-10 rounded-md",
        default: "h-9 rounded-md px-4 text-sm",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  }
);

type ButtonOwnProps = {
  children?: React.ReactNode;
  href?: string;
  asChild?: boolean;
};

export type ButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> &
  ButtonOwnProps &
  VariantProps<typeof buttonVariants> & { className?: string };

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ children, href, asChild = false, variant, size, className, ...rest }, ref) => {
  const classes = cn(buttonVariants({ variant, size, className }));
  if (href) {
    const external = href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:");
    return external ? <a href={href} className={classes} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined}>{children}</a> : <Link href={href} className={classes}>{children}</Link>;
  }
  const Comp = asChild ? Slot : "button";
  return <Comp ref={ref} className={classes} {...rest}>{children}</Comp>;
});
Button.displayName = "Button";

export { buttonVariants };
