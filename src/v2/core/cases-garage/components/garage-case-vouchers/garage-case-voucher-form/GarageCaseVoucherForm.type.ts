import type * as React from "react";
import type {
  GarageCaseVoucherContext,
  GarageCaseVoucherDraft,
  GarageCaseVoucherErrors,
} from "../garageCaseVoucherDraft.helper";
import type { GarageVoucherColumns } from "./GarageCaseVoucherForm.layout";

export interface GarageCaseVoucherFormProps {
  context: GarageCaseVoucherContext;
  draft: GarageCaseVoucherDraft;
  onChange: (draft: GarageCaseVoucherDraft) => void;
  errors?: GarageCaseVoucherErrors;
  /** Lỗi API trả về khi lưu (luật nhập phiếu do API kiểm). */
  submitError?: string | null;
  disabled?: boolean;
  /** Sửa phiếu: không đổi được Thu/Chi. */
  lockType?: boolean;
  /** Lập phiếu ngoài phiếu dịch vụ: hiện ô biển số. */
  showLicensePlate?: boolean;
  /** Ô chọn phiếu dịch vụ do module gắn vào (cần gọi API), hiện đầu nhóm "Đối tượng và xe". */
  caseSlot?: React.ReactNode;
  /** Ô đối tượng có gợi ý danh bạ (module gắn vào); thay ô nhập tên mặc định. */
  partnerSlot?: React.ReactNode;
  /** Nhóm Chuyển khoản & QR (module gắn vào), nằm sau "Đối tượng và xe"; không truyền thì không hiện nhóm. */
  transferSlot?: React.ReactNode;
  /** Nhóm Đính kèm (module gắn vào); không truyền thì không hiện nhóm. */
  attachmentSlot?: React.ReactNode;
  /** Số cột lưới: 2 (mặc định, modal) hoặc 4 (drawer). */
  columns?: GarageVoucherColumns;
  /** Cho tạo phiếu dự thu/dự chi (công tắc "Phiếu dự kiến"). */
  allowExpected?: boolean;
}
