import { describe, expect, it } from "vitest";
import { CompanyProfileFieldKey } from "../company-profile.enum";
import { validateCompanyProfileForm } from "./company-profile-form.rules";

describe("company-profile-form.rules", () => {
  it("yêu cầu companyName và kiểm tra email hợp lệ", () => {
    const errors = validateCompanyProfileForm({
      companyName: "   ",
      shortName: "GW",
      taxCode: "",
      address: "",
      mobiPhone: "",
      email: "invalid-email",
      note: "",
      logo: "",
      documentLogo: "",
      accountingRegime: "TT200" as const,
      purchaseAccrualAccountId: "",
      saleAccrualAccountId: "",
    });
    expect(errors[CompanyProfileFieldKey.COMPANY_NAME]).toBe(
      "v2.companyProfile.validation.companyNameRequired",
    );
    expect(errors[CompanyProfileFieldKey.EMAIL]).toBe(
      "v2.companyProfile.validation.emailInvalid",
    );
  });

  it("hai tài khoản chờ hóa đơn không được trùng nhau", () => {
    const form = {
      companyName: "Greenway Auto",
      shortName: "",
      taxCode: "",
      address: "",
      mobiPhone: "",
      email: "",
      note: "",
      logo: "",
      documentLogo: "",
      accountingRegime: "TT133" as const,
      purchaseAccrualAccountId: "a1",
      saleAccrualAccountId: "a1",
    };
    expect(
      validateCompanyProfileForm(form)[
        CompanyProfileFieldKey.SALE_ACCRUAL_ACCOUNT
      ],
    ).toBe("v2.companyProfile.validation.accrualAccountsSame");
    expect(
      validateCompanyProfileForm({ ...form, saleAccrualAccountId: "a2" }),
    ).toEqual({});
  });

  it("chấp nhận dữ liệu hợp lệ", () => {
    const errors = validateCompanyProfileForm({
      companyName: "Greenway Auto",
      shortName: "GREENWAY",
      taxCode: "0318334886",
      address: "HCM",
      mobiPhone: "0858646566",
      email: "info@greenwayauto.vn",
      note: "",
      logo: "",
      documentLogo: "",
      accountingRegime: "TT200" as const,
      purchaseAccrualAccountId: "",
      saleAccrualAccountId: "",
    });
    expect(errors).toEqual({});
  });
});
