import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { V2_TONE_SOFT_CLASS, V2Tone } from "@/v2/shared/constants/v2Tone";
import { cn } from "@/v2/shared/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ring-offset-background",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        outline: "border-border text-foreground",
        // Màu trạng thái theo token theme, dùng chung với V2Progress và V2SectionNav.
        success: V2_TONE_SOFT_CLASS[V2Tone.SUCCESS],
        warning: V2_TONE_SOFT_CLASS[V2Tone.WARNING],
        pro: `${V2_TONE_SOFT_CLASS[V2Tone.WARNING]} font-bold uppercase tracking-wider`,
      },
      size: {
        default: "px-2.5 py-0.5 text-xs",
        sm: "px-2 py-0.5 text-[11px]",
        xs: "h-4 px-1 py-0 text-[9px] rounded-[4px] leading-none",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <div
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
