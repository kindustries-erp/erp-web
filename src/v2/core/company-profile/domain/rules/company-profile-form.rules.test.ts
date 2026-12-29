import { describe, expect, it } from "vitest";
import { CompanyProfileFieldKey } from "../company-profile.enum";
import {
  MAX_COMPANY_LOGO_BYTES,
  resolveCompanyLogoUrl,
  validateCompanyLogoFile,
  validateCompanyProfileForm,
} from "./company-profile-form.rules";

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
      accountingRegime: "TT200" as const,
      purchaseAccrualAccountId: "",
      saleAccrualAccountId: "",
    });
    expect(errors).toEqual({});
  });

  it("kiểm tra loại file và dung lượng logo tối đa 5MB", () => {
    const badType = new File(["x"], "doc.pdf", { type: "application/pdf" });
    expect(validateCompanyLogoFile(badType)).toBe(
      "v2.companyProfile.validation.logoType",
    );

    const bigFile = new File(["x"], "big.png", { type: "image/png" });
    Object.defineProperty(bigFile, "size", {
      value: MAX_COMPANY_LOGO_BYTES + 1,
    });
    expect(validateCompanyLogoFile(bigFile)).toBe(
      "v2.companyProfile.validation.logoSize",
    );

    const okFile = new File(["x"], "logo.png", { type: "image/png" });
    expect(validateCompanyLogoFile(okFile)).toBeNull();
  });

  it("resolveCompanyLogoUrl ghép relative path với apiBaseUrl", () => {
    expect(
      resolveCompanyLogoUrl("/api/v1/files/abc", "http://localhost:10002/"),
    ).toBe("http://localhost:10002/api/v1/files/abc");
    expect(
      resolveCompanyLogoUrl(
        "https://cdn.example/logo.png",
        "http://localhost:10002",
      ),
    ).toBe("https://cdn.example/logo.png");
    expect(resolveCompanyLogoUrl("", "http://localhost:10002")).toBeUndefined();
  });
});
