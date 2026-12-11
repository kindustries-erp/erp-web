import * as React from "react";
import * as SheetPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import {
  FLOATING_OVERLAY_CLASS,
  FLOATING_SURFACE_CLASS,
} from "@/v2/shared/ui/floating-surface";

const Sheet = SheetPrimitive.Root;
const SheetTrigger = SheetPrimitive.Trigger;
const SheetClose = SheetPrimitive.Close;
const SheetPortal = SheetPrimitive.Portal;

const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-[450]",
      FLOATING_OVERLAY_CLASS,
      "data-[state=open]:animate-fade-in-0 data-[state=closed]:animate-fade-out-0",
      className,
    )}
    data-v2-sheet-overlay
    {...props}
  />
));
SheetOverlay.displayName = SheetPrimitive.Overlay.displayName;

export const sheetVariants = cva(
  cn(
    "fixed z-[450] flex flex-col",
    FLOATING_SURFACE_CLASS,
    "text-foreground transition ease-in-out duration-300",
  ),
  {
    variants: {
      side: {
        top: "inset-x-0 top-0 border-b border-[color:var(--drawer-border,var(--border))] dark:border-b-white/[0.08] data-[state=closed]:animate-fade-out-0 data-[state=open]:animate-fade-in-0",
        bottom:
          "inset-x-0 bottom-0 border-t border-[color:var(--drawer-border,var(--border))] dark:border-t-white/[0.08] data-[state=closed]:animate-slide-out-to-bottom data-[state=open]:animate-slide-in-from-bottom",
        left: "inset-y-0 left-0 h-full border-r border-[color:var(--drawer-border,var(--border))] dark:border-r-white/[0.08] data-[state=closed]:animate-fade-out-0 data-[state=open]:animate-fade-in-0",
        right:
          "inset-y-0 right-0 h-full border-l border-[color:var(--drawer-border,var(--border))] dark:border-l-white/[0.08] data-[state=closed]:animate-slide-out-to-right data-[state=open]:animate-slide-in-from-right",
        floating:
          "top-[var(--v2-drawer-top,10px)] right-[var(--v2-drawer-right,16px)] md:right-[var(--v2-drawer-right,20px)] bottom-[var(--v2-drawer-bottom,16px)] h-[calc(100dvh-var(--v2-drawer-top,10px)-var(--v2-drawer-bottom,16px))] rounded-[var(--v2-drawer-radius,16px)] border border-[color:var(--drawer-border,var(--border))] dark:border-white/[0.08] shadow-[var(--drawer-shadow,var(--panel-shadow,0_12px_30px_rgba(15,23,42,0.16)))] data-[state=closed]:animate-slide-out-to-right data-[state=open]:animate-slide-in-from-right",
        fullscreen:
          "inset-0 w-full h-full rounded-none border-0 shadow-none data-[state=closed]:animate-slide-out-to-right data-[state=open]:animate-slide-in-from-right",
      },
    },
    defaultVariants: {
      side: "right",
    },
  },
);

export interface SheetContentProps
  extends
    React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content>,
    VariantProps<typeof sheetVariants> {
  hideCloseButton?: boolean;
  hideOverlay?: boolean;
  overlayClassName?: string;
  overlayStyle?: React.CSSProperties;
  closeAriaLabel?: string;
}

const SheetContent = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Content>,
  SheetContentProps
>(
  (
    {
      side = "right",
      className,
      children,
      hideCloseButton = false,
      hideOverlay = false,
      overlayClassName,
      overlayStyle,
      closeAriaLabel = "Close",
      ...props
    },
    ref,
  ) => (
    <SheetPortal>
      {!hideOverlay && (
        <SheetOverlay className={overlayClassName} style={overlayStyle} />
      )}
      <SheetPrimitive.Content
        ref={ref}
        data-v2-standard-drawer
        data-v2-drawer-floating={side === "floating" ? "" : undefined}
        className={cn(sheetVariants({ side }), className)}
        {...props}
      >
        {children}
        {!hideCloseButton && (
          <SheetPrimitive.Close
            aria-label={closeAriaLabel}
            className="absolute right-4 top-3.5 z-20 rounded-md p-1.5 opacity-70 transition-opacity hover:opacity-100 hover:bg-surface-hover focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer text-muted-fg hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPortal>
  ),
);
SheetContent.displayName = SheetPrimitive.Content.displayName;

const SheetHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex flex-col space-y-1 px-4 py-3 border-b border-border/60 shrink-0 text-left",
      className,
    )}
    {...props}
  />
);
SheetHeader.displayName = "SheetHeader";

const SheetFooter = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "flex items-center px-4 py-3 border-t border-border/60 bg-surface/50 shrink-0",
      className,
    )}
    {...props}
  />
);
SheetFooter.displayName = "SheetFooter";

const SheetTitle = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Title
    ref={ref}
    className={cn(
      "text-sm font-semibold leading-none tracking-tight text-foreground",
      className,
    )}
    {...props}
  />
));
SheetTitle.displayName = SheetPrimitive.Title.displayName;

const SheetDescription = React.forwardRef<
  React.ElementRef<typeof SheetPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Description
    ref={ref}
    className={cn("text-xs text-muted-fg leading-relaxed", className)}
    {...props}
  />
));
SheetDescription.displayName = SheetPrimitive.Description.displayName;

export {
  Sheet,
  SheetPortal,
  SheetOverlay,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
