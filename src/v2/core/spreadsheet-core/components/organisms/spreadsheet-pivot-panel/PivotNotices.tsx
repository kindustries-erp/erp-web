import * as React from "react";
import { PivotIssueCode, type PivotResult } from "../../../model";
import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

/** Lý do pivot không vẽ được, và số ô trong cột giá trị không cộng được. */
export const PivotNotices: React.FC<{ result: PivotResult }> = ({ result }) => {
  const { t } = useV2Translation();
  const { issue, skipped } = result;
  const lines = [
    issue &&
      t(`v2.spreadsheet.pivot.issue.${issue.code}`, {
        rows: (issue.rows ?? 0).toLocaleString("vi-VN"),
        cols: issue.cols ?? 0,
      }),
    skipped.errors > 0 &&
      t("v2.spreadsheet.pivot.skippedErrors", { count: skipped.errors }),
    skipped.texts > 0 &&
      t("v2.spreadsheet.pivot.skippedTexts", { count: skipped.texts }),
  ].filter(Boolean);
  if (!lines.length) return null;
  const isGuide = issue?.code === PivotIssueCode.NO_FIELDS;
  return (
    <V2AlertBanner
      data-pivot-notice={issue?.code ?? "skipped"}
      tone={
        issue && !isGuide
          ? V2AlertBannerTone.DESTRUCTIVE
          : V2AlertBannerTone.WARNING
      }
      className="px-2.5 py-2"
    >
      <div className="space-y-1">
        {lines.map((line) => (
          <V2Text key={String(line)} color="inherit" className="text-xs">
            {line}
          </V2Text>
        ))}
      </div>
    </V2AlertBanner>
  );
};
PivotNotices.displayName = "PivotNotices";
