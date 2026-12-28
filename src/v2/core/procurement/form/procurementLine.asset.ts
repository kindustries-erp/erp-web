import {
  emptyProcurementLine,
  toNumberOrNull,
  type ProcurementLineFormValue,
} from "./procurementLine.form";

/** FIXED_ASSET: tài sản cố định; TOOL: công cụ dụng cụ. */
export type ProcurementAssetClass = "FIXED_ASSET" | "TOOL";

export interface ProcurementAssetCategoryOption {
  value: string;
  label: string;
  assetClass: ProcurementAssetClass;
}

/** Loại dòng của đơn mua chung: gộp loại dòng và loại tài sản thành một lựa chọn. */
export const ASSET_LINE_KINDS = [
  "FIXED_ASSET",
  "TOOL",
  "ASSET_COST",
  "SERVICE",
] as const;
export type AssetLineKind = (typeof ASSET_LINE_KINDS)[number];

type LineKindFields = Pick<
  ProcurementLineFormValue,
  "lineType" | "assetClass" | "assetCategoryId"
>;

/** Lựa chọn ứng với dòng; dòng tài sản lấy theo loại tài sản. */
export const lineKindOf = (
  line: Pick<ProcurementLineFormValue, "lineType" | "assetClass">,
): string =>
  line.lineType === "ASSET"
    ? (line.assetClass ?? "FIXED_ASSET")
    : line.lineType;

/** Đổi loại dòng: đổi loại tài sản thì bỏ nhóm cũ vì nhóm thuộc một loại. */
export const patchOfLineKind = (kind: string): LineKindFields =>
  kind === "FIXED_ASSET" || kind === "TOOL"
    ? { lineType: "ASSET", assetClass: kind, assetCategoryId: null }
    : {
        lineType: kind === "ASSET_COST" ? "ASSET_COST" : "SERVICE",
        assetClass: null,
        assetCategoryId: null,
      };

/** Dòng mới của đơn mua chung: mặc định là một tài sản cố định. */
export const emptyAssetLine = (): ProcurementLineFormValue => ({
  ...emptyProcurementLine(),
  ...patchOfLineKind("FIXED_ASSET"),
});

export type AssetLinesError = "assetQty" | "assetCost";

/** Mỗi tài sản thành một thẻ nên số lượng nguyên; chi phí kèm theo phải có tài sản để cộng vào. */
export const validateAssetLines = (
  lines: Pick<ProcurementLineFormValue, "lineType" | "qty">[],
): AssetLinesError | null => {
  const assets = lines.filter((l) => l.lineType === "ASSET");
  if (assets.some((l) => !Number.isInteger(toNumberOrNull(l.qty))))
    return "assetQty";
  if (!assets.length && lines.some((l) => l.lineType === "ASSET_COST"))
    return "assetCost";
  return null;
};
