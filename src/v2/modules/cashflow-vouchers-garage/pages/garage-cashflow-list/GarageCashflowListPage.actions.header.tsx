import * as React from "react";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CalendarClock,
  CalendarPlus,
  FileSpreadsheet,
} from "lucide-react";
import { V2Dropdown, V2SplitButton } from "@/v2/shared/components";
import type { V2DropdownGroup } from "@/v2/shared/components";
import { GarageCashflowTab } from "./garageCashflowList.config";

type Translate = (key: string) => string;

export interface GarageCashflowHeaderActionsProps {
  t: Translate;
  activeTab: GarageCashflowTab;
  canCreate: boolean;
  /** `expected`: phiếu dự thu/dự chi (status EXPECTED, chưa phát sinh tiền). */
  openCreate: (voucherType: "RECEIPT" | "PAYMENT", expected?: boolean) => void;
  openExport: () => void;
}

const icon = "h-4 w-4";

/**
 * Nút chia đôi của trang thu chi: nút chính "Tạo phiếu thu"; menu có nhóm "Tạo phiếu" (thu, chi, dự thu,
 * dự chi) và nhóm "Tra cứu" (Xuất Excel, ẩn ở tab Tổng quan). Không có quyền tạo thì chỉ còn nút menu "Thao tác"; không còn mục nào thì ẩn.
 */
export const GarageCashflowHeaderActions: React.FC<
  GarageCashflowHeaderActionsProps
> = ({ t, activeTab, canCreate, openCreate, openExport }) => {
  const k = (key: string) => t(`v2.garageCashflow.actions.${key}`);
  const canExport = activeTab !== GarageCashflowTab.OVERVIEW;
  const groups: V2DropdownGroup[] = [
    {
      groupLabel: k("create"),
      hidden: !canCreate,
      items: [
        {
          key: "create-receipt",
          label: k("createReceipt"),
          icon: <ArrowDownCircle className={icon} />,
          onClick: () => openCreate("RECEIPT"),
        },
        {
          key: "create-payment",
          label: k("createPayment"),
          icon: <ArrowUpCircle className={icon} />,
          onClick: () => openCreate("PAYMENT"),
        },
        {
          key: "create-expected-receipt",
          label: k("createExpectedReceipt"),
          icon: <CalendarPlus className={icon} />,
          onClick: () => openCreate("RECEIPT", true),
        },
        {
          key: "create-expected-payment",
          label: k("createExpectedPayment"),
          icon: <CalendarClock className={icon} />,
          onClick: () => openCreate("PAYMENT", true),
        },
      ],
    },
    {
      groupLabel: k("groupLookup"),
      hidden: !canExport,
      items: [
        {
          key: "export",
          label: k("export"),
          icon: <FileSpreadsheet className={icon} />,
          onClick: openExport,
        },
      ],
    },
  ];
  if (!canCreate && !canExport) return null;
  return (
    <V2SplitButton
      testId={canCreate ? "garage-cashflow-create" : "garage-cashflow-actions"}
      label={canCreate ? k("createReceipt") : k("more")}
      icon={canCreate ? <ArrowDownCircle className={icon} /> : undefined}
      onClick={canCreate ? () => openCreate("RECEIPT") : undefined}
      className="min-h-[44px] sm:min-h-0"
      renderMenu={(trigger) => (
        <V2Dropdown groups={groups} trigger={trigger} align="end" />
      )}
    />
  );
};
