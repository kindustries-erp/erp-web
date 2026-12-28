import { V2Combobox, V2Text } from "@/v2/shared/components";
import { V2_DRAWER_FOCUS_RING_CLASS } from "@/v2/shared/utils/v2FocusRing";
import {
  ASSET_LINE_KINDS,
  lineKindOf,
  patchOfLineKind,
  type ProcurementAssetCategoryOption,
} from "../../../form/procurementLine.asset";
import type { ProcurementLineColumn } from "./ProcurementLinesEditor.columns";

const KIND_FALLBACK: Record<string, string> = {
  FIXED_ASSET: "Tài sản cố định",
  TOOL: "Công cụ dụng cụ",
  ASSET_COST: "Chi phí kèm theo",
  SERVICE: "Dịch vụ",
  GOODS: "Nhập kho",
};

const kindColumn: ProcurementLineColumn = {
  id: "lineType",
  headerKey: "v2.procurement.lines.type",
  defaultHeader: "Loại",
  layout: { width: 148, align: "left" },
  renderCell: ({ viewing, line, onPatch, t }) => {
    const label = (kind: string) =>
      t(`v2.procurement.lines.kinds.${kind}`, KIND_FALLBACK[kind] ?? kind);
    return viewing ? (
      <V2Text className="text-xs">{label(lineKindOf(line))}</V2Text>
    ) : (
      <V2Combobox
        aria-label={t("v2.procurement.lines.type", "Loại")}
        options={ASSET_LINE_KINDS.map((value) => ({
          value,
          label: label(value),
        }))}
        value={lineKindOf(line)}
        searchable={false}
        className={V2_DRAWER_FOCUS_RING_CLASS}
        onValueChange={(v) => v && onPatch(patchOfLineKind(String(v)))}
      />
    );
  },
};

const categoryColumn = (
  categories: ProcurementAssetCategoryOption[],
): ProcurementLineColumn => ({
  id: "assetCategory",
  headerKey: "v2.procurement.lines.assetCategory",
  defaultHeader: "Nhóm tài sản",
  layout: { width: 156, align: "left", wrap: true },
  renderCell: ({ viewing, line, onPatch, t }) => {
    if (line.lineType === "ASSET_COST")
      return (
        <V2Text className="text-xs text-muted-fg">
          {t("v2.procurement.lines.assetCostHint", "Cộng vào giá tài sản")}
        </V2Text>
      );
    if (line.lineType !== "ASSET")
      return <V2Text className="text-xs">—</V2Text>;
    if (viewing)
      return (
        <V2Text className="text-xs">
          {categories.find((c) => c.value === line.assetCategoryId)?.label ??
            "—"}
        </V2Text>
      );
    return (
      <V2Combobox
        aria-label={t("v2.procurement.lines.assetCategory", "Nhóm tài sản")}
        options={categories.filter((c) => c.assetClass === line.assetClass)}
        value={line.assetCategoryId ?? null}
        placeholder={t("v2.procurement.lines.assetCategoryPick", "Chọn nhóm")}
        className={V2_DRAWER_FOCUS_RING_CLASS}
        onValueChange={(v) =>
          onPatch({ assetCategoryId: v ? String(v) : null })
        }
      />
    );
  },
});

/** Bảng dòng của đơn mua chung: loại dòng gồm tài sản, thêm cột nhóm, bỏ cột mã hàng. */
export function withAssetColumns(
  base: ProcurementLineColumn[],
  categories: ProcurementAssetCategoryOption[] | undefined,
  /** Chỉ xem: không có ô chọn nên thu hẹp, đủ chỗ cho Thành tiền */
  viewing = false,
): ProcurementLineColumn[] {
  if (!categories) return base;
  const fit = (col: ProcurementLineColumn, width: number) =>
    viewing ? { ...col, layout: { ...col.layout, width } } : col;
  return base.flatMap((col) => {
    if (col.id === "itemCode") return [];
    if (col.id === "lineType") return [fit(kindColumn, 108)];
    return col.id === "itemName"
      ? [col, fit(categoryColumn(categories), 108)]
      : [col];
  });
}
