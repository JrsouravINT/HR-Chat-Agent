import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        success: "border-transparent bg-success text-success-foreground hover:bg-success/80",
        warning: "border-transparent bg-warning text-warning-foreground hover:bg-warning/80",
        outline: "text-foreground",
        muted: "border-transparent bg-muted text-muted-foreground",
        confidence: "border-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  confidence?: number;
}

function Badge({ className, variant, confidence, ...props }: BadgeProps) {
  let confidenceClass = "";
  if (variant === "confidence" && confidence !== undefined) {
    if (confidence >= 0.8) {
      confidenceClass = "bg-success text-success-foreground";
    } else if (confidence >= 0.6) {
      confidenceClass = "bg-warning text-warning-foreground";
    } else {
      confidenceClass = "bg-destructive text-destructive-foreground";
    }
  }

  return <div className={cn(badgeVariants({ variant }), confidenceClass, className)} {...props} />;
}

export { Badge, badgeVariants };
