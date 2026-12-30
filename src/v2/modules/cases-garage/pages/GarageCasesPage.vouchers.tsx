import type * as React from "react";
import { GarageCaseQuestionChat } from "@/v2/core/cases-garage";
import { DebtDiagnosisCasePanel } from "@/v2/core/debts";
import { GarageCashflowDrawer } from "@/v2/modules/cashflow-vouchers-garage";
import {
  debtDiagnosisApi,
  voucherDrawerStateFromBankLine,
} from "@/v2/modules/debts-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { caseQuestionApi } from "../api/caseQuestionApi";
import type { GarageCasesBulkVoucher } from "./useGarageCasesBulkVoucher";

export interface GarageCasesVoucherLayerProps {
  bulkVoucher: GarageCasesBulkVoucher;
  onOpenCase: (caseId: string) => void;
}

/** Drawer phiếu thu chi và chat hỏi về phiếu dịch vụ; chat lập phiếu thu từ dòng sao kê bằng chính drawer này. */
export const GarageCasesVoucherLayer: React.FC<
  GarageCasesVoucherLayerProps
> = ({ bulkVoucher, onOpenCase }) => {
  const canReadDebts = useV2HasPermission({
    collection: V2ErpResource.GARAGE_DEBTS,
    action: V2ErpAction.READ,
  });
  return (
    <>
      <GarageCashflowDrawer
        state={bulkVoucher.voucherState}
        onClose={bulkVoucher.closeVoucher}
        onModeChange={bulkVoucher.setVoucherState}
        canUpdate={bulkVoucher.canUpdate}
      />
      <GarageCaseQuestionChat
        api={caseQuestionApi}
        onOpenCase={onOpenCase}
        renderDebt={
          canReadDebts
            ? (item, chat) => (
                <DebtDiagnosisCasePanel
                  api={debtDiagnosisApi}
                  caseId={item.caseId}
                  caseCode={item.caseCode}
                  onCreateReceipt={
                    bulkVoucher.canCreate
                      ? (source, onCreated) => {
                          chat.hide();
                          bulkVoucher.setVoucherState(
                            voucherDrawerStateFromBankLine(source, () => {
                              onCreated();
                              chat.refresh();
                            }),
                          );
                        }
                      : undefined
                  }
                />
              )
            : undefined
        }
      />
    </>
  );
};
GarageCasesVoucherLayer.displayName = "GarageCasesVoucherLayer";
