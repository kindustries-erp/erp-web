import * as React from "react";

/**
 * Tệp chọn khi tạo đề nghị: giữ ở client, tải lên sau khi đề nghị đã có id.
 * Mỗi lần mở drawer bắt đầu với danh sách trống.
 */
export function useProcurementRequestPendingFiles(open: boolean) {
  const [files, setFiles] = React.useState<File[]>([]);
  const [category, setCategory] = React.useState<string>();

  React.useEffect(() => {
    if (!open) return;
    setFiles([]);
    setCategory(undefined);
  }, [open]);

  const add = React.useCallback(
    (next: File[]) => setFiles((prev) => [...prev, ...next]),
    [],
  );
  const remove = React.useCallback(
    (index: number) => setFiles((prev) => prev.filter((_, i) => i !== index)),
    [],
  );

  return { files, add, remove, category, setCategory };
}
