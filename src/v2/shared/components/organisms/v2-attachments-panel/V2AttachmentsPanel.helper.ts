import type {
  V2FilePolicy,
  V2OwnerFile,
  V2OwnerFilesApi,
} from "@/v2/shared/files";
import type { V2FilePreviewFile } from "../v2-file-preview-panel";

type Translate = (key: string, fallback?: string) => string;

const STATIC_MIME_LABELS: Record<string, string> = {
  "application/pdf": "PDF",
  "application/xml": "XML",
  "text/xml": "XML",
  "application/json": "JSON",
  "text/csv": "CSV",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
    "Excel (XLSX)",
  "application/vnd.ms-excel": "Excel (XLS)",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "Word (DOCX)",
  "application/msword": "Word (DOC)",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation":
    "PowerPoint (PPTX)",
  "application/vnd.ms-powerpoint": "PowerPoint (PPT)",
};

/** Chuẩn hóa MIME type thành tên định dạng dễ hiểu cho người dùng cuối */
export function formatMimeTypeLabel(
  mimeType?: string | null,
  t?: Translate,
): string {
  const raw = mimeType?.trim();
  if (!raw) return "—";
  const lower = raw.toLowerCase();
  if (STATIC_MIME_LABELS[lower]) return STATIC_MIME_LABELS[lower];

  if (lower === "text/plain") {
    return t ? t("v2.attachmentsPanel.mimeTypes.text") : "Văn bản (TXT)";
  }
  if (lower === "application/zip" || lower === "application/x-zip-compressed") {
    return t ? t("v2.attachmentsPanel.mimeTypes.zip") : "Tệp nén (ZIP)";
  }
  if (
    lower === "application/x-rar-compressed" ||
    lower === "application/vnd.rar"
  ) {
    return t ? t("v2.attachmentsPanel.mimeTypes.rar") : "Tệp nén (RAR)";
  }
  if (lower === "application/x-7z-compressed") {
    return t ? t("v2.attachmentsPanel.mimeTypes.sevenZ") : "Tệp nén (7Z)";
  }
  if (lower.startsWith("image/")) {
    const ext = lower.slice("image/".length).split("+")[0].toUpperCase();
    return t
      ? t("v2.attachmentsPanel.mimeTypes.image", "Ảnh {{ext}}").replace(
          "{{ext}}",
          ext,
        )
      : `Ảnh ${ext}`;
  }
  return raw;
}

/** Dung lượng dạng đọc được, ví dụ `1.5 MB`. 0 hoặc không hợp lệ nghĩa là chưa biết (dữ liệu cũ) nên hiện "—" */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Chuyển policy của server sang tham số `accept` của V2FileUpload */
export function policyToUploadProps(policy: V2FilePolicy | null) {
  if (!policy) return {};
  return {
    accept: policy.allowedExtensions.map((ext) => `.${ext}`),
    maxSizeBytes: policy.maxFileBytes,
    maxFiles: policy.maxFilesPerRequest,
  };
}

/** Tải signed URL xem trước và ánh xạ sang cấu trúc V2FilePreviewFile */
export async function fetchV2PreviewFile(
  api: V2OwnerFilesApi,
  item: V2OwnerFile,
): Promise<V2FilePreviewFile> {
  const { url } = await api.downloadUrl(item.id, true);
  return {
    name: item.fileName,
    mimeType: item.mimeType ?? undefined,
    url,
    fetchBlob: api.downloadBlob ? () => api.downloadBlob!(item.id) : undefined,
  };
}
