import * as React from "react";
import { ExternalLink, Lock } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components";
import type { ProcessGuideOpenAction } from "../../processGuideView.type";

/** Nút mở trang làm việc của bước; thiếu quyền thì khóa và ghi lý do. */
export const ProcessGuideOpenButton: React.FC<{
  open: ProcessGuideOpenAction;
}> = ({ open }) => {
  const Icon = open.lockedReason ? Lock : ExternalLink;
  return (
    <div className="space-y-1">
      <V2Button
        type="button"
        className="min-h-11 sm:min-h-0"
        disabled={Boolean(open.lockedReason)}
        leftIcon={<Icon className="h-3.5 w-3.5" />}
        onClick={open.onOpen}
      >
        {open.label}
      </V2Button>
      {open.lockedReason && (
        <V2Text as="p" color="muted">
          {open.lockedReason}
        </V2Text>
      )}
    </div>
  );
};
ProcessGuideOpenButton.displayName = "ProcessGuideOpenButton";
