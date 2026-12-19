import * as React from "react";
import { BookOpen } from "lucide-react";
import {
  WorkflowCardOverlay,
  type WorkflowCardAction,
} from "@/v2/core/workflow";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";

export interface ErpHomeCardRowProps {
  label: string;
  action: WorkflowCardAction;
  onViewGuide: () => void;
}

/** Một dòng trang trong danh sách mobile; bấm hoặc khóa giống hệt thẻ trên sơ đồ. */
export const ErpHomeCardRow: React.FC<ErpHomeCardRowProps> = ({
  label,
  action,
  onViewGuide,
}) => {
  const { t } = useV2Translation();
  const Icon = action.icon;
  return (
    <div className="flex items-center gap-1">
      <div
        className={cn(
          "relative flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-md border border-border bg-card py-2 pl-3 pr-8",
          action.locked && "opacity-50",
        )}
      >
        {Icon && <Icon size={18} className="shrink-0 text-muted-foreground" />}
        <V2Text as="span" variant="body-sm" weight="medium">
          {label}
        </V2Text>
        <WorkflowCardOverlay title={label} action={action} />
      </div>
      <V2Button
        variant="ghost"
        size="icon"
        className="h-12 w-11 shrink-0"
        aria-label={t("v2.erpHome.guide.viewOf", { title: label })}
        onClick={onViewGuide}
      >
        <BookOpen className="h-4 w-4" />
      </V2Button>
    </div>
  );
};
