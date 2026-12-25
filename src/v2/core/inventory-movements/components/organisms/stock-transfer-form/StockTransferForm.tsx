import {
  DrawerSection,
  V2AlertBanner,
  V2DatePicker,
  V2DrawerFieldGrid,
  V2DrawerInfoGrid,
  V2Textarea,
  type DrawerRowConfig,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import type { InventoryMovementsKeys } from "../../../api/inventoryMovementsKeys";
import {
  isCrossBranchTransfer,
  type StockTransferDetail,
  type StockTransferFormError,
  type StockTransferFormValue,
} from "../../../domain/stockTransfer";
import type {
  StockWarehouse,
  StockWarehouseApi,
} from "../../../domain/stockWarehouse";
import {
  formatStockVoucherDate,
  toStockVoucherDate,
} from "../../../domain/stockIssue";
import { StockWarehouseSelect } from "../../molecules/stock-warehouse-select";
import { StockIssueLinesTable } from "../stock-issue-form/StockIssueLinesTable";
import { StockTransferHint } from "./StockTransferHint";

const K = "v2.stockTransfers";
const ERROR_FALLBACK: Record<StockTransferFormError, string> = {
  voucherDate: "Chọn ngày phiếu",
  fromWarehouseId: "Chọn kho gửi",
  toWarehouseId: "Chọn kho nhận",
  sameWarehouse: "Kho gửi và kho nhận phải khác nhau",
  lines: "Phiếu cần ít nhất một dòng hàng",
  itemCode: "Có dòng chưa nhập mã hàng",
  itemName: "Có dòng chưa nhập tên hàng",
  qty: "Số lượng phải lớn hơn 0",
};
const FIELD_ERRORS: readonly StockTransferFormError[] = [
  "voucherDate",
  "fromWarehouseId",
  "toWarehouseId",
];

export interface StockTransferFormProps {
  form: StockTransferFormValue;
  viewing: boolean;
  t: (key: string, fallback?: string) => string;
  onChange: (form: StockTransferFormValue) => void;
  error?: StockTransferFormError | null;
  /** Phiếu đã lưu: số phiếu, ngày gửi, ngày nhận */
  detail?: StockTransferDetail | null;
  warehouseApi: StockWarehouseApi;
  keys: InventoryMovementsKeys;
}

const day = (value: string | null) =>
  formatStockVoucherDate(toStockVoucherDate(value));

/** Đầu phiếu và bảng dòng của phiếu điều chuyển; câu nhắc nói rõ phiếu chạy một bước hay hai bước */
export function StockTransferForm(props: StockTransferFormProps) {
  const { form, viewing, t, onChange, error, detail } = props;
  const set = (patch: Partial<StockTransferFormValue>) =>
    onChange({ ...form, ...patch });
  const errorText = error
    ? t(`${K}.errors.${error}`, ERROR_FALLBACK[error])
    : undefined;
  const fieldError = (key: StockTransferFormError) =>
    error === key ? errorText : undefined;
  const cross = isCrossBranchTransfer(form);
  const fromLabel = t(`${K}.from`, "Từ kho");
  const toLabel = t(`${K}.to`, "Đến kho");
  const dateLabel = t(
    "v2.inventoryMovements.columns.voucherDate",
    "Ngày phiếu",
  );
  const remarksLabel = t("v2.inventoryMovements.columns.remarks", "Ghi chú");

  const warehouse = (
    label: string,
    value: string,
    pick: (row: StockWarehouse | null) => Partial<StockTransferFormValue>,
  ) => (
    <StockWarehouseSelect
      api={props.warehouseApi}
      keys={props.keys}
      label={label}
      value={value}
      viewing={viewing}
      onChange={(row) => set(pick(row))}
    />
  );
  const from = () =>
    warehouse(fromLabel, form.fromWarehouseId, (row) => ({
      fromWarehouseId: row?.id ?? "",
      branchId: row?.branchId ?? "",
    }));
  const to = () =>
    warehouse(toLabel, form.toWarehouseId, (row) => ({
      toWarehouseId: row?.id ?? "",
      toBranchId: row?.branchId ?? "",
    }));

  const rows: DrawerRowConfig[] = [
    {
      key: "voucherNo",
      label: t("v2.inventoryMovements.columns.voucherNo", "Số phiếu"),
      value: detail?.voucherNo ?? "—",
      copyable: Boolean(detail?.voucherNo),
    },
    {
      key: "voucherDate",
      label: dateLabel,
      value: formatStockVoucherDate(form.voucherDate),
    },
    { key: "from", label: fromLabel, value: viewing && from() },
    { key: "to", label: toLabel, value: viewing && to() },
    {
      key: "sentAt",
      label: t(`${K}.sentAt`, "Ngày gửi"),
      value: day(detail?.sentAt ?? null),
      hidden: !cross,
    },
    {
      key: "receivedAt",
      label: t(`${K}.receivedAt`, "Ngày nhận"),
      value: day(detail?.receivedAt ?? null),
      hidden: !cross,
    },
    {
      key: "remarks",
      label: remarksLabel,
      value: form.remarks || "—",
      className: "col-span-2",
    },
  ];
  const fields: V2DrawerFieldItem[] = [
    {
      key: "fromWarehouseId",
      label: fromLabel,
      required: true,
      error: fieldError("fromWarehouseId"),
      render: from,
    },
    {
      key: "toWarehouseId",
      label: toLabel,
      required: true,
      error: fieldError("toWarehouseId"),
      render: to,
    },
    {
      key: "voucherDate",
      label: dateLabel,
      required: true,
      error: fieldError("voucherDate"),
      render: () => (
        <V2DatePicker
          value={form.voucherDate || null}
          onValueChange={(value) => set({ voucherDate: value ?? "" })}
        />
      ),
    },
    {
      key: "remarks",
      label: remarksLabel,
      className: "sm:col-span-2",
      render: () => (
        <V2Textarea
          className="min-h-16"
          aria-label={remarksLabel}
          value={form.remarks}
          onChange={(e) => set({ remarks: e.target.value })}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <StockTransferHint form={form} status={detail?.status} t={t} />
      <DrawerSection
        title={t("v2.inventoryMovements.detail.general", "Thông tin chung")}
      >
        {viewing ? (
          <V2DrawerInfoGrid rows={rows} />
        ) : (
          <V2DrawerFieldGrid fields={fields} columns={4} />
        )}
      </DrawerSection>
      {error && !FIELD_ERRORS.includes(error) && (
        <V2AlertBanner>{errorText}</V2AlertBanner>
      )}
      <StockIssueLinesTable
        lines={form.lines}
        viewing={viewing}
        t={t}
        onChangeLines={(lines) => set({ lines })}
      />
    </div>
  );
}
