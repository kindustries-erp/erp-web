export enum CompanyProfileFieldKey {
  COMPANY_NAME = "companyName",
  SHORT_NAME = "shortName",
  TAX_CODE = "taxCode",
  ADDRESS = "address",
  MOBI_PHONE = "mobiPhone",
  EMAIL = "email",
  NOTE = "note",
  /** Logo trên web */
  LOGO = "logo",
  /** Logo trên bản in, PDF, Excel */
  DOCUMENT_LOGO = "documentLogo",
  ACCOUNTING_REGIME = "accountingRegime",
  PURCHASE_ACCRUAL_ACCOUNT = "purchaseAccrualAccountId",
  SALE_ACCRUAL_ACCOUNT = "saleAccrualAccountId",
}

/** Hai trường logo tải ảnh lên được. */
export type CompanyLogoField =
  | CompanyProfileFieldKey.LOGO
  | CompanyProfileFieldKey.DOCUMENT_LOGO;
