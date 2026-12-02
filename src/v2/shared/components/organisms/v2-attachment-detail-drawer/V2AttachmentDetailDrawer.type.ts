import type { V2OwnerFile } from "@/v2/shared/files";
import type { V2FilePreviewFile } from "../v2-file-preview-panel";

export interface V2AttachmentDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  file: V2OwnerFile | null;
  previewFile: V2FilePreviewFile | null;
  loading?: boolean;
  previewLoading?: boolean;
  previewError?: string | null;
  onDownload?: () => void;
  /** Z-index cơ sở (truyền >= 500 khi mở từ bên trong V2Popover z-450) */
  baseZIndex?: number;
}
