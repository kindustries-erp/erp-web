import { V2AlertBanner, V2Skeleton } from "@/v2/shared/components";
import { InvoiceDebtsPanel } from "@/v2/modules/invoice-debts";
import { GARAGE_BRANCH } from "@/v2/app/layouts/v2-app-layout/navigation/branchNavItems.config";
import { useV2BranchByCode } from "@/v2/shared/hooks/useV2BranchByCode";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

/** Khóa tab (và tiền tố URL `ledger.*`) của phần đối chiếu sổ cái. */
export const GARAGE_LEDGER_TAB = "ledger";

/** Tab "Đối chiếu sổ cái": công nợ 131/331 của chi nhánh Garage. Chưa biết chi nhánh thì không gọi API công nợ. */
export function GarageLedgerDebtsTab() {
  const { t } = useV2Translation();
  const { branch, isPending } = useV2BranchByCode(GARAGE_BRANCH);
  if (isPending) return <V2Skeleton className="h-60 w-full" />;
  if (!branch) {
    return (
      <V2AlertBanner>
        {t(
          "v2.garageCashflow.ledger.noBranch",
          "Không tìm thấy chi nhánh của Garage nên chưa xem được sổ cái.",
        )}
      </V2AlertBanner>
    );
  }
  return <InvoiceDebtsPanel branchId={branch.id} tabKey={GARAGE_LEDGER_TAB} />;
}
