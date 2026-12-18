import * as React from "react";
import { Download, FileCheck2, Plus, Upload } from "lucide-react";
import {
  V2Dropdown,
  V2SplitButton,
  type V2DropdownGroup,
} from "@/v2/shared/components";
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

/** Nút chính Tạo giao dịch, kèm menu import sao kê, đối chiếu, xuất Excel. Không có quyền tạo thì chỉ còn menu. */
export const CashflowManagementActions: React.FC<
  CashflowManagementActionsProps
> = ({ canCreate, onManual, onImport, onExport, onReconcile }) => {
  const { t } = useV2Translation();

  const groups: V2DropdownGroup[] = [
    ...(canCreate
      ? [
          {
            groupLabel: t("v2.cashflowManagement.rowActions.actionsGroup"),
            items: [
              {
                key: "import",
                label: t("v2.cashflowManagement.import.create"),
                icon: <Upload className="h-4 w-4" />,
                onClick: onImport,
              },
            ],
          },
        ]
      : []),
    {
      groupLabel: t("v2.cashflowManagement.rowActions.toolsGroup"),
      items: [
        ...(onReconcile
          ? [
              {
                key: "reconcile",
                label: t("v2.cashflowManagement.reconciliation.action"),
                icon: <FileCheck2 className="h-4 w-4" />,
                onClick: onReconcile,
              },
            ]
          : []),
        {
          key: "export",
          label: t("v2.cashflowManagement.export.action"),
          icon: <Download className="h-4 w-4" />,
          onClick: onExport,
        },
      ],
    },
  ];

  return (
    <V2SplitButton
      testId="cashflow-actions"
      label={t(
        canCreate
          ? "v2.cashflowManagement.manual.create"
          : "v2.cashflowManagement.rowActions.actionsGroup",
      )}
      icon={canCreate ? <Plus className="h-4 w-4" /> : undefined}
      onClick={canCreate ? onManual : undefined}
      renderMenu={(trigger) => (
        <V2Dropdown align="end" groups={groups} trigger={trigger} />
      )}
    />
  );
};
CashflowManagementActions.displayName = "CashflowManagementActions";
