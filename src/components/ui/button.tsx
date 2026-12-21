// Local shadcn/ui Button adapted to the workspace palette.
import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";
const variants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-(--accent) hover:brightness-110 text-(--bg) px-4 h-10",
        ghost: "hover:bg-slate-400/15 size-9",
        outline: "border px-3 h-9 hover:bg-slate-400/10",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
export function Button({
  asChild,
  variant,
  className,
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof variants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={twMerge(clsx(variants({ variant }), className))}
      {...props}
    />
  );
}
