import { describe, expect, it } from "vitest";
import { QUOTE_PAGE_CSS } from "./garageRepairQuotePrint.style";

describe("QUOTE_PAGE_CSS", () => {
  it("mở khóa chiều cao và phần tràn, chỉ khi in, để phiếu dài sang được trang 2", () => {
    const print = QUOTE_PAGE_CSS.slice(QUOTE_PAGE_CSS.indexOf("@media print"));
    expect(print).toContain("html, body");
    expect(print).toContain("height: auto !important");
    expect(print).toContain("overflow: visible !important");
    expect(QUOTE_PAGE_CSS).toMatch(/^@page \{ size: A4 portrait/);
  });
});
