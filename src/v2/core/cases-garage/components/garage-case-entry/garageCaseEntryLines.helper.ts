import type {
  GarageCaseLine,
  GarageCaseLineChange,
  GarageCaseLinePayload,
  GarageCaseOrigin,
} from "../../cases";
import {
  garageLinePartsCost,
  garageLineUnitCost,
} from "./garageCaseEntryLineCost.helper";

export const GARAGE_LINE_TYPE_PARTS = "PT";
export const GARAGE_LINE_TYPE_SERVICE = "DV";

/** Một dòng trên bảng nhập liệu. Số `null` là trống. */
export interface GarageCaseEntryLineDraft {
  /** Khóa dòng trên bảng: id dòng, hoặc `new-<n>` với dòng mới. */
  key: string;
  /** Null là dòng mới. */
  lineId: string | null;
  productTypeCode: string;
  productCode: string;
  productName: string;
  description: string;
  unitName: string;
  warehouseCode: string;
  quantity: number | null;
  unitPrice: number | null;
  taxRate: number | null;
  lineDiscountAmount: number | null;
  laborHours: number | null;
  /** Đơn giá vốn (một đơn vị); lưu thành `partsCost` theo nguồn phiếu. */
  unitCost: number | null;
  /** Dịch vụ gia công ngoài (GCN): giá vốn của dòng là tiền gia công. */
  isOutsourced: boolean;
}

type TextKey =
  | "productTypeCode"
  | "productCode"
  | "productName"
  | "description"
  | "unitName"
  | "warehouseCode";
type NumberKey =
  | "quantity"
  | "unitPrice"
  | "taxRate"
  | "lineDiscountAmount"
  | "laborHours"
  | "unitCost";

const TEXT_KEYS: readonly TextKey[] = [
  "productTypeCode",
  "productCode",
  "productName",
  "description",
  "unitName",
  "warehouseCode",
];
const NUMBER_KEYS: readonly NumberKey[] = [
  "quantity",
  "unitPrice",
  "taxRate",
  "lineDiscountAmount",
  "laborHours",
  "unitCost",
];

/**
 * Dòng mới chưa nhập gì (không mã, tên, diễn giải, ĐVT, kho, giá, giá vốn, chiết khấu, giờ công).
 * Số lượng mặc định 1, loại mặc định và thuế suất (có thể được điền sẵn) không tính. Dòng trống không gửi lên
 * và không báo lỗi.
 */
export const isBlankGarageCaseLine = (draft: GarageCaseEntryLineDraft) =>
  !draft.lineId &&
  TEXT_KEYS.every((key) => key === "productTypeCode" || !draft[key].trim()) &&
  NUMBER_KEYS.every(
    (key) => key === "quantity" || key === "taxRate" || draft[key] === null,
  );

/** Dòng dịch vụ (DV); chỉ dòng này mới đánh dấu gia công ngoài (GCN). */
export const isGarageServiceDraft = (
  draft: Pick<GarageCaseEntryLineDraft, "productTypeCode">,
) => draft.productTypeCode === GARAGE_LINE_TYPE_SERVICE;

/** Loại dòng theo loại hàng trong danh mục: DV là dịch vụ, còn lại là phụ tùng. */
export const garageLineTypeOfItem = (itemType?: string | null) =>
  itemType?.toUpperCase() === GARAGE_LINE_TYPE_SERVICE
    ? GARAGE_LINE_TYPE_SERVICE
    : GARAGE_LINE_TYPE_PARTS;

/** Dòng còn hiệu lực theo thứ tự trên phiếu. */
export const activeGarageCaseLines = (lines: GarageCaseLine[] = []) =>
  lines
    .filter((line) => !line.externalDeletedAt)
    .sort((a, b) => a.lineNumber - b.lineNumber);

/** Nhóm hiển thị của dòng: DV là dịch vụ, còn lại là phụ tùng. */
export const garageLineGroupOf = (
  draft: Pick<GarageCaseEntryLineDraft, "productTypeCode">,
) =>
  isGarageServiceDraft(draft)
    ? GARAGE_LINE_TYPE_SERVICE
    : GARAGE_LINE_TYPE_PARTS;

/** Thứ tự khi xem: dịch vụ trước, phụ tùng sau; trong nhóm giữ thứ tự trên phiếu. */
export const sortGarageLinesForView = (
  rows: readonly GarageCaseEntryLineDraft[],
) => [
  ...rows.filter((row) => isGarageServiceDraft(row)),
  ...rows.filter((row) => !isGarageServiceDraft(row)),
];

/** Nháp từ dòng đang lưu; `origin` quyết định cách đọc giá vốn (mặc định phiếu nhập ở ERP). */
export function createGarageCaseLineDraft(
  line: GarageCaseLine,
  origin?: GarageCaseOrigin,
): GarageCaseEntryLineDraft {
  return {
    key: line.id,
    lineId: line.id,
    productTypeCode: line.productTypeCode ?? "",
    productCode: line.productCode ?? "",
    productName: line.productName ?? "",
    description: line.description ?? "",
    unitName: line.unitName ?? "",
    warehouseCode: line.warehouseCode ?? "",
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    taxRate: line.taxRate,
    lineDiscountAmount: line.lineDiscountAmount,
    laborHours: line.laborHours,
    unitCost: garageLineUnitCost(line, origin),
    isOutsourced: line.isOutsourced ?? false,
  };
}

export const createNewGarageCaseLineDraft = (
  seq: number,
  productTypeCode = GARAGE_LINE_TYPE_PARTS,
  taxRate: number | null = null,
): GarageCaseEntryLineDraft => ({
  key: `new-${seq}`,
  lineId: null,
  productTypeCode,
  productCode: "",
  productName: "",
  description: "",
  unitName: "",
  warehouseCode: "",
  quantity: 1,
  unitPrice: null,
  taxRate,
  lineDiscountAmount: null,
  laborHours: null,
  unitCost: null,
  isOutsourced: false,
});

const n = (value: number | null | undefined) => value ?? 0;
const r2 = (value: number) => Math.round(value * 100) / 100;

/**
 * Thành tiền tạm của dòng, cùng công thức `computeLineAmounts` ở API:
 * SL × đơn giá (thiếu một trong hai thì lấy tiền dịch vụ + phụ tùng đang lưu) − chiết khấu + phụ phí.
 */
export function computeGarageEntryLineAmount(
  draft: GarageCaseEntryLineDraft,
  original?: GarageCaseLine,
) {
  const base =
    draft.quantity !== null && draft.unitPrice !== null
      ? draft.quantity * draft.unitPrice
      : n(original?.serviceAmount) + n(original?.partsAmount);
  const beforeTax = r2(
    base - n(draft.lineDiscountAmount) + n(original?.surchargeAmount),
  );
  const withTax = r2(beforeTax * (1 + n(draft.taxRate) / 100));
  return { beforeTax, taxAmount: r2(withTax - beforeTax), withTax };
}

/** Tổng thành tiền trước thuế, tiền thuế và sau thuế của bảng hạng mục. */
export function sumGarageEntryLinesTotals(
  lines: GarageCaseLine[] | undefined,
  drafts?: GarageCaseEntryLineDraft[],
) {
  const originals = activeGarageCaseLines(lines);
  const byId = new Map(originals.map((line) => [line.id, line]));
  const rows =
    drafts ?? originals.map((line) => createGarageCaseLineDraft(line));
  let beforeTax = 0;
  let taxAmount = 0;
  let withTax = 0;
  for (const row of rows) {
    const amt = computeGarageEntryLineAmount(
      row,
      row.lineId ? byId.get(row.lineId) : undefined,
    );
    beforeTax += amt.beforeTax;
    taxAmount += amt.taxAmount;
    withTax += amt.withTax;
  }
  return {
    beforeTax: r2(beforeTax),
    taxAmount: r2(taxAmount),
    withTax: r2(withTax),
  };
}

/** Tổng thành tiền trước thuế của bảng hạng mục (nháp nếu đang sửa, không thì dòng đang lưu). */
export function sumGarageEntryLinesBeforeTax(
  lines: GarageCaseLine[] | undefined,
  drafts?: GarageCaseEntryLineDraft[],
) {
  return sumGarageEntryLinesTotals(lines, drafts).beforeTax;
}

const isLineChanged = (
  before: GarageCaseEntryLineDraft,
  after: GarageCaseEntryLineDraft,
) =>
  TEXT_KEYS.some((key) => before[key].trim() !== after[key].trim()) ||
  NUMBER_KEYS.some((key) => before[key] !== after[key]) ||
  before.isOutsourced !== after.isOutsourced;

const text = (value: string) => value.trim() || undefined;
const num = (value: number | null | undefined) => value ?? undefined;

/** Body đủ field của một dòng. Giá vốn theo nguồn phiếu; giữ phụ phí và (khi thiếu SL/đơn giá) tiền đang lưu. */
export function buildGarageCaseLinePayload(
  draft: GarageCaseEntryLineDraft,
  lineNumber: number,
  original?: GarageCaseLine,
  origin?: GarageCaseOrigin,
): GarageCaseLinePayload {
  const keepAmounts = draft.quantity === null || draft.unitPrice === null;
  return {
    productTypeCode: text(draft.productTypeCode),
    productCode: text(draft.productCode),
    productName: text(draft.productName),
    description: text(draft.description),
    unitName: text(draft.unitName),
    warehouseCode: text(draft.warehouseCode),
    quantity: num(draft.quantity),
    unitPrice: num(draft.unitPrice),
    taxRate: num(draft.taxRate),
    lineDiscountAmount: num(draft.lineDiscountAmount),
    laborHours: num(draft.laborHours),
    partsCost: garageLinePartsCost(draft, origin, original),
    isOutsourced: isGarageServiceDraft(draft) && draft.isOutsourced,
    surchargeAmount: num(original?.surchargeAmount),
    serviceAmount: keepAmounts ? num(original?.serviceAmount) : undefined,
    partsAmount: keepAmounts ? num(original?.partsAmount) : undefined,
    lineNumber,
  };
}

/** So bảng nháp với dòng gốc: dòng bị bỏ, dòng sửa (gửi đủ field), dòng mới nối cuối. */
export function buildGarageCaseLinesPlan(
  lines: GarageCaseLine[] | undefined,
  drafts: readonly GarageCaseEntryLineDraft[],
  origin?: GarageCaseOrigin,
) {
  const originals = activeGarageCaseLines(lines);
  const byId = new Map(originals.map((line) => [line.id, line]));
  const kept = new Set(drafts.map((d) => d.lineId).filter(Boolean));
  const changedLines: GarageCaseLineChange[] = [];
  for (const draft of drafts) {
    const original = draft.lineId ? byId.get(draft.lineId) : undefined;
    if (!original) continue;
    if (!isLineChanged(createGarageCaseLineDraft(original, origin), draft))
      continue;
    changedLines.push({
      lineId: original.id,
      payload: buildGarageCaseLinePayload(
        draft,
        original.lineNumber,
        original,
        origin,
      ),
    });
  }
  const maxNumber = Math.max(0, ...originals.map((line) => line.lineNumber));
  return {
    removedLineIds: originals
      .filter((line) => !kept.has(line.id))
      .map((line) => line.id),
    changedLines,
    addedLines: drafts
      .filter((draft) => !draft.lineId && !isBlankGarageCaseLine(draft))
      .map((draft, i) =>
        buildGarageCaseLinePayload(draft, maxNumber + i + 1, undefined, origin),
      ),
  };
}

/** Áp chiết khấu % cho mọi dòng: tiền chiết khấu = SL × đơn giá × %. */
export const applyGarageLinesDiscountPct = (
  rows: readonly GarageCaseEntryLineDraft[],
  pct: number,
) =>
  rows.map((row) => ({
    ...row,
    lineDiscountAmount: r2((n(row.quantity) * n(row.unitPrice) * pct) / 100),
  }));

/** Dòng sai: thiếu cả mã và tên, số âm, hoặc thuế suất trên 100 (bỏ qua dòng trống). Trả về khóa dòng. */
export function validateGarageCaseLineDrafts(
  drafts: readonly GarageCaseEntryLineDraft[],
): string[] {
  return drafts
    .filter(
      (draft) =>
        (!isBlankGarageCaseLine(draft) &&
          !draft.productCode.trim() &&
          !draft.productName.trim()) ||
        NUMBER_KEYS.some((key) => n(draft[key]) < 0) ||
        n(draft.taxRate) > 100,
    )
    .map((draft) => draft.key);
}
