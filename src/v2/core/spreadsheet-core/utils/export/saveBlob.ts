/** Tên file không chứa ký tự Windows cấm. */
export const safeFileName = (title: string, fallback = "Bang-tinh") =>
  (title.trim() || fallback).replace(/[\\/:*?"<>|]/g, "_");

/** Tải một file tạo sẵn trong trình duyệt. */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  // Thu hồi ngay có thể làm trình duyệt bỏ dở lượt tải.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
