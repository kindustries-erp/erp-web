import type {
  GarageCaseConfigPayload,
  GarageCaseDetail,
  GarageCaseEntrySavePlan,
} from "../../cases";
import {
  buildGarageCaseHeaderPayload,
  createGarageCaseHeaderDraft,
  validateGarageCaseHeaderDraft,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "./garageCaseEntryHeader.helper";
import {
  activeGarageCaseLines,
  buildGarageCaseLinesPlan,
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

export function validateGarageCaseEntryDraft(
  draft: GarageCaseEntryDraft,
): GarageCaseEntryErrors | null {
  const header = validateGarageCaseHeaderDraft(draft.header);
  const lines = validateGarageCaseLineDrafts(draft.lines);
  return header.length || lines.length ? { header, lines } : null;
}
