import type * as React from "react";
import type { V2BranchOption } from "@/v2/shared/api/v2BranchOptionsApi";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import type {
  CashflowManualFieldError,
  CashflowManualForm,
} from "../cashflow-manual-drawer/CashflowManualDrawer.helper";

/** Form sao kê, sổ quỹ dùng chung cho tạo và sửa; đang sửa thì `locked` khóa các ô gốc. */
export interface CashflowVoucherFormProps {
  sourceType: CashflowSourceType;
  form: CashflowManualForm;
  onChange: (patch: Partial<CashflowManualForm>) => void;
  errorField?: CashflowManualFieldError | null;
  disabled?: boolean;
  /** Dòng đã lưu: loại, số tiền, ngày, tài khoản, mã giao dịch, tên và diễn giải là dữ liệu gốc. */
  locked?: boolean;
}

export interface CashflowVoucherFormMainProps extends CashflowVoucherFormProps {
  accountOptions: { value: string; label: string }[];
  branchOptions: V2BranchOption[];
  attachmentSlot: React.ReactNode;
}

export interface CashflowVoucherFormPartyProps extends CashflowVoucherFormProps {
  /** Mã QR, chỉ có ở sao kê ngân hàng. */
  qrSlot?: React.ReactNode;
}
