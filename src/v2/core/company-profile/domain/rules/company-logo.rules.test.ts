import { describe, expect, it } from "vitest";
import { CompanyProfileFieldKey } from "../company-profile.enum";
import {
  MAX_COMPANY_LOGO_BYTES,
  resolveCompanyLogoUrl,
  resolveDocumentLogoUrl,
  validateCompanyLogoFile,
} from "./company-logo.rules";

const API = "http://localhost:10002";
const image = (type: string) => new File(["x"], "logo", { type });

describe("company-logo.rules", () => {
  it("kiểm tra loại file và dung lượng logo tối đa 5MB", () => {
    expect(validateCompanyLogoFile(image("application/pdf"))).toBe(
      "v2.companyProfile.validation.logoType",
    );
    const bigFile = image("image/png");
    Object.defineProperty(bigFile, "size", {
      value: MAX_COMPANY_LOGO_BYTES + 1,
    });
    expect(validateCompanyLogoFile(bigFile)).toBe(
      "v2.companyProfile.validation.logoSize",
    );
    expect(validateCompanyLogoFile(image("image/png"))).toBeNull();
  });

  it("logo chứng từ chỉ nhận PNG, JPG; logo web nhận thêm WEBP, SVG", () => {
    const { LOGO, DOCUMENT_LOGO } = CompanyProfileFieldKey;
    for (const type of ["image/webp", "image/svg+xml"]) {
      expect(validateCompanyLogoFile(image(type), LOGO)).toBeNull();
      expect(validateCompanyLogoFile(image(type), DOCUMENT_LOGO)).toBe(
        "v2.companyProfile.validation.documentLogoType",
      );
    }
    expect(
      validateCompanyLogoFile(image("image/jpeg"), DOCUMENT_LOGO),
    ).toBeNull();
  });

  it("resolveCompanyLogoUrl ghép relative path với apiBaseUrl", () => {
    expect(resolveCompanyLogoUrl("/api/v1/files/abc", `${API}/`)).toBe(
      `${API}/api/v1/files/abc`,
    );
    expect(resolveCompanyLogoUrl("https://cdn.example/logo.png", API)).toBe(
      "https://cdn.example/logo.png",
    );
    expect(resolveCompanyLogoUrl("", API)).toBeUndefined();
  });

  it("resolveDocumentLogoUrl: logo chứng từ trước, chưa có thì logo web", () => {
    expect(
      resolveDocumentLogoUrl({ logo: "/web", documentLogo: "/doc" }, API),
    ).toBe(`${API}/doc`);
    for (const documentLogo of [null, undefined, "  "]) {
      expect(resolveDocumentLogoUrl({ logo: "/web", documentLogo }, API)).toBe(
        `${API}/web`,
      );
    }
    expect(resolveDocumentLogoUrl({ logo: null }, API)).toBeUndefined();
    expect(resolveDocumentLogoUrl(undefined, API)).toBeUndefined();
  });
});
