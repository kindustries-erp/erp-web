/** Chế độ kế toán: chọn mẫu B01/B02/B03 (TT200 hoặc TT133). */
export type V2AccountingRegime = "TT200" | "TT133";

/** TT133 trước: là mặc định (khớp API `DEFAULT_ACCOUNTING_REGIME`). */
export const V2_ACCOUNTING_REGIMES: V2AccountingRegime[] = ["TT133", "TT200"];

export const V2_DEFAULT_ACCOUNTING_REGIME: V2AccountingRegime = "TT133";

/** Tài khoản gốc cho ô chọn TK treo; nơi dùng drawer nạp từ hệ thống tài khoản. */
export interface V2CompanyAccountOption {
  value: string;
  label: string;
}

export interface V2CompanyProfile {
  id: string;
  companyName: string;
  shortName: string | null;
  taxCode: string | null;
  address: string | null;
  mobiPhone: string | null;
  email: string | null;
  note: string | null;
  logo: string | null;
  /** Logo cho bản in, PDF, Excel; trống là dùng `logo` */
  documentLogo?: string | null;
  accountingRegime?: V2AccountingRegime;
  /** TK treo hàng mua chờ hóa đơn; null là dùng 335 */
  purchaseAccrualAccountId?: string | null;
  /** TK treo doanh thu chờ xuất hóa đơn; null là dùng 3387 */
  saleAccrualAccountId?: string | null;
  extraData?: Record<string, unknown>;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface V2UpdateCompanyProfilePayload {
  companyName?: string;
  shortName?: string | null;
  taxCode?: string | null;
  address?: string | null;
  mobiPhone?: string | null;
  email?: string | null;
  note?: string | null;
  logo?: string | null;
  documentLogo?: string | null;
  accountingRegime?: V2AccountingRegime;
  /** TK treo hàng mua chờ hóa đơn; null là dùng 335 */
  purchaseAccrualAccountId?: string | null;
  /** TK treo doanh thu chờ xuất hóa đơn; null là dùng 3387 */
  saleAccrualAccountId?: string | null;
  extraData?: Record<string, unknown>;
}

export interface V2UploadCompanyLogoResult {
  fileId: string;
  url: string;
}
