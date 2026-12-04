import {
  CheckResultType,
  type ChecklistDraft,
  type CheckTemplate,
  type CheckTemplateTree,
  type ReceptionCheckSection,
  type VehicleBodyType,
} from "../types/vehicleReception.types";

/** Dòng cấu hình áp dụng cho kiểu xe (khớp API): `bodyTypes` rỗng là mọi kiểu xe. */
export const appliesToBody = (row: CheckTemplate, bodyType: VehicleBodyType) =>
  row.isActive && (!row.bodyTypes.length || row.bodyTypes.includes(bodyType));

/**
 * Checklist tạm khi phiếu chưa lưu, dựng từ cấu hình theo kiểu xe.
 * `id` hạng mục là id dòng cấu hình; sau khi tạo phiếu, khớp lại theo `itemCode`.
 */
export const templatesToSections = (
  tree: CheckTemplateTree | undefined,
  bodyType: VehicleBodyType,
): ReceptionCheckSection[] =>
  (tree?.sections ?? [])
    .filter((s) => appliesToBody(s, bodyType))
    .map((s) => ({
      sectionCode: s.code,
      sectionName: s.name,
      resultType: s.resultType ?? CheckResultType.OK_NG,
      otherNote: null,
      items: s.items
        .filter((i) => appliesToBody(i, bodyType))
        .map((i) => ({
          id: i.id,
          itemId: i.id,
          itemCode: i.code,
          itemName: i.name,
          result: i.defaultResult,
          note: null,
          requirePhotoWhenNg: i.requirePhotoWhenNg,
          sortOrder: i.sortOrder,
          photoIds: [],
        })),
    }))
    .filter((s) => s.items.length > 0);

/** Giữ giá trị đã nhập khi danh sách hạng mục đổi (vd. đổi kiểu xe), bỏ mã không còn. */
export const carryDraft = (
  base: ChecklistDraft,
  prev: ChecklistDraft,
): ChecklistDraft => ({
  items: Object.fromEntries(
    Object.entries(base.items).map(([code, v]) => [
      code,
      prev.items[code] ?? v,
    ]),
  ),
  sectionNotes: prev.sectionNotes,
});

/** Map id hạng mục tạm (id cấu hình) → id dòng kiểm của phiếu vừa tạo, khớp theo mã. */
export const mapDraftItemIds = (
  draftSections: ReceptionCheckSection[],
  created: ReceptionCheckSection[],
): Record<string, string> => {
  const byCode = new Map(
    created.flatMap((s) => s.items.map((i) => [i.itemCode, i.id] as const)),
  );
  const out: Record<string, string> = {};
  for (const s of draftSections)
    for (const i of s.items) {
      const real = byCode.get(i.itemCode);
      if (real) out[i.id] = real;
    }
  return out;
};
