import * as React from "react";
import { Lock } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import "../../../reconciliation.locale";
import { SHEET_TONE } from "../../sheetTone.styles";

export interface ReconciliationLegendProps {
  /** Sheet đang xem điền được. */
  fillable: boolean;
  /** Các sheet điền được, để chỉ đường từ sheet tra cứu. */
  fillSheets: { key: string; label: string }[];
  onSelectSheet: (key: string) => void;
  /** Có ô bị chứng từ khác giữ (ổ khóa); chữ ở `legend.locked`. */
  hasLocks?: boolean;
}

const SWATCHES = ["fill", "changed", "plain"] as const;

/** Một dòng nói màu nào là ô điền được; ở sheet tra cứu thì chỉ sang sheet điền. */
export const ReconciliationLegend: React.FC<ReconciliationLegendProps> = ({
  fillable,
  fillSheets,
  onSelectSheet,
  hasLocks,
}) => {
  const k = useReconciliationText();
  return (
    <div
      role="note"
      className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2"
    >
      {fillable ? (
        <>
          {SWATCHES.map((kind) => (
            <span key={kind} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className={cn(
                  "h-3.5 w-5 rounded-sm border border-border",
                  SHEET_TONE[kind],
                )}
              />
              <V2Text as="span" variant="caption">
                {k(`legend.${kind}`)}
              </V2Text>
            </span>
          ))}
          {hasLocks && (
            <span className="flex items-center gap-1.5">
              <Lock aria-hidden className="h-3.5 w-3.5" />
              <V2Text as="span" variant="caption">
                {k("legend.locked")}
              </V2Text>
            </span>
          )}
        </>
      ) : (
        <span className="flex flex-wrap items-center gap-1">
          <V2Text as="span" variant="caption">
            {k("legend.lookup")}
          </V2Text>
          {fillSheets.map(({ key, label }, i) => (
            <React.Fragment key={key}>
              {i > 0 && (
                <V2Text as="span" variant="caption">
                  {k("legend.or")}
                </V2Text>
              )}
              <V2Button
                variant="link"
                size="xs"
                className="h-auto p-0"
                onClick={() => onSelectSheet(key)}
              >
                {label}
              </V2Button>
            </React.Fragment>
          ))}
        </span>
      )}
    </div>
  );
};
ReconciliationLegend.displayName = "ReconciliationLegend";
