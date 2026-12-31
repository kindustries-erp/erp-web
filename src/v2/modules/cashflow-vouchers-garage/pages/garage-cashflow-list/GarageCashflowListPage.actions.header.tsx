import * as React from "react";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CalendarClock,
  CalendarPlus,
  FileSpreadsheet,
  RefreshCw,
} from "lucide-react";
import { V2Button, V2Dropdown, V2SplitButton } from "@/v2/shared/components";
import type { V2DropdownGroup, V2DropdownItem } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { GarageCashflowTab } from "./garageCashflowList.config";

type Translate = (key: string) => string;

export interface GarageCashflowHeaderActionsProps {
  t: Translate;
  activeTab: GarageCashflowTab;
  canCreate: boolean;
  /** `expected`: phiếu dự thu/dự chi (status EXPECTED, chưa phát sinh tiền). */
  openCreate: (voucherType: "RECEIPT" | "PAYMENT", expected?: boolean) => void;
  openExport: () => void;
  /** Mục tầng ghép gắn thêm vào nhóm Tra cứu (ví dụ Đối soát thu chi & hóa đơn), hiện ở mọi tab thu chi. */
  lookupItems?: V2DropdownItem[];
  onReload?: () => void;
  isReloading?: boolean;
}

const icon = "h-4 w-4";

/**
 * Nút chia đôi của trang thu chi: nút chính "Tạo phiếu thu"; menu có nhóm "Tạo phiếu" (thu, chi, dự thu,
 * dự chi) và nhóm "Tra cứu" (Xuất Excel ẩn ở tab Tổng quan, cộng mục do tầng ghép gắn thêm). Không có quyền tạo thì chỉ còn nút menu "Thao tác"; không còn mục nào thì ẩn.
 */
export const GarageCashflowHeaderActions: React.FC<
  GarageCashflowHeaderActionsProps
> = ({
  t,
  activeTab,
  canCreate,
  openCreate,
  openExport,
  lookupItems = [],
  onReload,
  isReloading = false,
}) => {
  const k = (key: string) => t(`v2.garageCashflow.actions.${key}`);
  const canExport = activeTab !== GarageCashflowTab.OVERVIEW;
  const lookup: V2DropdownItem[] = [
    ...(canExport
      ? [
          {
            key: "export",
            label: k("export"),
            icon: <FileSpreadsheet className={icon} />,
            onClick: openExport,
          },
        ]
      : []),
    ...lookupItems,
  ];
  const hasMenu = canCreate || lookup.length > 0;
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
      hidden: lookup.length === 0,
      items: lookup,
    },
  ];
  if (!onReload && !hasMenu) return null;
  return (
    <div className="flex items-center gap-2">
      {onReload ? (
        <V2Button
          variant="outline"
          size="sm"
          onClick={onReload}
          disabled={isReloading}
          leftIcon={
            <RefreshCw
              className={cn("h-3.5 w-3.5", isReloading && "animate-spin")}
            />
          }
          className="min-h-[44px] sm:min-h-0"
          data-testid="cashflow-garage-overview-reload"
        >
          {t("v2.table.refresh")}
        </V2Button>
      ) : null}
      {hasMenu ? (
        <V2SplitButton
          testId={
            canCreate ? "garage-cashflow-create" : "garage-cashflow-actions"
          }
          label={canCreate ? k("createReceipt") : k("more")}
          icon={canCreate ? <ArrowDownCircle className={icon} /> : undefined}
          onClick={canCreate ? () => openCreate("RECEIPT") : undefined}
          className="min-h-[44px] sm:min-h-0"
          renderMenu={(trigger) => (
            <V2Dropdown groups={groups} trigger={trigger} align="end" />
          )}
        />
      ) : null}
    </div>
  );
};
