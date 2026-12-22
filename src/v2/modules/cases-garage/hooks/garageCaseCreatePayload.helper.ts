import {
  buildGarageCaseConfigPayload,
  buildGarageCaseCreatePayload,
  type GarageCaseConfigDraft,
  type GarageCaseConfigOptions,
  type GarageCaseConfigPayload,
  type GarageCaseCreatePayload,
  type GarageCaseDetail,
  type GarageCaseEntryDraft,
} from "@/v2/core/cases-garage";

/** Bản ghi giả của phiếu ERP mới (chưa có trên server) để so cấu hình. */
const NATIVE_RECORD = {
  origin: "NATIVE",
  accountKey: null,
  classification: null,
} as unknown as GarageCaseDetail;
export const EMPTY_CONFIG: GarageCaseConfigDraft = {
  categoryId: null,
  excludeFromReports: false,
  excludeFromDebt: false,
  internalNotes: "",
  attributes: {},
};

/** Body tạo phiếu: mã tự nhập (nếu có) và phân loại để server cấp đúng tiền tố mã (OJ-PDV... cho xe ngoài). */
export function buildCreatePayload(active: {
  draft: GarageCaseEntryDraft;
  caseCode: string;
  config: GarageCaseConfigDraft;
  branchId?: string;
}): GarageCaseCreatePayload {
  const payload: GarageCaseCreatePayload = {
    ...buildGarageCaseCreatePayload(active.draft),
  };
  if (active.config.categoryId) payload.categoryId = active.config.categoryId;
  if (active.branchId) payload.branchId = active.branchId;
  const code = active.caseCode.trim();
  if (code) payload.caseCode = code;
  return payload;
}

export function buildCreateConfigPayload(
  config: GarageCaseConfigDraft,
  options: GarageCaseConfigOptions | undefined,
): GarageCaseConfigPayload {
  if (options) {
    return buildGarageCaseConfigPayload(
      NATIVE_RECORD,
      EMPTY_CONFIG,
      config,
      options,
    );
  }
  const payload: GarageCaseConfigPayload = {};
  if (config.categoryId !== null) payload.categoryId = config.categoryId;
  if (config.excludeFromReports) payload.excludeFromReports = true;
  if (config.excludeFromDebt) payload.excludeFromDebt = true;
  if (config.internalNotes.trim()) {
    payload.internalNotes = config.internalNotes.trim();
  }
  if (Object.keys(config.attributes).length > 0) {
    payload.customAttributes = config.attributes;
  }
  return payload;
}
