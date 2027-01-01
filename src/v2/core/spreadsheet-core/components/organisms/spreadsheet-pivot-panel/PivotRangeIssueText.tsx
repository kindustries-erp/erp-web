import * as React from "react";
import type { PivotRangeIssue } from "../../../hooks/useSpreadsheetPivotRange";
import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

/** Lý do vùng vừa gõ hoặc vừa quét không dùng được. */
export const PivotRangeIssueText: React.FC<{
  issue: PivotRangeIssue | null;
  id?: string;
}> = ({ issue, id }) => {
  const { t } = useV2Translation();
  if (!issue) return null;
  return (
    <V2Text
      id={id}
      role="alert"
      data-pivot-range-issue={issue.code}
      className="text-xs text-destructive"
    >
      {t(`v2.spreadsheet.pivot.range.issue.${issue.code}`, {
        name: issue.sheetName ?? "",
      })}
    </V2Text>
  );
};
PivotRangeIssueText.displayName = "PivotRangeIssueText";
