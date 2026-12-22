import type {
  GarageCaseDetail,
  GarageCaseDrawerEdit,
  GarageCaseDrawerEntryProgress,
  GarageCaseEntryForm,
} from "@/v2/core/cases-garage";
import type { GarageCaseInvoiceLinesState } from "../hooks/useGarageCaseInvoiceLines";

/** Tính trạng thái tiến độ các section trên `V2SectionNav` cho drawer chi tiết. */
export function buildGarageCaseEntryProgress(
  record: GarageCaseDetail,
  entry?: GarageCaseEntryForm,
): GarageCaseDrawerEntryProgress {
  return {
    headerDone: Boolean(
      (entry?.draft.header.licensePlate ?? record.licensePlate) &&
      (entry?.draft.header.customerName ?? record.customerName),
    ),
    headerError: Boolean(
      entry?.errors?.header && Object.keys(entry.errors.header).length > 0,
    ),
    quoteDone: Boolean(
      entry?.draft.quote.odometerKm != null ||
      entry?.draft.quote.discountAmount != null ||
      entry?.draft.quote.discountRate != null ||
      record.totalAmountWithTax != null,
    ),
    quoteError: Boolean(entry?.errors?.quote && entry.errors.quote.length > 0),
    linesCount:
      entry?.draft.lines.length ??
      record.services?.filter((s) => !s.externalDeletedAt).length ??
      0,
    linesError: Boolean(entry?.errors?.lines && entry.errors.lines.length > 0),
  };
}

/** Subtitle ngắn gồm biển số và tên khách cho mini-view / traceability drawer. */
export function buildGarageCaseSubtitle(
  record: Pick<GarageCaseDetail, "licensePlate" | "customerName">,
): string {
  return [record.licensePlate, record.customerName].filter(Boolean).join(" · ");
}

/** Cấu hình mini-view cho drawer chi tiết phiếu dịch vụ. */
export function buildGarageCaseMiniView(record: GarageCaseDetail) {
  return {
    docType: "garage_case" as const,
    recordId: record.id,
    title: record.caseCode,
    subtitle: buildGarageCaseSubtitle(record),
    statusLabel: record.statusName ?? record.status,
  };
}

/** Cấu hình mini-view cho drawer sơ đồ chứng từ liên kết. */
export function buildGarageCaseTraceabilityMiniView(
  record: GarageCaseDetail,
  titlePrefix: string,
) {
  return {
    docType: "traceability_canvas" as const,
    recordId: record.id,
    title: `${titlePrefix}: ${record.caseCode}`,
    subtitle: buildGarageCaseSubtitle(record),
    width: 520,
    height: 380,
    extraProps: { sourceType: "garage_case" },
  };
}

/**
 * Chân drawer ở tab Xuất hóa đơn: Lưu/Hủy áp dụng cho dịch vụ xuất hóa đơn. Phiếu đang sửa ở tab Chi tiết
 * thì bản nháp đó vẫn giữ (đóng drawer vẫn hỏi), Hủy khi bảng hóa đơn chưa đổi thì thoát sửa phiếu như cũ.
 */
export function invoiceLinesEdit(
  entry: GarageCaseDrawerEdit,
  { section }: GarageCaseInvoiceLinesState,
): GarageCaseDrawerEdit {
  return {
    editing: entry.editing || section.dirty,
    dirty: entry.dirty || section.dirty,
    saving: section.saving,
    saveDisabled: !section.dirty || section.saveBlocked,
    onStart: entry.onStart,
    onCancel: section.dirty ? section.onReset : entry.onCancel,
    onSave: section.onSave,
  };
}
