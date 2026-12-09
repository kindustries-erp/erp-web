import * as React from "react";
import {
  V2AttachmentsPanel,
  V2Button,
  V2Modal,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcurementDrawerAttachments } from "../../../procurement.drawer.type";
import type { ProcurementApi } from "../../../procurement.types";
import { ProcurementApproveLines } from "../../molecules/procurement-approve-lines";
import { ProcurementDocSummaryCard } from "../../molecules/procurement-doc-summary-card";

/** Lớp khung xem tệp, phải nổi trên modal duyệt. */
const PREVIEW_Z_INDEX = 600;

export interface ProcurementApproveModalProps {
  open: boolean;
  rowLabel: string;
  target?: any | null;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onViewDetail?: () => void;
  api?: ProcurementApi<unknown>;
  queryKey?: string;
  /** Họ có đính kèm: modal hiện thêm dòng hàng và tệp (chỉ đọc). Thiếu thì chỉ có tóm tắt. */
  attachments?: ProcurementDrawerAttachments;
}

/**
 * Modal duyệt chứng từ procurement (PR / PO):
 * Hiển thị thẻ tóm tắt thông tin cơ bản của phiếu kèm icon mở Drawer xem chi tiết.
 * Khi bấm icon xem Drawer thì modal sẽ đóng.
 */
export function ProcurementApproveModal({
  open,
  rowLabel,
  target,
  loading = false,
  onConfirm,
  onCancel,
  onViewDetail,
  api,
  queryKey,
  attachments,
}: ProcurementApproveModalProps) {
  const { t } = useV2Translation();
  const docNo = target?.requestNo || target?.orderNo || rowLabel;

  return (
    <V2Modal
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      size="md"
      title={t("v2.procurement.approveModal.title", "Duyệt đề nghị mua hàng")}
      description={target ? undefined : rowLabel}
      footer={
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <V2Button variant="outline" onClick={onCancel} disabled={loading}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button isLoading={loading} disabled={loading} onClick={onConfirm}>
            {t("v2.procurement.actions.approve", "Duyệt")}
          </V2Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {target && (
          <ProcurementDocSummaryCard
            documentNo={docNo}
            title={target.title || target.remarks}
            date={target.requestDate || target.orderDate || target.createdAt}
            branchName={target.branchName}
            estimatedTotal={target.estimatedTotal ?? target.totalAmount}
            createdByEmail={target.createdByEmail}
            onViewDetail={onViewDetail}
          />
        )}

        {open && target?.id && attachments && api && queryKey && (
          <>
            <ProcurementApproveLines
              documentId={target.id}
              api={api}
              queryKey={queryKey}
            />
            <section className="flex flex-col gap-1.5">
              <V2Text as="h3" variant="section-title">
                {t("v2.procurement.sectionNav.attachments", "Tệp đính kèm")}
              </V2Text>
              <V2AttachmentsPanel
                api={attachments.api(target.id)}
                canEdit={false}
                drawerZIndex={PREVIEW_Z_INDEX}
              />
            </section>
          </>
        )}

        <V2Text variant="body" className="text-muted-fg">
          {t(
            "v2.procurement.approveModal.message",
            "Bạn có chắc chắn muốn duyệt phiếu này không? Sau khi duyệt, phiếu sẽ chuyển sang trạng thái Đã duyệt.",
          )}
        </V2Text>
      </div>
    </V2Modal>
  );
}
