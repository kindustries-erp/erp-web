import * as React from "react";
import type { AiReadSource } from "../aiHub.type";

/** Tệp chọn trên máy để AI đọc; `save` = lưu tệp vào chứng từ khi chứng từ được lưu. */
export interface AiLocalFile {
  id: string;
  file: File;
  save: boolean;
}

let fileSeq = 0;

/** Danh sách tệp tạm trên máy (không gửi lên server lưu trừ khi bật `save`). */
export function useAiAttachmentFiles() {
  const [files, setFiles] = React.useState<AiLocalFile[]>([]);

  const add = React.useCallback((picked: File[]) => {
    setFiles((current) => [
      ...current,
      ...picked.map((file) => ({
        id: `local-${++fileSeq}`,
        file,
        save: false,
      })),
    ]);
  }, []);

  const remove = React.useCallback((id: string) => {
    setFiles((current) => current.filter((item) => item.id !== id));
  }, []);

  const toggleSave = React.useCallback((id: string, save: boolean) => {
    setFiles((current) =>
      current.map((item) => (item.id === id ? { ...item, save } : item)),
    );
  }, []);

  /** Bỏ các tệp đã lưu vào chứng từ khỏi danh sách tạm. */
  const dropSaved = React.useCallback((ids: string[]) => {
    const done = new Set(ids);
    setFiles((current) => current.filter((item) => !done.has(item.id)));
  }, []);

  const sources: AiReadSource[] = React.useMemo(
    () =>
      files.map((item) => ({
        id: item.id,
        name: item.file.name,
        load: () => Promise.resolve(item.file),
      })),
    [files],
  );

  return { files, sources, add, remove, toggleSave, dropSaved };
}

export type AiAttachmentFilesState = ReturnType<typeof useAiAttachmentFiles>;
