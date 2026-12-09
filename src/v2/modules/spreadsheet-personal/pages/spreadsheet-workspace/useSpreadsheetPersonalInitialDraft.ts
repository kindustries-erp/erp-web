import * as React from "react";

import {
  readSpreadsheetDraft,
  spreadsheetDraftKey,
  type SpreadsheetDraft,
} from "@/v2/core/spreadsheet-core";
import {
  SPREADSHEET_PERSONAL_DRAFT_PREFIX,
  SPREADSHEET_PERSONAL_LEGACY_DRAFT_PREFIX,
} from "../../spreadsheetPersonal.config";

/**
 * Key nháp của tab và nháp khôi phục lúc mount. Nháp chỉ dùng khi khớp workbook trên URL
 * (hoặc URL chưa có id); có đọc dự phòng key trước khi đổi tên module.
 */
export function useSpreadsheetPersonalInitialDraft(
  urlId: string | null,
  instanceIndex?: number,
): { storageKey: string; initialDraft: SpreadsheetDraft | null } {
  const storageKey = spreadsheetDraftKey(
    SPREADSHEET_PERSONAL_DRAFT_PREFIX,
    instanceIndex,
  );
  const [initialDraft] = React.useState(() => {
    const draft = readSpreadsheetDraft(storageKey, [
      spreadsheetDraftKey(
        SPREADSHEET_PERSONAL_LEGACY_DRAFT_PREFIX,
        instanceIndex,
      ),
    ]);
    return draft && (!urlId || draft.workbookId === urlId) ? draft : null;
  });
  return { storageKey, initialDraft };
}
