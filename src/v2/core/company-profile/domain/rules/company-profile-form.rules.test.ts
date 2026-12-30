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
    });
    expect(errors[CompanyProfileFieldKey.COMPANY_NAME]).toBe(
      "v2.companyProfile.validation.companyNameRequired",
    );
    expect(errors[CompanyProfileFieldKey.EMAIL]).toBe(
      "v2.companyProfile.validation.emailInvalid",
    );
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
    });
    expect(errors).toEqual({});
  });
});
