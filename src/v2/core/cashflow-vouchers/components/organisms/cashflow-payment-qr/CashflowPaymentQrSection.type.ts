import type { V2ComboboxOption } from "@/v2/shared/components/molecules/v2-combobox";
import type {
  TransferQrAccountOption,
  TransferQrCompanyInfo,
} from "@/v2/core/transfer-qr-core";
import type {
  CashflowVoucherQrFields,
  CashflowVoucherType,
} from "../../../domain/types/cashflowVoucher.types";

export interface CashflowQrChangeMeta {
  auto?: boolean;
}

/** Danh mục ngân hàng do module nạp (phân trang, tìm trên server). */
export interface CashflowQrBankCatalog {
  options: V2ComboboxOption[];
  loading?: boolean;
  onSearchChange?: (query: string) => void;
  onScrollBottom?: () => void;
  findBank?: (
    binOrCode?: string | null,
  ) => { code?: string; logoUrl?: string | null } | undefined;
}

export interface CashflowPaymentQrSectionProps {
  voucherType: CashflowVoucherType;
  /** Số tiền QR luôn bằng số tiền phiếu. */
  amount: number | null;
  value: CashflowVoucherQrFields;
  /**
   * Không truyền thì chỉ xem. `meta.auto` = thay đổi do section tự làm (điền tài khoản mặc định,
   * bỏ tài khoản lệch loại), không phải người dùng sửa; nơi gọi dùng để tính "đã sửa" của form.
   */
  onChange?: (
    next: CashflowVoucherQrFields,
    meta?: CashflowQrChangeMeta,
  ) => void;
  /** Phiếu chưa lưu: tự điền tài khoản mặc định, đổi loại thì bỏ tài khoản lệch loại. */
  isNew?: boolean;
  /** Nội dung CK khi phiếu chưa có nội dung riêng. */
  defaultContent: string;
  companyAccounts: readonly TransferQrAccountOption[];
  companyInfo?: TransferQrCompanyInfo;
  banks: CashflowQrBankCatalog;
}
