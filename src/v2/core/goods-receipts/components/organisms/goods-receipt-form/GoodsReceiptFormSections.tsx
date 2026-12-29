import {
  DrawerSection,
  formatIsoDateForDisplay,
  V2AlertBanner,
  V2AlertBannerTone,
  V2DrawerFieldGrid,
  V2DrawerInfoGrid,
  type DrawerRowConfig,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import {
  GoodsReceiptLinesTable,
  isReceiptSupplierMissing,
  sumGoodsReceiptLineAmounts,
} from "@/v2/core/goods-receipts";
import type { GoodsReceiptFormLine } from "@/v2/core/goods-receipts";
import {
  GOODS_RECEIPT_FIELD_META,
  GOODS_RECEIPT_ORDER_FIELD_KEYS,
  goodsReceiptRemarksClass,
} from "./GoodsReceiptFormSections.fields.config";
import { GOODS_RECEIPT_FIELD_RENDERERS } from "./GoodsReceiptFormSections.fields";
import { GoodsReceiptOrderCompare } from "./GoodsReceiptOrderCompare";
import type { FormSectionsProps } from "./GoodsReceiptFormSections.type";

export function GoodsReceiptFormSections(props: FormSectionsProps) {
  const { form, viewing, t, setField, hideLines = false, columns = 2 } = props;

  const handleLinesChange = (newLines: GoodsReceiptFormLine[]) => {
    setField("lines", newLines);
    setField("totalAmount", String(sumGoodsReceiptLineAmounts(newLines)));
  };

  // Số phiếu đã nằm trên tiêu đề drawer
  const receiptRows: DrawerRowConfig[] = [
    {
      key: "receiptDate",
      label: t("v2.goodsReceipts.columns.receiptDate", "Ngày nhập"),
      value: formatIsoDateForDisplay(form.receiptDate) || "—",
    },
    ...(props.sourceOrder
      ? [
          {
            key: "sourceOrderId",
            label: t("v2.goodsReceipts.columns.sourceOrderId", "Đơn mua"),
            value: form.sourceOrderNo || "—",
            copyable: Boolean(form.sourceOrderNo),
          },
        ]
      : []),
    {
      key: "supplierName",
      label: t("v2.goodsReceipts.columns.supplierName", "Nhà cung cấp"),
      value: form.supplierName || "—",
    },
    {
      key: "totalAmount",
      label: t("v2.goodsReceipts.columns.totalAmount", "Tổng tiền"),
      value: Number(form.totalAmount || 0).toLocaleString("vi-VN") + " ₫",
    },
    {
      key: "branchName",
      label: t("v2.goodsReceipts.columns.branchName", "Chi nhánh"),
      value: form.branchName || "—",
    },
    {
      key: "warehouseId",
      label: t("v2.goodsReceipts.columns.warehouse", "Kho nhập"),
      value: viewing && GOODS_RECEIPT_FIELD_RENDERERS.warehouseId?.(props),
      hidden: !props.WarehouseField,
    },
    {
      key: "remarks",
      label: t("v2.goodsReceipts.columns.remarks", "Ghi chú"),
      value: form.remarks || "—",
      className: form.remarks ? "col-span-full" : undefined,
    },
  ];

  const fields: V2DrawerFieldItem[] = GOODS_RECEIPT_FIELD_META.filter(
    (meta) =>
      (props.sourceOrder || !GOODS_RECEIPT_ORDER_FIELD_KEYS.has(meta.key)) &&
      (props.WarehouseField || meta.key !== "warehouseId"),
  ).map((meta) => ({
    key: meta.key,
    label: t(meta.labelKey, meta.defaultLabel),
    // Đơn mua chỉ gõ tên nhà cung cấp thì phải chọn trong danh mục trước khi nhập kho
    required:
      meta.required ||
      (meta.key === "supplierName" &&
        Boolean(form.sourceOrderId) &&
        !form.supplierFromOrder),
    error: props.errorField === meta.key ? props.errorMessage : undefined,
    className:
      meta.key === "remarks" && columns === 4
        ? goodsReceiptRemarksClass(
            Boolean(props.sourceOrder),
            Boolean(props.WarehouseField),
          )
        : meta.className,
    render: () => GOODS_RECEIPT_FIELD_RENDERERS[meta.key]?.(props),
  }));

  return (
    <div className="space-y-4">
      {isReceiptSupplierMissing(form) && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING} className="px-3 py-2">
          {form.supplierName
            ? t(
                "v2.goodsReceipts.form.supplierNotInCatalog",
                'Đơn mua ghi "{{name}}", chưa có trong danh mục. Chọn nhà cung cấp để công nợ ghi đúng người.',
              ).replace("{{name}}", form.supplierName)
            : t(
                "v2.goodsReceipts.form.supplierMissing",
                "Chọn nhà cung cấp để công nợ ghi đúng người.",
              )}
        </V2AlertBanner>
      )}
      <DrawerSection
        title={t("v2.goodsReceipts.form.identity", "Thông tin phiếu nhập")}
      >
        {viewing ? (
          <V2DrawerInfoGrid rows={receiptRows} />
        ) : (
          <V2DrawerFieldGrid fields={fields} columns={columns} />
        )}
        <GoodsReceiptOrderCompare form={form} t={t} />
      </DrawerSection>

      {!hideLines && (
        <GoodsReceiptLinesTable
          lines={form.lines || []}
          viewing={viewing}
          t={t}
          onChangeLines={handleLinesChange}
        />
      )}
    </div>
  );
}
