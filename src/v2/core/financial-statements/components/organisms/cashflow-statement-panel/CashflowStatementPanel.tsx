import { CashflowB03Report } from "@/v2/core/cashflow-vouchers";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpResource } from "@/v2/shared/types";
import { useCashflowB03Query } from "../../../api/queries/useFinancialStatementsQuery";
import { StatementToolbar } from "../statement-toolbar";
import type { StatementPanelProps } from "../trial-balance-panel";

/**
 * Tab B03 (lưu chuyển tiền tệ, trực tiếp). Số liệu từ sao kê và sổ quỹ, không phải bút toán,
 * nên không có ô Sổ và công tắc chờ duyệt. API chỉ cộng nguồn tiền người xem được đọc; thiếu một
 * nguồn thì báo rõ để không hiểu nhầm là số của cả công ty.
 */
export function CashflowStatementPanel({
  filter,
  onFilterChange,
}: StatementPanelProps) {
  const { t } = useV2Translation();
  const can = useV2PermissionChecker();
  const canBank = can({ collection: V2ErpResource.BANK_STATEMENTS });
  const canCash = can({ collection: V2ErpResource.CASH_STATEMENTS });
  const query = useCashflowB03Query(filter.year, filter.regime);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <StatementToolbar
        value={filter}
        onChange={onFilterChange}
        showRegime
        showLedger={false}
        appliedRegime={query.data?.regime}
        formCode={query.data?.form}
        notes={[t("v2.cashflowVouchers.b03.note")]}
      />
      {canBank !== canCash && (
        <V2Text as="p" variant="body-sm" color="muted" role="note">
          {t(`v2.financialStatements.b03Partial.${canBank ? "bank" : "cash"}`)}
        </V2Text>
      )}
      <CashflowB03Report
        report={query.data}
        isLoading={query.isLoading}
        isError={query.isError}
      />
    </div>
  );
}
