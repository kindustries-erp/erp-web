import * as React from "react";
import type { CashflowImportPreview } from "../../api/dtos/cashflowImport.dto";
import { mergeImportFiles } from "./CashflowImportDrawer.helper";

const NONE: ReadonlySet<string> = new Set();

/** Tệp đang chọn, kết quả kiểm tra và các dòng nghi trùng người dùng vẫn muốn ghi. */
export function useCashflowImportDraft() {
  const [files, setFiles] = React.useState<File[]>([]);
  const [preview, setPreview] = React.useState<CashflowImportPreview | null>(
    null,
  );
  const [included, setIncluded] = React.useState(NONE);
  // Đổi tài khoản, đổi tệp hoặc mở lại drawer thì kết quả kiểm tra đang chờ không còn đúng.
  const revision = React.useRef(0);

  const discardPreview = React.useCallback(() => {
    revision.current += 1;
    setPreview(null);
    setIncluded(NONE);
  }, []);
  const clear = React.useCallback(() => {
    discardPreview();
    setFiles([]);
  }, [discardPreview]);
  /** Bắt đầu một lần kiểm tra; hàm trả về cho biết lần đó còn hiệu lực không. */
  const beginCheck = () => {
    discardPreview();
    const asked = revision.current;
    return () => asked === revision.current;
  };
  const addFiles = (accepted: File[]) => {
    discardPreview();
    setFiles((cur) => mergeImportFiles(cur, accepted));
  };
  const removeFile = (index: number) => {
    discardPreview();
    setFiles((cur) => cur.filter((_, i) => i !== index));
  };
  const toggleInclude = React.useCallback(
    (key: string) =>
      setIncluded((cur) => {
        const next = new Set(cur);
        if (!next.delete(key)) next.add(key);
        return next;
      }),
    [],
  );

  return {
    files,
    preview,
    setPreview,
    included,
    discardPreview,
    clear,
    beginCheck,
    addFiles,
    removeFile,
    toggleInclude,
  };
}
