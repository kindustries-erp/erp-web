import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  DrawerSection,
  V2AlertBanner,
  V2AlertBannerTone,
  V2Button,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseStockIssueRef } from "@/v2/core/cases-garage";
import {
  StockIssueDrawer,
  StockVoucherStatusBadge,
} from "@/v2/core/inventory-movements";
import { garageStockIssueConfig } from "@/v2/modules/inventory-movements-garage";
import { invalidateCaseData } from "../../api/queries/invalidateCaseData";
import "../../garageCasesPage.locale";

export interface GarageCaseStockIssuePanelProps {
  issue: GarageCaseStockIssueRef;
}

const PENDING_FALLBACK: Record<string, string> = {
  INSUFFICIENT_STOCK: "Chưa ghi sổ được vì thiếu tồn kho",
  ITEM_NOT_IN_CATALOG: "Chưa ghi sổ được vì mã hàng chưa có trong danh mục",
  STOCK_IN_OTHER_WAREHOUSE:
    "Kho lấy hàng không đủ nhưng kho khác còn. Đổi kho xuất hoặc điều chuyển hàng về",
};

/** Phiếu xuất kho sinh từ phiếu dịch vụ: số phiếu, trạng thái, lý do chờ; bấm số phiếu để mở drawer phiếu xuất */
export function GarageCaseStockIssuePanel({
  issue,
}: GarageCaseStockIssuePanelProps) {
  const { t } = useV2Translation();
  const client = useQueryClient();
  const [open, setOpen] = React.useState(false);
  const pending = issue.status === "DRAFT" ? issue.pendingReason : null;

  return (
    <DrawerSection
      title={t("v2.garageCasesPage.stockIssue.title", "Phiếu xuất kho")}
    >
      <div className="flex items-center gap-2">
        <V2Button
          variant="link"
          size="sm"
          className="h-auto p-0 font-mono"
          aria-label={`${t("v2.garageCasesPage.stockIssue.open", "Mở phiếu xuất kho")} ${issue.voucherNo}`}
          onClick={() => setOpen(true)}
        >
          {issue.voucherNo}
        </V2Button>
        <StockVoucherStatusBadge status={issue.status} />
      </div>
      {pending && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING} className="mt-2">
          {t(
            `v2.inventoryMovements.issue.pending.${pending}`,
            PENDING_FALLBACK[pending] ?? pending,
          )}
          {issue.pendingItemCodes.length
            ? `: ${issue.pendingItemCodes.join(", ")}`
            : ""}
        </V2AlertBanner>
      )}
      {open && (
        <StockIssueDrawer
          config={garageStockIssueConfig}
          id={issue.id}
          onClose={() => setOpen(false)}
          onChanged={() => void invalidateCaseData(client)}
        />
      )}
    </DrawerSection>
  );
}
