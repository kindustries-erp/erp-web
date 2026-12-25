import type {
  GarageCaseInvoiceLine,
  GarageCaseInvoiceLineDraftItem,
  GarageCaseInvoiceLineInput,
} from "../../cases";
import {
  createNewGarageCaseLineDraft,
  GARAGE_LINE_TYPE_PARTS,
  isBlankGarageCaseLine,
  type GarageCaseEntryLineDraft,
} from "../garage-case-entry/garageCaseEntryLines.helper";

/** Lệch dưới 1 đồng coi như khớp (cùng ngưỡng với server). */
export const GARAGE_INVOICE_LINES_TOLERANCE = 1;

/** Bảng dịch vụ xuất hóa đơn đang sửa: dòng dùng chung kiểu nháp với bảng hạng mục, kèm dòng thực làm nguồn theo khóa. */
export interface GarageInvoiceLinesDraftState {
  drafts: GarageCaseEntryLineDraft[];
  /** Khóa dòng → id dòng thực làm được sao chép sang. */
  sources: Record<string, string | null>;
}

type InvoiceLineSource = GarageCaseInvoiceLine | GarageCaseInvoiceLineDraftItem;

const text = (value: string | null | undefined) => value ?? "";
const r2 = (value: number) => Math.round(value * 100) / 100;

/**
 * Dòng hóa đơn (đã lưu hoặc bản nháp sao chép) → dòng nhập trên bảng. `lineId` luôn null vì
 * `PUT` thay cả bộ, nên dòng trống vẫn được bỏ qua như dòng mới.
 */
export function createGarageInvoiceLinesState(
  items: readonly InvoiceLineSource[],
  keyPrefix = "inv",
): GarageInvoiceLinesDraftState {
  const sources: Record<string, string | null> = {};
  const drafts = items.map((item, index) => {
    const key = `${keyPrefix}-${index}`;
    sources[key] = item.sourceLineId ?? null;
    return {
      key,
      lineId: null,
      productTypeCode: text(item.productTypeCode) || GARAGE_LINE_TYPE_PARTS,
      productCode: text(item.productCode),
      productName: text(item.productName),
      description: text(item.description),
      unitName: text(item.unitName),
      warehouseCode: "",
      quantity: item.quantity ?? 1,
      unitPrice: item.unitPrice ?? null,
      taxRate: item.taxRate ?? null,
      lineDiscountAmount: item.lineDiscountAmount ?? null,
      laborHours: null,
      unitCost: null,
      isOutsourced: false,
    } satisfies GarageCaseEntryLineDraft;
  });
  return { drafts, sources };
}

/** Dòng trống mới của bảng hóa đơn; khóa riêng để không trùng dòng đã có. */
export const createNewGarageInvoiceLineDraft = (
  seq: number,
  productTypeCode?: string,
): GarageCaseEntryLineDraft => ({
  ...createNewGarageCaseLineDraft(seq, productTypeCode),
  key: `inv-new-${seq}`,
});

/** Dòng xuất hóa đơn lấy mã, tên, đơn vị của món trong kho hóa đơn; số lượng và đơn giá bán do người dùng nhập. */
export const createGarageInvoiceLineDraftFromStock = (
  seq: number,
  item: { itemCode: string; itemName: string; unit?: string | null },
): GarageCaseEntryLineDraft => ({
  ...createNewGarageInvoiceLineDraft(seq),
  key: `inv-pick-${item.itemCode}-${seq}`,
  productCode: item.itemCode,
  productName: item.itemName,
  unitName: item.unit ?? "",
});

const str = (value: string) => value.trim() || undefined;
const num = (value: number | null) => value ?? undefined;

/** Body `PUT :id/invoice-lines`: bỏ dòng trống, đánh số lại theo thứ tự trên bảng. */
export function buildGarageInvoiceLinesPayload(
  state: GarageInvoiceLinesDraftState,
): GarageCaseInvoiceLineInput[] {
  return state.drafts
    .filter((draft) => !isBlankGarageCaseLine(draft))
    .map((draft, index) => ({
      lineNumber: index + 1,
      productTypeCode: str(draft.productTypeCode),
      productCode: str(draft.productCode),
      productName: str(draft.productName),
      description: str(draft.description),
      unitName: str(draft.unitName),
      quantity: num(draft.quantity),
      unitPrice: num(draft.unitPrice),
      lineDiscountAmount: num(draft.lineDiscountAmount),
      taxRate: num(draft.taxRate),
      sourceLineId: state.sources[draft.key] ?? undefined,
    }));
}

/** Đối chiếu tổng hóa đơn (có thuế) với tổng phiếu. */
export function compareGarageInvoiceTotal(total: number, caseTotal: number) {
  const difference = r2(total - caseTotal);
  return {
    total: r2(total),
    caseTotal: r2(caseTotal),
    difference,
    matched: Math.abs(difference) < GARAGE_INVOICE_LINES_TOLERANCE,
  };
}

export type GarageInvoiceBalance = ReturnType<typeof compareGarageInvoiceTotal>;

/**
 * Thành tiền xem trước của một dòng hóa đơn, cùng công thức server:
 * trước thuế = (SL ?? 1) × đơn giá − chiết khấu, có thuế = trước thuế × (1 + VAT%), làm tròn 2 số.
 */
export function computeGarageInvoiceLineAmount(
  draft: GarageCaseEntryLineDraft,
) {
  const gross = (draft.quantity ?? 1) * (draft.unitPrice ?? 0);
  const beforeTax = r2(gross - (draft.lineDiscountAmount ?? 0));
  const withTax = r2(beforeTax * (1 + (draft.taxRate ?? 0) / 100));
  return { gross: r2(gross), beforeTax, withTax };
}

/** Tổng có thuế của bảng đang sửa so với tổng phiếu (bỏ dòng trống). */
export function buildGarageInvoiceBalance(
  drafts: readonly GarageCaseEntryLineDraft[],
  caseTotal: number,
): GarageInvoiceBalance {
  const total = drafts
    .filter((draft) => !isBlankGarageCaseLine(draft))
    .reduce(
      (sum, draft) => sum + computeGarageInvoiceLineAmount(draft).withTax,
      0,
    );
  return compareGarageInvoiceTotal(total, caseTotal);
}

const NUMBER_FIELDS = [
  "quantity",
  "unitPrice",
  "lineDiscountAmount",
  "taxRate",
] as const;

/**
 * Dòng hóa đơn sai (bỏ qua dòng trống): thiếu cả tên lẫn diễn giải, số âm, thuế suất trên 100 hoặc
 * chiết khấu vượt SL × đơn giá. Trả về khóa dòng.
 */
export function validateGarageInvoiceLineDrafts(
  drafts: readonly GarageCaseEntryLineDraft[],
): string[] {
  return drafts
    .filter((draft) => {
      if (isBlankGarageCaseLine(draft)) return false;
      const { gross } = computeGarageInvoiceLineAmount(draft);
      return (
        (!draft.productName.trim() && !draft.description.trim()) ||
        NUMBER_FIELDS.some((key) => (draft[key] ?? 0) < 0) ||
        (draft.taxRate ?? 0) > 100 ||
        (draft.lineDiscountAmount ?? 0) > gross
      );
    })
    .map((draft) => draft.key);
}

const fingerprint = (state: GarageInvoiceLinesDraftState) =>
  JSON.stringify(buildGarageInvoiceLinesPayload(state));

/** Bảng đang sửa khác dữ liệu đã lưu (so theo body sẽ gửi). */
export const isGarageInvoiceLinesDirty = (
  current: GarageInvoiceLinesDraftState,
  saved: GarageInvoiceLinesDraftState,
) => fingerprint(current) !== fingerprint(saved);
