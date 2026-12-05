import type {
  GarageCaseConfigPayload,
  GarageCaseCreatePayload,
  GarageCaseDetail,
  GarageCaseEntrySavePlan,
} from "../../cases";
import {
  buildGarageCaseCreateHeader,
  buildGarageCaseHeaderPayload,
  createEmptyGarageCaseHeaderDraft,
  createGarageCaseHeaderDraft,
  validateGarageCaseHeaderDraft,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "./garageCaseEntryHeader.helper";
import {
  activeGarageCaseLines,
  buildGarageCaseLinePayload,
  buildGarageCaseLinesPlan,
  createNewGarageCaseLineDraft,
  isBlankGarageCaseLine,
  createGarageCaseLineDraft,
  validateGarageCaseLineDrafts,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";

/** Bản nháp nhập liệu của một phiếu: đầu phiếu và bảng hạng mục. */
export interface GarageCaseEntryDraft {
  header: GarageCaseHeaderDraft;
  lines: GarageCaseEntryLineDraft[];
}

export interface GarageCaseEntryErrors {
  header: GarageCaseHeaderKey[];
  /** Khóa dòng sai. */
  lines: string[];
}

export function createGarageCaseEntryDraft(
  record: GarageCaseDetail,
): GarageCaseEntryDraft {
  return {
    header: createGarageCaseHeaderDraft(record),
    lines: activeGarageCaseLines(record.services).map(
      createGarageCaseLineDraft,
    ),
  };
}

/** Những gì cần gửi khi lưu; `config` là phần cấu hình ERP ở cột phải (nếu có đổi). */
export function buildGarageCaseEntrySavePlan(
  record: GarageCaseDetail,
  draft: GarageCaseEntryDraft,
  config?: GarageCaseConfigPayload,
): GarageCaseEntrySavePlan {
  return {
    header: buildGarageCaseHeaderPayload(record, draft.header),
    ...buildGarageCaseLinesPlan(record.services, draft.lines),
    config: config && Object.keys(config).length ? config : undefined,
  };
}

export const isGarageCaseEntryPlanEmpty = (plan: GarageCaseEntrySavePlan) =>
  !plan.header &&
  !plan.config &&
  plan.removedLineIds.length === 0 &&
  plan.changedLines.length === 0 &&
  plan.addedLines.length === 0;

/** Bản nháp phiếu mới: đầu phiếu (có thể điền sẵn, ví dụ từ phiếu tiếp nhận) và một dòng trống để nhập ngay. */
export function createNewGarageCaseEntryDraft(
  prefill: Partial<Record<GarageCaseHeaderKey, unknown>> = {},
): GarageCaseEntryDraft {
  return {
    header: createEmptyGarageCaseHeaderDraft(prefill),
    lines: [createNewGarageCaseLineDraft(0)],
  };
}

/** Body tạo phiếu: đầu phiếu (bỏ ô trống) và hạng mục (bỏ dòng trống) đánh số từ 1. */
export function buildGarageCaseCreatePayload(
  draft: GarageCaseEntryDraft,
): GarageCaseCreatePayload {
  const payload: GarageCaseCreatePayload = buildGarageCaseCreateHeader(
    draft.header,
  );
  const lines = draft.lines.filter((line) => !isBlankGarageCaseLine(line));
  if (lines.length)
    payload.services = lines.map((line, i) =>
      buildGarageCaseLinePayload(line, i + 1),
    );
  return payload;
}

/** `record` cho biết nguồn phiếu (SĐT bắt buộc với phiếu nhập ở ERP). */
export function validateGarageCaseEntryDraft(
  draft: GarageCaseEntryDraft,
  record?: Pick<GarageCaseDetail, "origin">,
): GarageCaseEntryErrors | null {
  const header = validateGarageCaseHeaderDraft(draft.header, record);
  const lines = validateGarageCaseLineDrafts(draft.lines);
  return header.length || lines.length ? { header, lines } : null;
}
