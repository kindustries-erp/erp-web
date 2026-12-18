import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
import type { InvoiceBranchRef, InvoiceRow } from "../domain/invoice.types";
import { InvoiceAttachmentsTab } from "./InvoiceAttachmentsTab";
import { InvoiceDetailInfoView } from "./InvoiceDetailInfoView";
import { InvoiceEditForm } from "./InvoiceEditForm";
import { InvoicePartnerInfoView } from "./InvoicePartnerInfoView";
import type { InvoiceDrawerState } from "./InvoiceShapeDetailDrawer.hook";

interface InvoiceDrawerTabsInput {
  invoice: InvoiceRow;
  state: InvoiceDrawerState;
  branchOptions: V2FilterOption[];
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>;
  netoffContent?: React.ReactNode;
  originalPdfSection?: React.ReactNode;
}

/** Các tab của drawer hóa đơn; tab cấn trừ chỉ có khi module cấp nội dung. */
export function useInvoiceDrawerTabs({
  invoice,
  state,
  branchOptions,
  branchMap,
  netoffContent,
  originalPdfSection,
}: InvoiceDrawerTabsInput) {
  const { t } = useV2Translation();

  return [
    {
      key: "info",
      label: t("v2.invoices.detail.tabInfo", "Thông tin"),
      content:
        state.drawerMode === "edit" ? (
          <InvoiceEditForm
            categoryId={state.categoryId}
            onCategoryIdChange={state.setCategoryId}
            direction={invoice.direction}
            branchIds={state.branchIds}
            onBranchIdsChange={state.setBranchIds}
            notes={state.notes}
            onNotesChange={state.setNotes}
            branchOptions={branchOptions}
            isPosted={state.isPosted}
          />
        ) : (
          <InvoiceDetailInfoView invoice={invoice} branchMap={branchMap} />
        ),
    },
    {
      key: "partner",
      label: t("v2.invoices.detail.tabPartner", "Đối tượng"),
      content: <InvoicePartnerInfoView invoice={invoice} />,
    },
    {
      key: "documents",
      label: t("v2.invoices.detail.tabDocuments", "Tài liệu"),
      badgeCount: state.attachmentCount,
      content: (
        <InvoiceAttachmentsTab
          api={state.api}
          originalPdfSection={originalPdfSection}
        />
      ),
    },
    ...(netoffContent
      ? [
          {
            key: "netoff",
            label: t("v2.invoices.detail.tabNetoff", "Cấn trừ & liên kết"),
            content: netoffContent,
          },
        ]
      : []),
  ];
}
