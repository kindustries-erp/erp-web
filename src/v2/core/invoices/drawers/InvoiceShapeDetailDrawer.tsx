import * as React from "react";
import { V2Badge, V2StandardDrawer } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
import type {
  InvoiceBranchRef,
  InvoiceDetailMode,
  InvoiceDetailTabKey,
  InvoiceRow,
  UpdateInvoicePayload,
} from "../domain/invoice.types";
import { InvoiceAttachmentsTab } from "./InvoiceAttachmentsTab";
import { InvoiceEditForm } from "./InvoiceEditForm";
import { InvoicePartnerInfoView } from "./InvoicePartnerInfoView";
import { useInvoiceShapeDetailDrawer } from "./InvoiceShapeDetailDrawer.hook";
import { InvoiceDetailInfoView } from "./InvoiceDetailInfoView";

export interface InvoiceShapeDetailDrawerProps {
  invoice: InvoiceRow;
  open: boolean;
  onClose: () => void;
  initialTab?: InvoiceDetailTabKey;
  mode?: InvoiceDetailMode;
  branchOptions?: V2FilterOption[];
  branchMap?: ReadonlyMap<string, InvoiceBranchRef>;
  canEdit?: boolean;
  saving?: boolean;
  onSave?: (payload: UpdateInvoicePayload) => Promise<void>;
  /** Nội dung tab Cấn trừ do module cấp; không truyền thì không có tab. */
  netoffContent?: React.ReactNode;
}

/** Drawer chi tiết & chỉnh sửa nhanh hóa đơn V2: Thông tin, Đối tượng, Tài liệu */
export const InvoiceShapeDetailDrawer: React.FC<
  InvoiceShapeDetailDrawerProps
> = ({
  invoice,
  open,
  onClose,
  initialTab = "info",
  mode = "view",
  branchOptions = [],
  branchMap,
  canEdit = false,
  saving = false,
  onSave,
  netoffContent,
}) => {
  const { t } = useV2Translation();
  const state = useInvoiceShapeDetailDrawer(invoice, open, mode, onSave);

  const tabs = React.useMemo(
    () => [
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
        content: <InvoiceAttachmentsTab api={state.api} />,
      },
      ...(netoffContent
        ? [
            {
              key: "netoff",
              label: t("v2.invoices.detail.tabNetoff", "Cấn trừ"),
              content: netoffContent,
            },
          ]
        : []),
    ],
    [
      branchMap,
      branchOptions,
      invoice,
      netoffContent,
      state.api,
      state.attachmentCount,
      state.branchIds,
      state.categoryId,
      state.setCategoryId,
      state.drawerMode,
      state.isPosted,
      state.notes,
      state.setBranchIds,
      state.setNotes,
      t,
    ],
  );

  const actions =
    state.drawerMode === "edit"
      ? [
          {
            label: t("v2.invoices.actions.cancel", "Hủy"),
            onClick: () => state.setDrawerMode("view"),
          },
          {
            label: t("v2.invoices.actions.save", "Lưu thay đổi"),
            variant: "primary" as const,
            loading: saving,
            onClick: () => void state.handleSave(),
          },
        ]
      : [
          ...(canEdit && onSave && invoice.status !== "CANCELLED"
            ? [
                {
                  label: t("v2.invoices.actions.edit", "Chỉnh sửa"),
                  onClick: () => state.setDrawerMode("edit"),
                },
              ]
            : []),
          {
            label: t("v2.invoices.actions.close", "Đóng"),
            onClick: onClose,
          },
        ];

  return (
    <V2StandardDrawer
      id={`invoice:${invoice.id}`}
      open={open}
      mode={state.drawerMode}
      onClose={onClose}
      miniView={{
        docType: "invoice",
        recordId: invoice.id,
        title: `${invoice.serialNo ? `${invoice.serialNo}-` : ""}${invoice.invoiceNo}`,
        subtitle: invoice.partner,
      }}
      title={`${t("v2.invoices.detail.titlePrefix", "Hóa đơn")} ${invoice.serialNo ? `${invoice.serialNo}-` : ""}${invoice.invoiceNo}`}
      subtitle={invoice.partner}
      titleExtra={
        <V2Badge variant={state.isPosted ? "success" : "warning"}>
          {state.isPosted
            ? t("v2.invoices.status.posted", "Đã hạch toán")
            : t("v2.invoices.status.unposted", "Chưa hạch toán")}
        </V2Badge>
      }
      size="xl"
      tabs={tabs}
      defaultTabKey={initialTab}
      actions={actions}
    />
  );
};
