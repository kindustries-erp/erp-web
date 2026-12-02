import type {
  V2FilePreviewFile,
  V2FilePreviewKind,
} from "./V2FilePreviewPanel.type";

const TEXT_EXTENSIONS = [".xml", ".json", ".txt", ".csv", ".log"];
const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"];
const EXCEL_EXTENSIONS = [".xlsx", ".xls"];
const DOCX_EXTENSIONS = [".docx"];

const EXCEL_MIMES = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
];
const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const hasExtension = (name: string, extensions: string[]) =>
  extensions.some((ext) => name.toLowerCase().endsWith(ext));

/** Chọn cách hiển thị theo loại tệp; ưu tiên mime type, rồi tới đuôi tệp */
export const resolvePreviewKind = (
  file: V2FilePreviewFile,
): V2FilePreviewKind => {
  const mime = (file.mimeType ?? "").toLowerCase();
  if (mime === "application/pdf" || hasExtension(file.name, [".pdf"])) {
    return file.url ? "pdf" : "unsupported";
  }
  if (mime.startsWith("image/") || hasExtension(file.name, IMAGE_EXTENSIONS)) {
    return file.url ? "image" : "unsupported";
  }
  if (EXCEL_MIMES.includes(mime) || hasExtension(file.name, EXCEL_EXTENSIONS)) {
    return file.url || file.fetchBlob ? "excel" : "unsupported";
  }
  if (mime === DOCX_MIME || hasExtension(file.name, DOCX_EXTENSIONS)) {
    return file.url || file.fetchBlob ? "word" : "unsupported";
  }
  if (
    mime.startsWith("text/") ||
    mime.includes("xml") ||
    mime.includes("json") ||
    hasExtension(file.name, TEXT_EXTENSIONS)
  ) {
    return file.text !== undefined ||
      Boolean(file.url) ||
      Boolean(file.fetchBlob)
      ? "text"
      : "unsupported";
  }
  return "unsupported";
};
