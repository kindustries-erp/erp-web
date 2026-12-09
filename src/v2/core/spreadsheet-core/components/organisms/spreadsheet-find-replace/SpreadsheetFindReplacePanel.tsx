import * as React from "react";
import {
  CaseSensitive,
  ChevronDown,
  ChevronUp,
  FunctionSquare,
  X,
} from "lucide-react";
import { SpreadsheetFindScope } from "../../../model";
import { V2Button, V2Input, V2Panel, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { SpreadsheetFindReplace } from "../../../hooks/useSpreadsheetFindReplace";
import { SpreadsheetToolbarButton as ToolBtn } from "../../molecules/spreadsheet-toolbar";

export interface SpreadsheetFindReplacePanelProps {
  find: SpreadsheetFindReplace;
}

const ICON = "h-3.5 w-3.5";

/** Khung tìm/thay thế nổi góc trên phải vùng bảng tính (Ctrl+F, Ctrl+H). */
export const SpreadsheetFindReplacePanel: React.FC<
  SpreadsheetFindReplacePanelProps
> = ({ find }) => {
  const { t } = useV2Translation();
  if (!find.open) return null;
  const total = find.matches.length;
  const onFindKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (e.shiftKey) find.prev();
      else find.next();
    }
    if (e.key === "Escape") find.close();
  };

  return (
    <V2Panel
      title={t("v2.spreadsheet.find.title", "Tìm và thay thế")}
      className="absolute right-3 top-3 z-30 w-80 p-3 shadow-xl"
      extra={
        <ToolBtn
          label={t("v2.spreadsheet.find.close", "Đóng")}
          icon={<X className={ICON} />}
          onClick={find.close}
        />
      }
    >
      <div data-spreadsheet-find="true" className="flex flex-col gap-2">
        <div className="flex items-center gap-1">
          <V2Input
            autoFocus
            size="sm"
            containerClassName="flex-1"
            aria-label={t("v2.spreadsheet.find.findPlaceholder", "Tìm...")}
            placeholder={t("v2.spreadsheet.find.findPlaceholder", "Tìm...")}
            value={find.query}
            onChange={(e) => find.setQuery(e.target.value)}
            onKeyDown={onFindKeyDown}
          />
          <ToolBtn
            label={t("v2.spreadsheet.find.prev", "Kết quả trước")}
            icon={<ChevronUp className={ICON} />}
            disabled={!total}
            onClick={find.prev}
          />
          <ToolBtn
            label={t("v2.spreadsheet.find.next", "Kết quả sau")}
            icon={<ChevronDown className={ICON} />}
            disabled={!total}
            onClick={find.next}
          />
        </div>
        <div className="flex items-center gap-1">
          <ToolBtn
            label={t("v2.spreadsheet.find.matchCase", "Khớp chữ hoa/thường")}
            icon={<CaseSensitive className={ICON} />}
            active={find.matchCase}
            onClick={find.toggleMatchCase}
          />
          <ToolBtn
            label={t("v2.spreadsheet.find.inFormulas", "Tìm trong công thức")}
            icon={<FunctionSquare className={ICON} />}
            active={find.scope === SpreadsheetFindScope.FORMULAS}
            onClick={find.toggleScope}
          />
          <V2Text
            variant="caption"
            color="muted"
            className="ml-auto"
            aria-live="polite"
          >
            {find.query
              ? total
                ? t("v2.spreadsheet.find.count", {
                    current: find.index + 1,
                    total,
                  })
                : t("v2.spreadsheet.find.noResult", "Không có kết quả")
              : ""}
          </V2Text>
        </div>
        {find.showReplace && (
          <div className="flex flex-col gap-2">
            <V2Input
              size="sm"
              aria-label={t(
                "v2.spreadsheet.find.replacePlaceholder",
                "Thay bằng...",
              )}
              placeholder={t(
                "v2.spreadsheet.find.replacePlaceholder",
                "Thay bằng...",
              )}
              value={find.replacement}
              onChange={(e) => find.setReplacement(e.target.value)}
            />
            <div className="flex justify-end gap-1">
              <V2Button
                variant="outline"
                size="sm"
                disabled={!total}
                onClick={find.replaceCurrent}
              >
                {t("v2.spreadsheet.find.replace", "Thay thế")}
              </V2Button>
              <V2Button size="sm" disabled={!total} onClick={find.replaceAll}>
                {t("v2.spreadsheet.find.replaceAll", "Thay tất cả")}
              </V2Button>
            </div>
          </div>
        )}
      </div>
    </V2Panel>
  );
};
