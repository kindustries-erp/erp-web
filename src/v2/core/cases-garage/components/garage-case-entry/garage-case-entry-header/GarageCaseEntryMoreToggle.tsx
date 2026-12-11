import { ChevronDown, ChevronRight } from "lucide-react";
import { V2Button } from "@/v2/shared/components";

export interface GarageCaseEntryMoreToggleProps {
  label: string;
  open: boolean;
  /** Số ô đã nhập trong nhóm; 0 thì không hiện số. */
  filled: number;
  onToggle: () => void;
}

/** Nút mở/thu gọn nhóm "Thông tin khác" của đầu phiếu, kèm số ô đã nhập. */
export function GarageCaseEntryMoreToggle({
  label,
  open,
  filled,
  onToggle,
}: GarageCaseEntryMoreToggleProps) {
  const Icon = open ? ChevronDown : ChevronRight;
  return (
    <V2Button
      type="button"
      size="sm"
      variant="ghost"
      className="self-start px-1"
      aria-expanded={open}
      leftIcon={<Icon className="size-3.5" />}
      onClick={onToggle}
    >
      {filled ? `${label} (${filled})` : label}
    </V2Button>
  );
}
