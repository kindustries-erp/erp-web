import * as React from "react";
import type { V2AccountingRegime } from "@/v2/core/company-profile";
import { V2_ACCOUNTING_REGIMES } from "@/v2/core/company-profile";
import { V2Switch } from "@/v2/shared/components/atoms/v2-switch";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { statementYearOptions } from "../../../domain/financialStatements.format";
import {
  STATEMENT_BOOKS,
  type StatementBook,
} from "../../../domain/financialStatements.types";

export interface StatementFilterValue {
  year: number;
  /** 0 = cả năm; chỉ dùng cho bảng cân đối phát sinh. */
  month: number;
  book: StatementBook;
  includePending: boolean;
  /** Trống: theo hồ sơ công ty. */
  regime?: V2AccountingRegime;
}

export interface StatementFilterBarProps {
  value: StatementFilterValue;
  onChange: (next: StatementFilterValue) => void;
  showMonth?: boolean;
  showRegime?: boolean;
  /** Ô Sổ và công tắc chờ duyệt; tắt cho báo cáo không lấy từ bút toán (B03). */
  showLedger?: boolean;
  /** Chế độ đang áp (API trả về theo hồ sơ công ty) khi người dùng chưa chọn. */
  appliedRegime?: V2AccountingRegime;
  currentYear?: number;
}

/** Bộ lọc chung của các báo cáo: năm, kỳ, sổ, chế độ kế toán, gồm bút toán chờ duyệt. */
export const StatementFilterBar: React.FC<StatementFilterBarProps> = ({
  value,
  onChange,
  showMonth = false,
  showRegime = false,
  showLedger = true,
  appliedRegime,
  currentYear = new Date().getFullYear(),
}) => {
  const { t } = useV2Translation();
  const f = (key: string, opts?: Record<string, unknown>) =>
    t(`v2.financialStatements.filter.${key}`, opts);
  const set = (patch: Partial<StatementFilterValue>) =>
    onChange({ ...value, ...patch });

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="w-24">
        <V2Combobox
          aria-label={f("year")}
          options={statementYearOptions(currentYear).map((y) => ({
            value: String(y),
            label: String(y),
          }))}
          value={String(value.year)}
          onValueChange={(next) => next && set({ year: Number(next) })}
          searchable={false}
        />
      </div>
      {showMonth && (
        <div className="w-28">
          <V2Combobox
            aria-label={f("period")}
            options={[0, ...Array.from({ length: 12 }, (_, i) => i + 1)].map(
              (m) => ({
                value: String(m),
                label: m ? f("month", { month: m }) : f("wholeYear"),
              }),
            )}
            value={String(value.month)}
            onValueChange={(next) =>
              next !== null && set({ month: Number(next) })
            }
            searchable={false}
          />
        </div>
      )}
      {showLedger && (
        <div className="w-36">
          <V2Combobox
            aria-label={f("book")}
            options={STATEMENT_BOOKS.map((b) => ({
              value: b,
              label: t(`v2.financialStatements.book.${b}`),
            }))}
            value={value.book}
            onValueChange={(next) =>
              next && set({ book: next as StatementBook })
            }
            searchable={false}
          />
        </div>
      )}
      {showRegime && (
        <div className="w-24">
          <V2Combobox
            aria-label={f("regime")}
            options={V2_ACCOUNTING_REGIMES.map((r) => ({
              value: r,
              label: t(`v2.financialStatements.regime.${r}`),
            }))}
            value={value.regime ?? appliedRegime ?? null}
            onValueChange={(next) =>
              next && set({ regime: next as V2AccountingRegime })
            }
            searchable={false}
          />
        </div>
      )}
      {showLedger && (
        <V2Switch
          checked={value.includePending}
          onCheckedChange={(checked) => set({ includePending: checked })}
          label={f("includePending")}
        />
      )}
    </div>
  );
};
StatementFilterBar.displayName = "StatementFilterBar";
