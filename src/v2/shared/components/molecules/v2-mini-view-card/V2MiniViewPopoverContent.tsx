import * as React from "react";
import { ExternalLink } from "lucide-react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { MiniViewResolvedData } from "./V2MiniViewCard.type";

export interface V2MiniViewPopoverContentProps {
  data: MiniViewResolvedData;
  fallbackTitle: string;
  onSelectTab: (tabKey?: string) => void;
}

export const V2MiniViewPopoverContent: React.FC<
  V2MiniViewPopoverContentProps
> = ({ data, fallbackTitle, onSelectTab }) => {
  const { t } = useV2Translation();
  const title = data.title || fallbackTitle;
  const sections = data.detailSections ?? [];
  const lineItems = data.lineItems ?? [];

  return (
    <div
      data-testid="v2-mini-view-popover-content"
      className="flex flex-col gap-3 max-w-[380px] text-xs"
    >
      <div className="flex items-start justify-between gap-2 border-b border-border/60 pb-2">
        <div className="min-w-0">
          <V2Text
            as="div"
            variant="body-sm"
            weight="semibold"
            className="truncate"
          >
            {title}
          </V2Text>
          {data.subtitle && (
            <V2Text
              as="div"
              variant="caption"
              color="muted"
              className="truncate"
            >
              {data.subtitle}
            </V2Text>
          )}
        </div>
        {data.statusLabel && (
          <V2Badge variant="outline" className="shrink-0">
            {data.statusLabel}
          </V2Badge>
        )}
      </div>

      <div className="max-h-[260px] overflow-y-auto pr-1 space-y-3">
        {(sections.length > 0
          ? sections
          : data.summaryFields.length > 0
            ? [{ title: "", fields: data.summaryFields }]
            : []
        ).map((sec, idx) => (
          <div key={`${sec.title}-${idx}`} className="space-y-1.5">
            {sec.title && (
              <V2Text
                as="div"
                variant="caption"
                weight="semibold"
                color="muted"
              >
                {sec.title}
              </V2Text>
            )}
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              {sec.fields.map((field, fIdx) => (
                <div key={`${field.label}-${fIdx}`} className="min-w-0">
                  <div className="text-[11px] text-muted-foreground truncate">
                    {field.label}
                  </div>
                  <div className="font-medium tabular-nums truncate">
                    {field.value || "—"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {lineItems.length > 0 && (
          <div className="space-y-1 border-t border-border/60 pt-2">
            <V2Text as="div" variant="caption" weight="semibold" color="muted">
              {t("v2.miniView.previewDetails", "Xem nhanh chi tiết")} (
              {lineItems.length})
            </V2Text>
            <div className="space-y-1">
              {lineItems.slice(0, 8).map((item, idx) => (
                <div
                  key={item.id ?? `${item.name}-${idx}`}
                  className="flex items-center justify-between gap-2 text-[11px]"
                >
                  <V2Text
                    as="span"
                    variant="caption"
                    className="truncate flex-1 text-[11px]"
                  >
                    {item.name}
                  </V2Text>
                  {item.qty !== undefined && (
                    <V2Text
                      as="span"
                      variant="caption"
                      color="muted"
                      className="tabular-nums shrink-0 text-[11px]"
                    >
                      x{item.qty}
                    </V2Text>
                  )}
                  {item.total !== undefined && (
                    <V2Text
                      as="span"
                      variant="caption"
                      weight="medium"
                      className="tabular-nums shrink-0 text-[11px]"
                    >
                      {item.total}
                    </V2Text>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {data.notes && (
          <div className="border-t border-border/60 pt-2">
            <V2Text as="div" variant="caption" color="muted">
              {data.notes}
            </V2Text>
          </div>
        )}
      </div>

      {data.onOpenFullDrawer && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-2">
          <V2Button
            type="button"
            size="xs"
            variant="default"
            onClick={() => onSelectTab(undefined)}
            className="gap-1"
          >
            <ExternalLink className="h-3 w-3" />
            {t("v2.miniView.openFullDrawer", "Mở Full Drawer")}
          </V2Button>
          {data.tabs?.map((tab) => (
            <V2Button
              key={tab.key}
              type="button"
              size="xs"
              variant="outline"
              onClick={() => onSelectTab(tab.key)}
            >
              {tab.label}
            </V2Button>
          ))}
        </div>
      )}
    </div>
  );
};
