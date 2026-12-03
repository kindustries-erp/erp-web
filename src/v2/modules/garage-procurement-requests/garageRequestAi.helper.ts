import type { AiLinesApplyMode, AiReadLine } from "@/v2/core/ai-hub";
import {
  emptyProcurementLine,
  type ProcurementLineFormValue,
} from "@/v2/core/procurement";
import type { V2OwnerFile } from "@/v2/shared/files";

/** Nhóm hàng garage (khớp `GARAGE_ITEM_TYPES` của API items-garage). */
export const GARAGE_ITEM_TYPES = [
  "VF",
  "PT",
  "VT",
  "DV",
  "CK",
  "CCDC",
  "HC",
] as const;

/** Đường dẫn file đính kèm của một đề nghị mua garage. */
export const garagePrAttachmentsPath = (id: string): string =>
  `/api/v2/procurement-requests-garage/${id}/attachments`;

const AI_READABLE_MIME = /^(image\/(jpeg|png|webp)|application\/pdf)$/i;
const AI_READABLE_EXT = /\.(jpe?g|png|webp|pdf)$/i;

/** Tệp đã đính kèm mà AI đọc được (ảnh JPG/PNG/WEBP hoặc PDF). */
export const isAiReadableFile = (file: V2OwnerFile): boolean =>
  AI_READABLE_MIME.test(file.mimeType ?? "") ||
  AI_READABLE_EXT.test(file.fileName);

/** Dòng đã có nội dung (bỏ qua dòng trống mặc định của form). */
export const isFilledLine = (line: ProcurementLineFormValue): boolean =>
  Boolean(line.itemName.trim() || line.itemCode.trim());

/** Dòng AI -> dòng form đề nghị. Đơn vị tính ghi vào Ghi chú. */
export function toRequestFormLine(
  line: AiReadLine,
  unitNote: (unit: string) => string,
): ProcurementLineFormValue {
  return {
    ...emptyProcurementLine(),
    lineType: line.lineType,
    itemCode: line.itemCode,
    itemName: line.itemName,
    description: line.unit?.trim() ? unitNote(line.unit.trim()) : "",
    qty: String(line.qty),
    price: line.estUnitPrice === null ? "" : String(line.estUnitPrice),
  };
}

/** Thay toàn bộ, hoặc nối sau các dòng đã có nội dung. */
export function applyAiLinesToForm(
  current: ProcurementLineFormValue[],
  incoming: AiReadLine[],
  mode: AiLinesApplyMode,
  unitNote: (unit: string) => string,
): ProcurementLineFormValue[] {
  const mapped = incoming.map((line) => toRequestFormLine(line, unitNote));
  return mode === "replace"
    ? mapped
    : [...current.filter(isFilledLine), ...mapped];
}
