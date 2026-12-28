import type * as React from "react";
import type {
  GarageCaseVoucherContext,
  GarageCaseVoucherDraft,
  GarageCaseVoucherErrors,
} from "../garageCaseVoucherDraft.helper";

/** Phần chung của form phiếu trong modal và trong drawer. */
export interface GarageVoucherFormBaseProps {
  context: GarageCaseVoucherContext;
  draft: GarageCaseVoucherDraft;
  onChange: (draft: GarageCaseVoucherDraft) => void;
  errors?: GarageCaseVoucherErrors;
  disabled?: boolean;
  /** Sửa phiếu: không đổi được Thu/Chi. */
  lockType?: boolean;
  /** Các ô chỉ đọc vì giá trị do nơi mở quyết định (vd. số tiền, ngày theo dòng sao kê). */
  lockedFields?: readonly (keyof GarageCaseVoucherDraft)[];
}

export interface GarageCaseVoucherFormProps extends Omit<
  GarageVoucherFormBaseProps,
  "lockType" | "lockedFields"
> {
  /** Lỗi API trả về khi lưu (luật nhập phiếu do API kiểm). */
  submitError?: string | null;
  /** Ô đối tượng có gợi ý danh bạ (module gắn vào); thay ô nhập tên mặc định. */
  partnerSlot?: React.ReactNode;
}
