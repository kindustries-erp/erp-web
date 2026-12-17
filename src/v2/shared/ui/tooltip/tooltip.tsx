import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/v2/shared/utils/cn";

export type TooltipProviderProps = React.ComponentPropsWithoutRef<
  typeof TooltipPrimitive.Provider
>;

const TooltipProviderContext = React.createContext(false);

const useHasTooltipProvider = () => React.useContext(TooltipProviderContext);

const TooltipProvider: React.FC<TooltipProviderProps> = ({
  delayDuration = 200,
  skipDelayDuration = 300,
  children,
  ...props
}) => (
  <TooltipProviderContext.Provider value={true}>
    <TooltipPrimitive.Provider
      delayDuration={delayDuration}
      skipDelayDuration={skipDelayDuration}
      {...props}
    >
      {children}
    </TooltipPrimitive.Provider>
  </TooltipProviderContext.Provider>
);
TooltipProvider.displayName = TooltipPrimitive.Provider.displayName;

const Tooltip = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;
const TooltipPortal = TooltipPrimitive.Portal;

export interface TooltipContentProps extends React.ComponentPropsWithoutRef<
  typeof TooltipPrimitive.Content
> {
  container?: HTMLElement | null;
}

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  TooltipContentProps
>(
  (
    {
      className,
      side = "top",
      align = "center",
      sideOffset = 6,
      container,
      ...props
    },
    ref,
  ) => (
    <TooltipPrimitive.Portal container={container}>
      <TooltipPrimitive.Content
        ref={ref}
        side={side}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 max-w-[min(360px,calc(100vw-24px))] overflow-hidden whitespace-normal break-words [overflow-wrap:anywhere] rounded-md px-3 py-2 text-[length:calc(13px*var(--app-font-scale,1))] leading-[calc(20px*var(--app-font-scale,1))] font-medium text-[var(--tooltip-fg,#0f172a)]",
          "bg-[var(--tooltip-bg,#ffffff)] border border-[color:var(--tooltip-border,rgba(15,23,42,0.12))] shadow-[var(--tooltip-shadow,0_8px_24px_-4px_rgba(15,23,42,0.12),0_2px_6px_-1px_rgba(15,23,42,0.06))]",
          "animate-in fade-in-0 zoom-in-95",
          "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          "data-[side=bottom]:slide-in-from-top-1.5 data-[side=top]:slide-in-from-bottom-1.5",
          "data-[side=left]:slide-in-from-right-1.5 data-[side=right]:slide-in-from-left-1.5",
          className,
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  ),
);
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

const TooltipArrow = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Arrow>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Arrow>
>(({ className, ...props }, ref) => (
  <TooltipPrimitive.Arrow
    ref={ref}
    className={cn("fill-[var(--tooltip-bg,#ffffff)]", className)}
    {...props}
  />
));
TooltipArrow.displayName = TooltipPrimitive.Arrow.displayName;

export {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
  useHasTooltipProvider,
  TooltipPortal,
  TooltipArrow,
};
