import * as React from "react";
import { V2Badge, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  type MiniViewEntry,
  type MiniViewFieldItem,
  type MiniViewFieldTone,
  type MiniViewStatsLayout,
  useV2MiniViewStore,
} from "@/v2/shared/stores/useV2MiniViewStore";
import { cn } from "@/v2/shared/utils/cn";
import type { MiniViewResolvedData } from "./V2MiniViewCard.type";
import { V2MiniViewFooter } from "./V2MiniViewFooter";

export interface V2MiniViewBodyProps {
  entry: MiniViewEntry;
  data: MiniViewResolvedData;
  fallbackTitle: string;
  zIndex: number;
  onOpenFullDrawer?: (tabKey?: string) => void;
}

const TONE_CLASSES: Record<MiniViewFieldTone, string> = {
  default: "text-foreground",
  muted: "text-muted-foreground",
  primary: "text-primary",
  success: "text-up-fg",
  warning: "text-warn-fg",
  destructive: "text-destructive",
};

const LAYOUT_CLASSES: Record<MiniViewStatsLayout, string> = {
  "grid-2": "grid grid-cols-2 gap-x-3 gap-y-1.5",
  "grid-3": "grid grid-cols-3 gap-x-2.5 gap-y-1.5",
  list: "flex flex-col gap-1.5",
};

export const V2MiniViewBody: React.FC<V2MiniViewBodyProps> = ({
  entry,
  data,
  fallbackTitle,
  zIndex,
  onOpenFullDrawer,
}) => {
  const { t } = useV2Translation();
  const bringToFront = useV2MiniViewStore((s) => s.bringToFront);
  const [popoverOpen, setPopoverOpen] = React.useState(false);

  React.useEffect(() => {
    if (entry.isMinimized) setPopoverOpen(false);
  }, [entry.isMinimized]);

  const handleSelectTab = (tabKey?: string) => {
    setPopoverOpen(false);
    onOpenFullDrawer?.(tabKey);
  };

  const renderContext = { entry, data, openFullDrawer: handleSelectTab };
  const layoutClass = LAYOUT_CLASSES[data.statsLayout ?? "grid-2"];

  const renderStatField = (field: MiniViewFieldItem, idx: number) => (
    <div
      key={`${field.label}-${idx}`}
      className={cn("min-w-0", field.colSpan === 2 && "col-span-2")}
    >
      <div className="flex items-center gap-1 min-w-0">
        <V2Text
          as="span"
          variant="caption"
          color="muted"
          truncate
          className="text-[11px]"
        >
          {field.label}
        </V2Text>
        {field.badge && (
          <V2Badge
            variant="outline"
            className="h-3.5 px-1 py-0 text-[9px] shrink-0"
          >
            {field.badge}
          </V2Badge>
        )}
      </div>
      <div
        className={cn(
          "text-xs font-medium tabular-nums truncate",
          TONE_CLASSES[field.tone ?? "default"],
        )}
        title={field.hint}
      >
        {field.renderValue
          ? field.renderValue(field, entry)
          : field.value || "—"}
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        "flex flex-col flex-1 min-h-0 px-3 py-2.5 gap-2",
        data.hideQuickPopover ? "overflow-hidden" : "overflow-y-auto",
      )}
    >
      {data.renderStats ? (
        data.hideQuickPopover ? (
          <div className="flex-1 min-h-0 flex flex-col">
            {data.renderStats(renderContext)}
          </div>
        ) : (
          data.renderStats(renderContext)
        )
      ) : data.loading && data.summaryFields.length === 0 ? (
        <V2Text variant="caption" color="muted">
          {t("v2.miniView.loading", "Đang tải thông tin cơ bản...")}
        </V2Text>
      ) : data.error && data.summaryFields.length === 0 ? (
        <V2Text variant="caption" color="destructive">
          {data.error}
        </V2Text>
      ) : (
        <div className={layoutClass}>
          {data.summaryFields.map(renderStatField)}
        </div>
      )}

      <V2MiniViewFooter
        entry={entry}
        data={data}
        fallbackTitle={fallbackTitle}
        zIndex={zIndex}
        popoverOpen={popoverOpen}
        onPopoverOpenChange={setPopoverOpen}
        onBringToFront={() => bringToFront(entry.instanceId)}
        onOpenFullDrawer={onOpenFullDrawer}
        onSelectTab={handleSelectTab}
      />
    </div>
  );
};
