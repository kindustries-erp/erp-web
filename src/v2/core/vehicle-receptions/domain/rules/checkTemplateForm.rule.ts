import {
  CheckResultType,
  CheckTemplateKind,
  type CheckResult,
  type CheckTemplate,
  type VehicleBodyType,
} from "../types/vehicleReception.types";

/** Khớp `TEMPLATE_CODE_PATTERN` của API. */
export const TEMPLATE_CODE_PATTERN = /^[A-Z0-9_]{1,50}$/;

export interface CheckTemplateFormValue {
  kind: CheckTemplateKind;
  parentId: string | null;
  code: string;
  name: string;
  resultType: CheckResultType;
  allowOtherNote: boolean;
  bodyTypes: VehicleBodyType[];
  defaultResult: CheckResult | null;
  requirePhotoWhenNg: boolean;
  isRequired: boolean;
  isActive: boolean;
}

/** Form trống cho dòng mới, hoặc nạp từ dòng đang sửa. */
export const toTemplateForm = (
  kind: CheckTemplateKind,
  parentId: string | null,
  row?: CheckTemplate | null,
): CheckTemplateFormValue => ({
  kind: row?.kind ?? kind,
  parentId: row?.parentId ?? parentId,
  code: row?.code ?? "",
  name: row?.name ?? "",
  resultType: row?.resultType ?? CheckResultType.OK_NG,
  allowOtherNote: row?.allowOtherNote ?? false,
  bodyTypes: row?.bodyTypes ?? [],
  defaultResult: row?.defaultResult ?? null,
  requirePhotoWhenNg: row?.requirePhotoWhenNg ?? false,
  isRequired: row?.isRequired ?? false,
  isActive: row?.isActive ?? true,
});

/** Mã sinh từ tên: bỏ dấu, in hoa, khoảng trắng thành `_`. */
export const suggestTemplateCode = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "D")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 50);

export const isTemplateFormValid = (f: CheckTemplateFormValue) =>
  !!f.name.trim() && TEMPLATE_CODE_PATTERN.test(f.code);

/**
 * Body API. Tạo mới gửi `kind`/`parentId`/`code`; sửa thì API cấm đổi 3 trường này.
 * Mỗi loại chỉ gửi trường của loại đó (API kiểm hình dạng cây).
 */
export const toTemplatePayload = (
  f: CheckTemplateFormValue,
  isCreate: boolean,
) => {
  const common = { name: f.name.trim(), isActive: f.isActive };
  const ident = isCreate
    ? {
        kind: f.kind,
        code: f.code,
        ...(f.parentId ? { parentId: f.parentId } : {}),
      }
    : {};
  switch (f.kind) {
    case CheckTemplateKind.SECTION:
      return {
        ...ident,
        ...common,
        resultType: f.resultType,
        allowOtherNote: f.allowOtherNote,
        bodyTypes: f.bodyTypes,
      };
    case CheckTemplateKind.ITEM:
      return {
        ...ident,
        ...common,
        bodyTypes: f.bodyTypes,
        requirePhotoWhenNg: f.requirePhotoWhenNg,
        ...(f.defaultResult ? { defaultResult: f.defaultResult } : {}),
      };
    default:
      return { ...ident, ...common, isRequired: f.isRequired };
  }
};

/** Đổi chỗ với dòng kề trên/dưới; trả danh sách id theo thứ tự mới, hoặc null nếu ở mép. */
export const moveInList = (ids: string[], id: string, delta: -1 | 1) => {
  const i = ids.indexOf(id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= ids.length) return null;
  const next = [...ids];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};
