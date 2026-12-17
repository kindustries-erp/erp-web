import type {
  GarageCaseAttributeDefOption,
  GarageCaseAttributeOption,
  GarageCaseConfigOptions,
  GarageCaseConfigPayload,
  GarageCaseCustomAttributes,
  GarageCaseDetail,
} from "../../cases";
import {
  findCaseCategory,
  isCaseClassificationLocked,
  isCaseDebtRuleLocked,
  normalizeCaseCategoryCode,
} from "../garage-cases-table/garageCaseClassification.helper";

const OJ = "OJ";

/** Phiếu có mã phân loại nhưng không khớp danh mục nào. */
export const GARAGE_UNMAPPED_CATEGORY = "__unmapped__";

export interface GarageCaseConfigDraft {
  /** Null là chưa phân loại. */
  categoryId: string | null;
  excludeFromReports: boolean;
  excludeFromDebt: boolean;
  internalNotes: string;
  /** Ghi chú sửa chữa in ở báo giá; thiếu là chưa nạp (không gửi). */
  completionNote?: string;
  /** Khóa là id định nghĩa; chuỗi rỗng là xóa. */
  attributes: GarageCaseCustomAttributes;
}

export function createGarageCaseConfigDraft(
  record: GarageCaseDetail,
  options: GarageCaseConfigOptions,
): GarageCaseConfigDraft {
  const category = findCaseCategory(record, options.categories);
  return {
    categoryId:
      category?.id ?? (record.classification ? GARAGE_UNMAPPED_CATEGORY : null),
    excludeFromReports: record.excludeFromReports,
    excludeFromDebt: record.excludeFromDebt,
    internalNotes: record.internalNotes ?? "",
    completionNote: record.completionNote ?? "",
    attributes: { ...record.customAttributes },
  };
}

/**
 * Cờ công nợ của xe ngoài (OJ) do API tính theo hóa đơn đầu ra, không sửa tay.
 * Đang đổi phân loại thì xét loại mới chọn.
 */
export function isDraftDebtRuleLocked(
  record: GarageCaseDetail,
  baseline: GarageCaseConfigDraft,
  draft: GarageCaseConfigDraft,
  options: GarageCaseConfigOptions,
): boolean {
  if (isCaseClassificationLocked(record)) return true;
  const unchanged = draft.categoryId === baseline.categoryId;
  if (unchanged && isCaseDebtRuleLocked(record)) return true;
  const category = options.categories.find((c) => c.id === draft.categoryId);
  return (
    category?.semanticKey === OJ ||
    normalizeCaseCategoryCode(category?.code) === OJ
  );
}

const attributeValue = (
  def: GarageCaseAttributeDefOption | undefined,
  raw: string | undefined,
) => {
  const value = (raw ?? "").trim();
  // Ô tick chưa từng lưu giống ô bỏ tick.
  if (def?.fieldType === "CHECKBOX" && !value) return "false";
  return value;
};

function changedAttributes(
  defs: readonly GarageCaseAttributeDefOption[],
  before: GarageCaseCustomAttributes,
  after: GarageCaseCustomAttributes,
) {
  const changed: Record<string, string> = {};
  for (const id of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const def = defs.find((item) => item.id === id);
    if (attributeValue(def, before[id]) !== attributeValue(def, after[id])) {
      changed[id] = (after[id] ?? "").trim();
    }
  }
  return changed;
}

/**
 * Body `PATCH :id/config` chỉ gồm trường người dùng đã đổi so với lúc bắt đầu sửa, để không ghi đè
 * thay đổi của người khác ở trường không đụng tới. Rỗng nghĩa là chưa đổi gì.
 */
export function buildGarageCaseConfigPayload(
  record: GarageCaseDetail,
  baseline: GarageCaseConfigDraft,
  draft: GarageCaseConfigDraft,
  options: GarageCaseConfigOptions,
): GarageCaseConfigPayload {
  const payload: GarageCaseConfigPayload = {};
  if (
    !isCaseClassificationLocked(record) &&
    draft.categoryId !== baseline.categoryId &&
    draft.categoryId !== GARAGE_UNMAPPED_CATEGORY
  ) {
    payload.categoryId = draft.categoryId;
    if (draft.categoryId === null) payload.classification = null;
  }
  if (draft.excludeFromReports !== baseline.excludeFromReports) {
    payload.excludeFromReports = draft.excludeFromReports;
  }
  if (
    draft.excludeFromDebt !== baseline.excludeFromDebt &&
    !isDraftDebtRuleLocked(record, baseline, draft, options)
  ) {
    payload.excludeFromDebt = draft.excludeFromDebt;
  }
  const notes = draft.internalNotes.trim();
  if (notes !== baseline.internalNotes.trim()) {
    payload.internalNotes = notes || null;
  }
  const completionNote = (draft.completionNote ?? "").trim();
  if (completionNote !== (baseline.completionNote ?? "").trim()) {
    payload.completionNote = completionNote || null;
  }
  const attributes = changedAttributes(
    options.attributeDefs,
    baseline.attributes,
    draft.attributes,
  );
  if (Object.keys(attributes).length) payload.customAttributes = attributes;
  return payload;
}

const parentOf = (
  def: GarageCaseAttributeDefOption,
  defs: readonly GarageCaseAttributeDefOption[],
) =>
  defs.find((item) => item.code === def.parentAttrCode && item.id !== def.id);

/** Lựa chọn hợp lệ theo giá trị cha; null là phải chọn cha trước. */
export function garageAttributeOptions(
  def: GarageCaseAttributeDefOption,
  defs: readonly GarageCaseAttributeDefOption[],
  values: GarageCaseCustomAttributes,
): GarageCaseAttributeOption[] | null {
  const parent = parentOf(def, defs);
  if (!parent) return def.options;
  const selected = values[parent.id];
  if (!selected) return null;
  return def.options.filter(
    (option) => !option.parentValue || option.parentValue === selected,
  );
}

/** Ghi một giá trị; giá trị con (kể cả cháu) không còn hợp lệ với cha mới thì xóa. */
export function setGarageDraftAttribute(
  defs: readonly GarageCaseAttributeDefOption[],
  values: GarageCaseCustomAttributes,
  id: string,
  value: string,
): GarageCaseCustomAttributes {
  const next = { ...values, [id]: value };
  const queue = [id];
  const seen = new Set(queue);
  while (queue.length) {
    const parentId = queue.shift();
    for (const child of defs) {
      if (seen.has(child.id) || parentOf(child, defs)?.id !== parentId) {
        continue;
      }
      seen.add(child.id);
      if (child.fieldType !== "SELECT" || !next[child.id]) continue;
      const allowed = garageAttributeOptions(child, defs, next);
      if (!allowed?.some((option) => option.value === next[child.id])) {
        next[child.id] = "";
        queue.push(child.id);
      }
    }
  }
  return next;
}
