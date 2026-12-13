import * as React from "react";
import { Download, FileCheck2, Plus, Upload } from "lucide-react";
import { V2Button } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface CashflowManagementActionsProps {
  /** Có quyền tạo ở nguồn đang xem thì mới hiện Tạo giao dịch và Import. */
  canCreate: boolean;
  onManual: () => void;
  onImport: () => void;
  onExport: () => void;
  /** Có quyền xem hóa đơn mới truyền: đối chiếu cấn trừ bằng file. */
  onReconcile?: () => void;
}

/** Cụm nút đầu trang: tạo giao dịch, import sao kê, xuất Excel (theo quyền nguồn đang xem). */
export const CashflowManagementActions: React.FC<
  CashflowManagementActionsProps
> = ({ canCreate, onManual, onImport, onExport, onReconcile }) => {
  const { t } = useV2Translation();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <V2Button variant="outline" size="sm" onClick={onExport}>
        <Download aria-hidden className="h-4 w-4" />
        {t("v2.cashflowManagement.export.action")}
      </V2Button>
      {onReconcile && (
        <V2Button variant="outline" size="sm" onClick={onReconcile}>
          <FileCheck2 aria-hidden className="h-4 w-4" />
          {t("v2.cashflowManagement.reconciliation.action")}
        </V2Button>
      )}
      {canCreate && (
        <>
          <V2Button variant="outline" size="sm" onClick={onImport}>
            <Upload aria-hidden className="h-4 w-4" />
            {t("v2.cashflowManagement.import.create")}
          </V2Button>
          <V2Button size="sm" onClick={onManual}>
            <Plus aria-hidden className="h-4 w-4" />
            {t("v2.cashflowManagement.manual.create")}
          </V2Button>
        </>
      )}
    </div>
  );
};
CashflowManagementActions.displayName = "CashflowManagementActions";
