import {
  DrawerSection,
  V2AlertBanner,
  V2AlertBannerTone,
  V2DatePicker,
  V2DrawerFieldGrid,
  V2DrawerInfoGrid,
  V2DrawerNoteField,
  V2TextField,
  type DrawerRowConfig,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import { formatStockVoucherDate } from "../../../domain/stockIssue";
import type { StockIssueFormValue } from "../../../domain/stockIssue";
import type { StockIssueFormProps } from "./StockIssueForm.type";
import { StockIssueLinesTable } from "./StockIssueLinesTable";
import "../../../inventoryMovements.locale";

const K = "v2.inventoryMovements";

const ERROR_FALLBACK: Record<string, string> = {
  voucherDate: "Chọn ngày phiếu",
  lines: "Phiếu cần ít nhất một dòng hàng",
  itemCode: "Có dòng chưa nhập mã hàng",
  itemName: "Có dòng chưa nhập tên hàng",
  qty: "Số lượng phải lớn hơn 0",
};

const PENDING_FALLBACK: Record<string, string> = {
  INSUFFICIENT_STOCK: "Chưa ghi sổ được vì thiếu tồn kho",
  ITEM_NOT_IN_CATALOG: "Chưa ghi sổ được vì mã hàng chưa có trong danh mục",
  STOCK_IN_OTHER_WAREHOUSE:
    "Kho lấy hàng không đủ nhưng kho khác còn. Đổi kho xuất hoặc điều chuyển hàng về",
};

/** Đầu phiếu và bảng dòng của phiếu xuất kho; dùng cho cả tạo, sửa nháp và xem */
export function StockIssueForm(props: StockIssueFormProps) {
  const { form, viewing, t, onChange, error, pendingReason } = props;
  const set = <F extends keyof StockIssueFormValue>(
    field: F,
    value: StockIssueFormValue[F],
  ) => onChange({ ...form, [field]: value });
  const errorText = error
    ? t(`${K}.issue.errors.${error}`, ERROR_FALLBACK[error])
    : undefined;

  const warehouseLabel = t("v2.stockWarehouses.picking", "Kho xuất");

  const rows: DrawerRowConfig[] = [
    {
      key: "voucherNo",
      label: t(`${K}.columns.voucherNo`, "Số phiếu"),
      value: props.voucherNo || "—",
      copyable: Boolean(props.voucherNo),
    },
    {
      key: "voucherDate",
      label: t(`${K}.columns.voucherDate`, "Ngày phiếu"),
      value: formatStockVoucherDate(form.voucherDate),
    },
    {
      key: "source",
      label: t(`${K}.issue.source`, "Phiếu dịch vụ"),
      value: props.sourceCode,
      copyable: true,
      hidden: !props.sourceCode,
    },
    {
      key: "warehouse",
      label: warehouseLabel,
      value: props.warehouseField,
      hidden: !props.warehouseField,
    },
    {
      key: "partnerName",
      label: t(`${K}.columns.partnerName`, "Đối tác"),
      value: form.partnerName || "—",
    },
    {
      key: "remarks",
      label: t(`${K}.columns.remarks`, "Ghi chú"),
      value: form.remarks || "—",
      className: "col-span-2",
    },
  ];

  const fields: V2DrawerFieldItem[] = [
    {
      key: "voucherDate",
      label: t(`${K}.columns.voucherDate`, "Ngày phiếu"),
      required: true,
      error: error === "voucherDate" ? errorText : undefined,
      render: () => (
        <V2DatePicker
          value={form.voucherDate || null}
          onValueChange={(value) => set("voucherDate", value ?? "")}
        />
      ),
    },
    ...(props.warehouseField
      ? [
          {
            key: "warehouse",
            label: warehouseLabel,
            render: () => props.warehouseField,
          },
        ]
      : []),
    {
      key: "partnerName",
      label: t(`${K}.columns.partnerName`, "Đối tác"),
      className: "sm:col-span-2",
      render: () => (
        <V2TextField
          viewing={false}
          value={form.partnerName}
          onChange={(value) => set("partnerName", value)}
        />
      ),
    },
    {
      key: "remarks",
      label: t(`${K}.columns.remarks`, "Ghi chú"),
      className: props.warehouseField
        ? "col-span-full"
        : "sm:col-span-2 lg:col-span-1",
      render: () => (
        <V2DrawerNoteField
          aria-label={t(`${K}.columns.remarks`, "Ghi chú")}
          value={form.remarks}
          onChange={(value) => set("remarks", value)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {pendingReason && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
          {t(
            `${K}.issue.pending.${pendingReason}`,
            PENDING_FALLBACK[pendingReason] ?? pendingReason,
          )}
          {props.pendingItemCodes?.length
            ? `: ${props.pendingItemCodes.join(", ")}`
            : ""}
        </V2AlertBanner>
      )}
      <DrawerSection title={t(`${K}.detail.general`, "Thông tin chung")}>
        {viewing ? (
          <V2DrawerInfoGrid rows={rows} />
        ) : (
          <V2DrawerFieldGrid fields={fields} columns={4} />
        )}
      </DrawerSection>
      {error && error !== "voucherDate" && (
        <V2AlertBanner>{errorText}</V2AlertBanner>
      )}
      <StockIssueLinesTable
        lines={form.lines}
        viewing={viewing}
        t={t}
        onChangeLines={(lines) => set("lines", lines)}
      />
    </div>
  );
}
