import { CompanyProfileFieldKey } from "../company-profile.enum";
import type { V2AccountingRegime } from "../entities/company-profile.entity";

export interface CompanyProfileFormValues {
  [CompanyProfileFieldKey.COMPANY_NAME]: string;
  [CompanyProfileFieldKey.SHORT_NAME]: string;
  [CompanyProfileFieldKey.TAX_CODE]: string;
  [CompanyProfileFieldKey.ADDRESS]: string;
  [CompanyProfileFieldKey.MOBI_PHONE]: string;
  [CompanyProfileFieldKey.EMAIL]: string;
  [CompanyProfileFieldKey.NOTE]: string;
  [CompanyProfileFieldKey.LOGO]: string;
  [CompanyProfileFieldKey.DOCUMENT_LOGO]: string;
  [CompanyProfileFieldKey.ACCOUNTING_REGIME]: V2AccountingRegime;
  /** Chuỗi rỗng là để mặc định */
  [CompanyProfileFieldKey.PURCHASE_ACCRUAL_ACCOUNT]: string;
  [CompanyProfileFieldKey.SALE_ACCRUAL_ACCOUNT]: string;
}

export type CompanyProfileFormErrors = Partial<
  Record<CompanyProfileFieldKey, string>
>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCompanyProfileForm(
  form: CompanyProfileFormValues,
): CompanyProfileFormErrors {
  const errors: CompanyProfileFormErrors = {};
  if (!form.companyName.trim()) {
    errors[CompanyProfileFieldKey.COMPANY_NAME] =
      "v2.companyProfile.validation.companyNameRequired";
  }
  if (form.shortName.trim().length > 100) {
    errors[CompanyProfileFieldKey.SHORT_NAME] =
      "v2.companyProfile.validation.shortNameMax";
  }
  const email = form.email.trim();
  if (email && !EMAIL_RE.test(email)) {
    errors[CompanyProfileFieldKey.EMAIL] =
      "v2.companyProfile.validation.emailInvalid";
  }
  const { purchaseAccrualAccountId, saleAccrualAccountId } = form;
  if (
    purchaseAccrualAccountId &&
    purchaseAccrualAccountId === saleAccrualAccountId
  ) {
    errors[CompanyProfileFieldKey.SALE_ACCRUAL_ACCOUNT] =
      "v2.companyProfile.validation.accrualAccountsSame";
  }
  return errors;
}
