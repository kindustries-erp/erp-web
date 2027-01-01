import {
  GARAGE_RECON_CLEAR,
  GARAGE_RECON_DRAFT_KEYS,
  GARAGE_RECON_FROM_KEYS,
  GARAGE_RECON_IDENTITY_KEYS,
  GARAGE_RECON_MEMO_KEY,
  type GarageReconCellValue,
  type GarageReconDraftKey,
  type GarageReconDraftRow,
  type GarageReconIdentityKey,
  type GarageReconLinkKey,
  type GarageReconRecord,
} from "./garageReconWeb.type";

const NEW_ROW_PREFIX = "new:";

export const isDraftKey = (key: string): key is GarageReconDraftKey =>
  (GARAGE_RECON_DRAFT_KEYS as readonly string[]).includes(key);
export const isIdentityKey = (key: string): key is GarageReconIdentityKey =>
  (GARAGE_RECON_IDENTITY_KEYS as readonly string[]).includes(key);
export const isAddedDraftRow = (row: Pick<GarageReconDraftRow, "id">) =>
  row.id.startsWith(NEW_ROW_PREFIX);

export const isLinkKey = (key: string): key is GarageReconLinkKey =>
  key in GARAGE_RECON_FROM_KEYS;

/** Ô đang giữ chứng từ đã ghi trong hệ thống. */
export const hasSavedLink = (record: GarageReconRecord, key: string) =>
  isLinkKey(key) && !isBlank(record.base[key]);

const isBlank = (value: unknown) => String(value ?? "").trim() === "";

/** Ô nào điền được: ghi chú riêng ở mọi hàng; hàng thêm mọi ô vàng; hàng có sẵn điền ô chưa có phiếu, và đổi hay gỡ được sao kê, hóa đơn. */
export function canFillCell(record: GarageReconRecord, key: string): boolean {
  if (isIdentityKey(key)) return record.added;
  if (!isDraftKey(key)) return false;
  if (key === GARAGE_RECON_MEMO_KEY) return true;
  if (isLinkKey(key)) return true;
  return isBlank(record.base.voucherCode);
}

export const addDraftRow = (
  draft: GarageReconDraftRow[],
  uuid: string,
  seed: Partial<Pick<GarageReconDraftRow, GarageReconIdentityKey>> = {},
): GarageReconDraftRow[] => [
  ...draft,
  {
    id: `${NEW_ROW_PREFIX}${uuid}`,
    caseCode: "",
    category: "",
    party: "",
    ...seed,
    cells: {},
  },
];

/** Ghi một ô vào nháp. Ô trống thì bỏ khóa; hàng có sẵn không còn ô nào thì bỏ khỏi nháp. */
export function setDraftCell(
  draft: GarageReconDraftRow[],
  record: GarageReconRecord,
  key: string,
  value: GarageReconCellValue,
): GarageReconDraftRow[] {
  if (!canFillCell(record, key)) return draft;
  const text = (k: GarageReconIdentityKey) => String(record.cells[k] ?? "");
  const current = draft.find((d) => d.id === record.id) ?? {
    id: record.id,
    caseCode: text("caseCode"),
    category: text("category"),
    party: text("party"),
    cells: {},
  };
  let next: GarageReconDraftRow;
  if (isIdentityKey(key)) {
    next = { ...current, [key]: String(value ?? "").trim() };
  } else {
    const cells = { ...current.cells };
    if (isLinkKey(key) && hasSavedLink(record, key)) {
      const saved = String(record.base[key]);
      const from = GARAGE_RECON_FROM_KEYS[key];
      const same =
        String(value ?? "")
          .trim()
          .toLowerCase() === saved.trim().toLowerCase();
      if (same) {
        delete cells[key];
        delete cells[from];
      } else {
        cells[key] = isBlank(value) ? GARAGE_RECON_CLEAR : String(value);
        cells[from] = saved;
      }
    } else if (isBlank(value) || !isDraftKey(key)) {
      delete cells[key as GarageReconDraftKey];
    } else {
      cells[key] = value as string | number;
    }
    next = { ...current, cells };
  }
  const rest = draft.filter((d) => d.id !== record.id);
  if (!isAddedDraftRow(next) && !Object.keys(next.cells).length) return rest;
  return rest.length === draft.length
    ? [...draft, next]
    : draft.map((d) => (d.id === next.id ? next : d));
}

/** Có ô sẽ thành chứng từ; ghi chú riêng không tính. */
export const hasFills = ({ cells }: Pick<GarageReconDraftRow, "cells">) =>
  Object.keys(cells).some(
    (key) => isDraftKey(key) && key !== GARAGE_RECON_MEMO_KEY,
  );

/** Số hàng có ô đã điền: đúng số hàng gửi đi kiểm tra. */
export const countFilledRows = (draft: GarageReconDraftRow[]) =>
  draft.filter(hasFills).length;

export const removeDraftRow = (draft: GarageReconDraftRow[], id: string) =>
  draft.filter((d) => d.id !== id);

/** Trả hàng có sẵn về như trong hệ thống; ghi chú riêng vẫn giữ. */
export const resetDraftRow = (draft: GarageReconDraftRow[], id: string) =>
  draft.flatMap((d) => {
    if (d.id !== id) return [d];
    const { memo } = d.cells;
    return memo === undefined ? [] : [{ ...d, cells: { memo } }];
  });

export const isEmptyDraftRow = (row: GarageReconDraftRow) =>
  !row.caseCode &&
  !row.category &&
  !row.party &&
  !Object.keys(row.cells).length;
