import * as React from "react";
import { ChevronDown, Download, FileCheck2, Plus, Upload } from "lucide-react";
import {
  V2Button,
  V2Dropdown,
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

/** Dropdown thao tác đầu trang: tạo giao dịch, import sao kê, đối chiếu, xuất Excel (theo quyền). */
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
                key: "manual",
                label: t("v2.cashflowManagement.manual.create"),
                icon: <Plus className="h-4 w-4" />,
                onClick: onManual,
              },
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
    <V2Dropdown
      align="end"
      groups={groups}
      trigger={
        <V2Button size="sm" variant={canCreate ? "default" : "outline"}>
          {t("v2.cashflowManagement.rowActions.actionsGroup")}
          <ChevronDown aria-hidden className="h-4 w-4" />
        </V2Button>
      }
    />
  );
};
CashflowManagementActions.displayName = "CashflowManagementActions";
