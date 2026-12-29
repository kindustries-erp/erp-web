import { describe, expect, it } from "vitest";
import { PRINT_PAGE_CSS } from "./garageCasePrint.style";
import { QUOTE_PAGE_CSS } from "./garageRepairQuotePrint.style";

describe("CSS trang in của phiếu dịch vụ", () => {
  it.each([
    ["Lợi nhuận dự kiến", PRINT_PAGE_CSS],
    ["Báo giá, Quyết toán lệnh", QUOTE_PAGE_CSS],
  ])(
    "%s: mở khóa chiều cao và phần tràn, chỉ khi in, để phiếu dài sang được trang 2",
    (_name, css) => {
      expect(css).toMatch(/^@page \{ size: A4 portrait/);
      const print = css.slice(css.indexOf("@media print"));
      expect(print).toContain("html, body");
      expect(print).toContain("height: auto !important");
      expect(print).toContain("overflow: visible !important");
    },
  );
});
