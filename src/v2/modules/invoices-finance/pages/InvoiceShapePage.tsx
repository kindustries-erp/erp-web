import * as React from "react";
import { Receipt } from "lucide-react";
import { V2ModulePage, V2PermissionGate } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { InvoiceRow } from "@/v2/core/invoices";
import { InvoiceShapeOverlays } from "../components/organisms/invoice-shape-overlays";
import { useInvoiceShapePage } from "./InvoiceShapePage.hook";
import { buildInvoiceTabs } from "./InvoiceShapePage.tabs";

const InvoiceShapeContent: React.FC<{ syncUrl?: boolean }> = ({
  syncUrl = true,
}) => {
  const { t } = useV2Translation();
  const state = useInvoiceShapePage();

  return (
    <V2ModulePage<InvoiceRow>
      title={t("v2.invoices.page.title", "Hóa đơn điện tử")}
      description={t(
        "v2.invoices.page.description",
        "Quản lý hóa đơn mua vào, bán ra và tổng quan thuế",
      )}
      icon={<Receipt className="h-4 w-4" />}
      tabs={buildInvoiceTabs(state)}
      syncUrl={syncUrl}
      overlays={<InvoiceShapeOverlays state={state} />}
    />
  );
};

/**
 * Trang hóa đơn điện tử trên V2: tổng quan, danh sách mua vào/bán ra,
 * menu ngữ cảnh 3 nhóm, chi nhánh từ `/api/v2/branches` và drawer chi tiết/chỉnh sửa.
 */
export const InvoicesFinancePage: React.FC<{ syncUrl?: boolean }> = (props) => (
  <V2PermissionGate
    permission={{
      collection: V2ErpResource.INVOICES,
      action: V2ErpAction.READ,
    }}
  >
    <InvoiceShapeContent {...props} />
  </V2PermissionGate>
);

export const InvoiceShapePage = InvoicesFinancePage;
