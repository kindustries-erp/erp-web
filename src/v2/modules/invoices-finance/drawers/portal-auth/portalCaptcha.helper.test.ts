import { describe, expect, it, vi } from "vitest";

vi.mock("@/v2/core/invoices", () => ({
  solveGdtSvgCaptcha: (svg: string) => (svg.includes("A") ? "A1B2" : ""),
}));

import {
  buildPortalCaptchaView,
  formatCaptchaImage,
} from "./portalCaptcha.helper";

describe("portalCaptcha.helper", () => {
  it("đổi SVG, base64 và data URL thành ảnh hiển thị được", () => {
    expect(formatCaptchaImage("<svg>A</svg>")).toBe(
      `data:image/svg+xml;utf8,${encodeURIComponent("<svg>A</svg>")}`,
    );
    expect(formatCaptchaImage("iVBOR")).toBe("data:image/png;base64,iVBOR");
    expect(formatCaptchaImage("data:image/png;base64,x")).toBe(
      "data:image/png;base64,x",
    );
  });

  it("không có khóa thì trả null; có SVG thì tự giải chữ", () => {
    expect(buildPortalCaptchaView(undefined)).toBeNull();
    expect(buildPortalCaptchaView({ key: "", content: "<svg/>" })).toBeNull();
    expect(
      buildPortalCaptchaView({ key: "k", content: "<svg>A</svg>" }),
    ).toMatchObject({ key: "k", autoText: "A1B2" });
    expect(
      buildPortalCaptchaView({ key: "k", content: "iVBOR" })?.autoText,
    ).toBe("");
  });
});
