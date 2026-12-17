import * as React from "react";
import type {
  EmployeeImportOverrides,
  EmployeeImportPreviewDto,
} from "../api/dtos/employeeImport.dto";
import type { EmployeeImportRequest } from "../api/mutations/useEmployeeImportMutations";

/** Chờ sau lần sửa cuối rồi mới kiểm tra lại (gõ liên tục không gửi nhiều lần) */
export const IMPORT_AUTO_CHECK_DELAY_MS = 600;

interface AutoCheckInput {
  file: File | null;
  hasPreview: boolean;
  edits: EmployeeImportOverrides;
  dirty: boolean;
  check: (
    request: EmployeeImportRequest,
    options: { onSuccess: (res: EmployeeImportPreviewDto) => void },
  ) => void;
  onChecked: (
    res: EmployeeImportPreviewDto,
    sent: EmployeeImportOverrides,
  ) => void;
}

/**
 * Tự gửi dry-run kèm bản sửa sau mỗi lần sửa ô hoặc bỏ qua / hoàn tác (thay nút "Kiểm tra lại").
 * Chỉ nhận kết quả của lần gửi mới nhất để kết quả cũ về muộn không ghi đè.
 */
export function useEmployeeImportAutoCheck({
  file,
  hasPreview,
  edits,
  dirty,
  check,
  onChecked,
}: AutoCheckInput) {
  const latest = React.useRef(0);
  const checkRef = React.useRef(check);
  const onCheckedRef = React.useRef(onChecked);
  checkRef.current = check;
  onCheckedRef.current = onChecked;

  React.useEffect(() => {
    if (!file || !hasPreview || !dirty) return;
    const timer = window.setTimeout(() => {
      const id = ++latest.current;
      const sent = edits;
      checkRef.current(
        { file, overrides: sent },
        {
          onSuccess: (res) => {
            if (id === latest.current) onCheckedRef.current(res, sent);
          },
        },
      );
    }, IMPORT_AUTO_CHECK_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [file, hasPreview, edits, dirty]);
}
