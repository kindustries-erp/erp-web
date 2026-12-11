import {
  CheckResult,
  CheckResultType,
  type CheckDraftValue,
  type CheckTemplate,
  type ChecklistDraft,
  type ReceptionCheckSection,
  type ReceptionPhoto,
} from "../types/vehicleReception.types";
import { isProblemResult } from "./receptionStatus.rule";

/** Bản nháp checklist từ dữ liệu đã lưu của một lần kiểm. */
export const toChecklistDraft = (
  sections: ReceptionCheckSection[],
): ChecklistDraft => {
  const items: Record<string, CheckDraftValue> = {};
  const sectionNotes: Record<string, string> = {};
  for (const s of sections) {
    if (s.otherNote) sectionNotes[s.sectionCode] = s.otherNote;
    for (const i of s.items)
      items[i.itemCode] = { result: i.result, note: i.note ?? "" };
  }
  return { items, sectionNotes };
};

/**
 * Payload `PUT checks/:stage`: chỉ gửi hạng mục và ghi chú khối đã đổi.
 * Ghi chú khối bị xóa gửi chuỗi rỗng (API hiểu là xóa khóa).
 */
export const toSaveChecksPayload = (
  sections: ReceptionCheckSection[],
  draft: ChecklistDraft,
) => {
  const saved = toChecklistDraft(sections);
  const items = Object.entries(draft.items)
    .filter(([code, v]) => {
      const before = saved.items[code];
      return !!before && (before.result !== v.result || before.note !== v.note);
    })
    .map(([itemCode, v]) => ({
      itemCode,
      result: v.result,
      note: v.note.trim() || null,
    }));
  const codes = new Set([
    ...Object.keys(saved.sectionNotes),
    ...Object.keys(draft.sectionNotes),
  ]);
  const sectionNotes: Record<string, string> = {};
  for (const code of codes) {
    const next = (draft.sectionNotes[code] ?? "").trim();
    if (next !== (saved.sectionNotes[code] ?? "")) sectionNotes[code] = next;
  }
  return {
    items,
    sectionNotes: Object.keys(sectionNotes).length ? sectionNotes : undefined,
  };
};

export const isChecklistDirty = (
  sections: ReceptionCheckSection[],
  draft: ChecklistDraft,
) => {
  const p = toSaveChecksPayload(sections, draft);
  return p.items.length > 0 || !!p.sectionNotes;
};

export interface ChecklistStats {
  total: number;
  done: number;
  problems: number;
}

export const checklistStats = (
  sections: ReceptionCheckSection[],
  draft: ChecklistDraft,
): ChecklistStats => {
  const all = sections.flatMap((s) => s.items);
  const values = all.map((i) => draft.items[i.itemCode]?.result ?? null);
  return {
    total: all.length,
    done: values.filter((v) => v !== null).length,
    problems: values.filter(isProblemResult).length,
  };
};

export interface MissingPhotos {
  /** Góc bắt buộc theo Setting chưa có ảnh */
  angles: string[];
  /** Hạng mục NG bắt buộc ảnh mà chưa gắn ảnh */
  items: string[];
}

/** Kiểm trước khi Nhận xe, khớp rule của API (API vẫn kiểm lại). */
export const findMissingPhotos = (
  angles: CheckTemplate[],
  sections: ReceptionCheckSection[],
  photos: ReceptionPhoto[],
): MissingPhotos => {
  const shot = new Set(photos.map((p) => p.angle));
  const withPhoto = new Set(photos.map((p) => p.checkId).filter(Boolean));
  return {
    angles: angles
      .filter((a) => a.isRequired && a.isActive && !shot.has(a.code))
      .map((a) => a.name),
    items: sections
      .flatMap((s) => s.items)
      .filter(
        (i) =>
          i.requirePhotoWhenNg &&
          isProblemResult(i.result) &&
          !withPhoto.has(i.id),
      )
      .map((i) => i.itemName),
  };
};

/** Kết quả "tốt" của kiểu khối, dùng cho nút "Tất cả OK"; khối đánh dấu không có. */
export const positiveResult = (type: CheckResultType): CheckResult | null =>
  type === CheckResultType.OK_NG
    ? CheckResult.OK
    : type === CheckResultType.YES_NO
      ? CheckResult.YES
      : null;

/** Điền kết quả tốt cho các hạng mục chưa chọn của một khối (giữ hạng mục đã chọn). */
export const fillSectionPositive = (
  draft: ChecklistDraft,
  section: ReceptionCheckSection,
): ChecklistDraft => {
  const good = positiveResult(section.resultType);
  if (!good) return draft;
  const items = { ...draft.items };
  for (const i of section.items) {
    const cur = items[i.itemCode] ?? { result: null, note: "" };
    if (!cur.result) items[i.itemCode] = { ...cur, result: good };
  }
  return { ...draft, items };
};

/** Chiều cao ước lượng của khối (số dòng): tiêu đề + hạng mục + ô "Khác…". */
const sectionWeight = (s: ReceptionCheckSection) => s.items.length + 3;

/**
 * Xếp khối thành hàng 2 ô bằng đầu (như mẫu Excel): ghép cặp theo thứ tự;
 * khối lẻ cuối cùng xếp chồng vào ô thấp hơn của hàng trước để không hở.
 */
export const pairRows = (
  sections: ReceptionCheckSection[],
): ReceptionCheckSection[][][] => {
  const rows: ReceptionCheckSection[][][] = [];
  for (let i = 0; i < sections.length; i += 2)
    rows.push(sections.slice(i, i + 2).map((s) => [s]));
  const last = rows[rows.length - 1];
  const prev = rows[rows.length - 2];
  if (last?.length === 1 && prev?.length === 2) {
    const h = (cell: ReceptionCheckSection[]) =>
      cell.reduce((n, s) => n + sectionWeight(s), 0);
    prev[h(prev[0]) <= h(prev[1]) ? 0 : 1].push(last[0][0]);
    rows.pop();
  }
  return rows;
};
