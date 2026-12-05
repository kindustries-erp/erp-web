import * as React from "react";
import { V2ConfirmModal } from "@/v2/shared/components";
import {
  InvoiceShapeDetailDrawer,
  V2BankNetOffSelectionModal,
} from "@/v2/core/invoices";
import { DETAIL_PREFIX } from "./InvoiceShapeOverlays.constants";
import type { InvoiceShapeOverlaysProps } from "./InvoiceShapeOverlays.type";

/** Các lớp phủ của trang hóa đơn V2: Drawer chi tiết/sửa, Modal đối soát dòng tiền, Modal xác nhận xóa */
export const InvoiceShapeOverlays: React.FC<InvoiceShapeOverlaysProps> = ({
  state,
}) => {
  const {
    t,
    invoice,
    overlay,
    detailMode,
    detailTab,
    branchOptions,
    branchMap,
    canUpdate,
    savingDetail,
    handleSaveDetail,
    netOffTarget,
    setNetOffTarget,
    handleSelectNetOff,
    deleteTarget,
    setDeleteTarget,
    deletingInvoice,
    handleConfirmDelete,
  } = state;

  return (
    <>
      {invoice && (
        <InvoiceShapeDetailDrawer
          key={`${invoice.id}-${detailMode}-${detailTab}`}
          invoice={invoice}
          open
          mode={detailMode}
          initialTab={detailTab}
          branchOptions={branchOptions}
          branchMap={branchMap}
          canEdit={canUpdate}
          saving={savingDetail}
          onSave={handleSaveDetail}
          onClose={() => overlay.close(`${DETAIL_PREFIX}${invoice.id}`)}
        />
      )}

      {netOffTarget && (
        <V2BankNetOffSelectionModal
          open
          onClose={() => setNetOffTarget(null)}
          side={netOffTarget.direction === "OUT" ? "RECEIPT" : "PAYMENT"}
          invoiceId={netOffTarget.id}
          onSelect={(items) => void handleSelectNetOff(items)}
        />
      )}

      <V2ConfirmModal
        open={Boolean(deleteTarget)}
        title={t("v2.invoices.detail.deleteTitle", "Xóa hóa đơn nháp")}
        message={t("v2.invoices.detail.deleteConfirm", {
          defaultValue: "Bạn có chắc chắn muốn xóa hóa đơn {{no}} không?",
          no: deleteTarget
            ? `${deleteTarget.serialNo ? `${deleteTarget.serialNo}-` : ""}${deleteTarget.invoiceNo}`
            : "",
        })}
        variant="danger"
        isLoading={deletingInvoice}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
};
