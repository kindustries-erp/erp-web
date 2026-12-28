import * as RadixPopover from "@radix-ui/react-popover";
import { cn } from "@/shared/utils";
import { V2PopoverSide, V2PopoverAlign } from "@/v2/shared/types";

interface PopoverProps {
  children: React.ReactNode;
  content: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: V2PopoverSide | `${V2PopoverSide}`;
  align?: V2PopoverAlign | `${V2PopoverAlign}`;
  sideOffset?: number;
  className?: string;
  glass?: boolean;
  /** Popover chỉ để xem: không nhận focus khi mở, không trả focus về trigger khi đóng */
  disableAutoFocus?: boolean;
}

const preventAutoFocus = (event: Event) => event.preventDefault();

export function Popover({
  children,
  content,
  open,
  onOpenChange,
  side = V2PopoverSide.BOTTOM,
  align = V2PopoverAlign.END,
  sideOffset = 8,
  className,
  glass,
  disableAutoFocus = false,
}: PopoverProps) {
  return (
    <RadixPopover.Root open={open} onOpenChange={onOpenChange}>
      <RadixPopover.Trigger asChild>{children}</RadixPopover.Trigger>
      <RadixPopover.Portal>
        <RadixPopover.Content
          side={side}
          align={align}
          sideOffset={sideOffset}
          onOpenAutoFocus={disableAutoFocus ? preventAutoFocus : undefined}
          onCloseAutoFocus={disableAutoFocus ? preventAutoFocus : undefined}
          style={{
            background: "var(--popup-bg, rgba(246, 248, 252, 0.65))",
            backdropFilter: "blur(24px) saturate(200%)",
            WebkitBackdropFilter: "blur(24px) saturate(200%)",
          }}
          className={cn(
            "z-[9999] rounded-xl border border-[color:var(--popup-border)] shadow-[0_16px_40px_-8px_rgba(15,23,42,0.18),0_4px_12px_rgba(15,23,42,0.08),0_0_0_1px_rgba(255,255,255,0.6)_inset] dark:shadow-[0_20px_48px_-8px_rgba(0,0,0,0.7),0_4px_16px_rgba(0,0,0,0.4),0_0_0_1px_rgba(255,255,255,0.06)_inset] data-[state=open]:animate-[popover-in_150ms_ease-out] data-[state=closed]:animate-[popover-out_100ms_ease-in]",
            glass &&
              "[--muted-fg:#374151] [--faint:#4b5563] [--foreground:#030712] [--popup-bg-hover:rgba(0,0,0,0.05)] text-[#1f2937] font-[450] dark:[--muted-fg:#94a3b8] dark:[--faint:#64748b] dark:[--foreground:#f8fafc] dark:[--popup-bg-hover:rgba(255,255,255,0.06)] dark:text-zinc-200",
            className,
          )}
        >
          {content}
        </RadixPopover.Content>
      </RadixPopover.Portal>
    </RadixPopover.Root>
  );
}
