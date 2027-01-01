import * as React from "react";
import type { SpreadsheetPivotRangeOps } from "../../../hooks/useSpreadsheetPivotRange";
import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2Button,
  V2Input,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { PivotRangeIssueText } from "./PivotRangeIssueText";

export interface PivotRangeSectionProps {
  range: Pick<
    SpreadsheetPivotRangeOps,
    "text" | "issue" | "dropped" | "submit" | "startPick"
  >;
  rowCount: number;
}

/** Ô "Vùng dữ liệu": thấy pivot lấy số từ đâu, gõ lại rồi Enter, hoặc quét lại trên sheet nguồn. */
export const PivotRangeSection: React.FC<PivotRangeSectionProps> = ({
  range,
  rowCount,
}) => {
  const { t } = useV2Translation();
  const issueId = React.useId();
  const [draft, setDraft] = React.useState(range.text);
  // Vùng đổi từ nơi khác (hoàn tác, thêm dòng ở nguồn): hiện vùng mới.
  React.useEffect(() => setDraft(range.text), [range.text]);
  const label = t("v2.spreadsheet.pivot.range.label");

  return (
    <section data-pivot-range="true" className="space-y-1.5">
      <V2Text as="h4" weight="semibold" className="text-xs">
        {label}
      </V2Text>
      <V2Input
        aria-label={label}
        aria-describedby={range.issue ? issueId : undefined}
        size="sm"
        value={draft}
        error={Boolean(range.issue)}
        spellCheck={false}
        autoComplete="off"
        inputClassName="font-mono"
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => draft !== range.text && range.submit(draft)}
        onKeyDown={(e) => {
          if (e.key === "Enter") range.submit(draft);
          if (e.key === "Escape") {
            setDraft(range.text);
            range.submit(range.text);
          }
        }}
      />
      <PivotRangeIssueText id={issueId} issue={range.issue} />
      {range.dropped.length > 0 && (
        <V2AlertBanner
          data-pivot-range-dropped="true"
          tone={V2AlertBannerTone.WARNING}
          className="px-2.5 py-2"
        >
          <V2Text color="inherit" className="text-xs">
            {t("v2.spreadsheet.pivot.range.dropped", {
              names: range.dropped.join(", "),
            })}
          </V2Text>
        </V2AlertBanner>
      )}
      <div className="flex items-center justify-between gap-2">
        <V2Text as="span" color="muted" className="text-xs">
          {t("v2.spreadsheet.pivot.range.rows", {
            count: rowCount.toLocaleString("vi-VN"),
          })}
        </V2Text>
        <V2Button variant="outline" size="xs" onClick={range.startPick}>
          {t("v2.spreadsheet.pivot.range.pick")}
        </V2Button>
      </div>
    </section>
  );
};
PivotRangeSection.displayName = "PivotRangeSection";
