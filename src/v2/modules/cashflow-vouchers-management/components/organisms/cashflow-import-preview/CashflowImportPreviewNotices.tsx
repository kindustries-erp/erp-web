import * as React from "react";
import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { CashflowImportPreview } from "../../../api/dtos/cashflowImport.dto";
import { CashflowStatementGaps } from "../../molecules/cashflow-statement-gaps";
import { balanceVerdict } from "./cashflowImportPreview.helper";

const K = "v2.cashflowManagement.import.preview";

/** Cảnh báo của lần kiểm tra: dòng lỗi (chặn import), dòng không đọc được, số dư đứt quãng hoặc lệch. */
export const CashflowImportPreviewNotices: React.FC<{
  preview: CashflowImportPreview;
  included: ReadonlySet<string>;
}> = ({ preview, included }) => {
  const { t } = useV2Translation();
  const { issues, files, balanceCheck, summary, gapsAfter } = preview;
  const warnings = issues.length - summary.errorCount;
  const verdict = balanceVerdict(preview, included);
  const [firstBreak] = balanceCheck.breaks;

  return (
    <div className="flex flex-col gap-2">
      {summary.errorCount > 0 && (
        <V2AlertBanner>
          {t(`${K}.errors`, { count: summary.errorCount })}
        </V2AlertBanner>
      )}
      {warnings > 0 && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {t(`${K}.warnings`, { count: warnings })}
        </V2AlertBanner>
      )}
      {issues.length > 0 && (
        <ul
          data-testid="import-issues"
          className="max-h-48 list-disc overflow-y-auto rounded-lg border border-border py-2 pl-8 pr-3 text-sm"
        >
          {issues.map((i) => (
            <li key={`${i.fileIndex}-${i.row}-${i.column ?? ""}-${i.message}`}>
              {files.length > 1 && `${files[i.fileIndex]?.fileName}, `}
              {t(`${K}.issueRow`, { row: i.row })}
              {i.column && ` (${i.column})`}: {i.message}
            </li>
          ))}
        </ul>
      )}
      {firstBreak && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {t(`${K}.balanceBreak`, {
            count: balanceCheck.breaks.length,
            file: files[firstBreak.fileIndex]?.fileName ?? "",
            row: firstBreak.row,
            actual: formatAmount(firstBreak.actual),
            expected: formatAmount(firstBreak.expected),
          })}
        </V2AlertBanner>
      )}
      <CashflowStatementGaps
        title={t(included.size ? `${K}.gapsAfterChosen` : `${K}.gapsAfter`)}
        gaps={gapsAfter.gaps}
      />
      {/* Đã chỉ ra khoảng thiếu thì không báo thêm cùng một phần lệch ở số dư cuối, trừ khi người dùng chọn ghi dòng
          nghi trùng: khoảng thiếu chưa tính các dòng đó, còn số dư cuối thì có. */}
      {verdict &&
        (!gapsAfter.gaps.length || included.size > 0) &&
        (verdict.diff !== 0 ? (
          <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
            {t(`${K}.balanceDiff`, {
              file: formatAmount(verdict.fileClosing),
              computed: formatAmount(verdict.computed),
              diff: formatAmount(verdict.diff),
            })}
          </V2AlertBanner>
        ) : (
          <V2Text variant="body-sm" className="text-success">
            {t(`${K}.balanceOk`, { amount: formatAmount(verdict.fileClosing) })}
          </V2Text>
        ))}
      {!verdict && balanceCheck.fileClosing !== null && (
        <V2Text variant="body-sm" className="text-muted-foreground">
          {t(`${K}.balanceNoOpening`)}
        </V2Text>
      )}
    </div>
  );
};
CashflowImportPreviewNotices.displayName = "CashflowImportPreviewNotices";
