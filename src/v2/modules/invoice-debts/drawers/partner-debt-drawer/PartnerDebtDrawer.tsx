import * as React from "react";
import { InvoicePartnerDebtAnalysis } from "@/v2/core/invoices";
import {
  DrawerSection,
  V2AlertBanner,
  V2Skeleton,
} from "@/v2/shared/components";
import {
  V2DrawerSize,
  V2StandardDrawer,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { usePartnerDebtAnalysisQuery } from "../../api/queries/useInvoiceDebtsQuery";
import {
  debtDirection,
  isDebtGroupRow,
  UNASSIGNED_DEBT_KEY,
  type InvoiceDebtDrawerTarget,
} from "../../domain/entities/invoiceDebt";
import "../../invoiceDebts.locale";
import { PartnerDebtInvoices } from "./PartnerDebtInvoices";
import { PartnerDebtLedgerLines } from "./PartnerDebtLedgerLines";
import { PartnerDebtMembers } from "./PartnerDebtMembers";

const K = "v2.invoiceDebts.drawer";

export interface PartnerDebtDrawerProps {
  /** Đối tác đang xem; `null` = đóng */
  target: InvoiceDebtDrawerTarget | null;
  onClose: () => void;
}

/** Chi tiết công nợ một đối tác: sổ chi tiết 131/331, tuổi nợ, biến động theo tháng và hóa đơn. Chỉ xem. */
export const PartnerDebtDrawer: React.FC<PartnerDebtDrawerProps> = ({
  target,
  onClose,
}) => {
  const { t } = useV2Translation();
  const scope = React.useMemo(
    () =>
      // Dòng nhóm gộp nhiều MST: phân tích theo hóa đơn xem ở từng đối tác thành viên.
      target?.row.taxCode && !isDebtGroupRow(target.row)
        ? { taxCode: target.row.taxCode, partnerType: target.partnerType }
        : null,
    [target],
  );
  const analysis = usePartnerDebtAnalysisQuery(scope);

  return (
    <V2StandardDrawer
      id={`invoice-debts-partner-${target?.row.id ?? "none"}`}
      open={Boolean(target)}
      onClose={onClose}
      title={
        target?.row.id === UNASSIGNED_DEBT_KEY
          ? t("v2.invoiceDebts.columns.unassigned", "Chưa gắn đối tượng")
          : (target?.row.partnerName ?? t(`${K}.title`, "Công nợ đối tác"))
      }
      subtitle={
        scope ? `${t(`${K}.taxCode`, "MST")}: ${scope.taxCode}` : undefined
      }
      size={V2DrawerSize.XL}
    >
      {target && (
        <div className="flex flex-col gap-4" data-testid="partner-debt-drawer">
          {target.row.members?.length ? (
            <PartnerDebtMembers members={target.row.members} />
          ) : null}
          <PartnerDebtLedgerLines
            scope={{
              partnerKey: target.row.id,
              partnerType: target.partnerType,
              invoiceFlag: target.invoiceFlag,
            }}
          />
          {scope && (
            <>
              {analysis.data ? (
                <InvoicePartnerDebtAnalysis
                  data={analysis.data}
                  direction={debtDirection(scope.partnerType)}
                />
              ) : (
                <DrawerSection title={t(`${K}.analysis`, "Phân tích công nợ")}>
                  {analysis.error ? (
                    <V2AlertBanner>
                      {extractV2ApiError(
                        analysis.error,
                        t(
                          `${K}.analysisFailed`,
                          "Không tải được phân tích công nợ",
                        ),
                      )}
                    </V2AlertBanner>
                  ) : (
                    <V2Skeleton className="h-60 w-full" />
                  )}
                </DrawerSection>
              )}
              <PartnerDebtInvoices scope={scope} />
            </>
          )}
        </div>
      )}
    </V2StandardDrawer>
  );
};
PartnerDebtDrawer.displayName = "PartnerDebtDrawer";
