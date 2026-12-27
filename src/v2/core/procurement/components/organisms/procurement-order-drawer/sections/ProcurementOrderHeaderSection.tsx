import {
  DrawerSection,
  V2DrawerFieldGrid,
  V2DrawerInfoGrid,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import type { ProcurementApi } from "../../../../procurement.types";
import type {
  ProcurementOrderFormErrors,
  ProcurementOrderFormValue,
} from "../../../../form/procurementOrder.form";
import { buildOrderEditFields } from "./ProcurementOrderHeaderSection.fields";
import { buildOrderViewRows } from "./ProcurementOrderHeaderSection.rows";

export interface ProcurementOrderHeaderSectionProps {
  form: ProcurementOrderFormValue;
  errors: ProcurementOrderFormErrors;
  viewing: boolean;
  branchLocked: boolean;
  /** Chi nhánh tùy chọn (Garage): không bắt buộc, bỏ trống được, đặt ngay dưới NCC */
  branchOptional?: boolean;
  /** Số hóa đơn là combobox hóa đơn mua vào (Garage). Cần quyền đọc `invoices`, thiếu thì dùng ô text */
  invoicePicker?: boolean;
  /** Ẩn ô Số hóa đơn NCC (đơn mua chung gắn hóa đơn ở mục riêng) */
  hideInvoiceNo?: boolean;
  setField: <K extends keyof ProcurementOrderFormValue>(
    key: K,
    value: ProcurementOrderFormValue[K],
  ) => void;
  /** Hiện ô chọn đề nghị mua (chỉ khi tạo mới và có quyền đọc đề nghị) */
  canPickRequest?: boolean;
  /** Tên đề nghị đã chọn, để hiện ở ô và chế độ xem */
  requestLabel?: string;
  requestApi?: ProcurementApi<unknown>;
  onPickRequest?: (requestId: string | null) => void;
}

/**
 * Section đầu đơn mua, nằm trên dòng hàng. Lưới 4 cột: Ngày đơn và Ngày dự kiến nhận cùng hàng.
 * Đơn Garage (`branchOptional`) sắp: ngày → đề nghị → số hóa đơn → NCC → chi nhánh → ghi chú.
 * Chi nhánh khóa khi đơn gắn đề nghị.
 */
export function ProcurementOrderHeaderSection({
  form,
  errors,
  viewing,
  branchLocked,
  branchOptional = false,
  invoicePicker = false,
  hideInvoiceNo = false,
  setField,
  canPickRequest = false,
  requestLabel = "",
  requestApi,
  onPickRequest,
}: ProcurementOrderHeaderSectionProps) {
  const { t } = useV2Translation();
  const canReadInvoices = useV2HasPermission({
    collection: V2ErpResource.INVOICES,
  });
  const title = t("v2.procurement.sections.header", "Thông tin đơn");

  if (viewing) {
    const rows = buildOrderViewRows(
      form,
      t,
      requestLabel,
      branchOptional,
    ).filter((row) => !hideInvoiceNo || row.key !== "supplierInvoiceNo");
    return (
      <DrawerSection title={title}>
        <V2DrawerInfoGrid rows={rows} />
      </DrawerSection>
    );
  }

  const fields: V2DrawerFieldItem[] = buildOrderEditFields({
    form,
    errors,
    branchLocked,
    branchOptional,
    invoicePicker: invoicePicker && canReadInvoices,
    canPickRequest,
    requestLabel,
    requestApi,
    onPickRequest,
    setField,
    t,
  }).filter((field) => !hideInvoiceNo || field.key !== "supplierInvoiceNo");

  return (
    <DrawerSection title={title}>
      <V2DrawerFieldGrid fields={fields} columns={4} />
    </DrawerSection>
  );
}
