import { describe, expect, it } from "vitest";
import { GarageCaseDrawerSection } from "./CasesGarageDrawer.type";
import { buildGarageCaseDrawerTabs } from "./GarageCaseDrawer.tabs";

const t = (_key: string, fallback: string) => fallback;

describe("buildGarageCaseDrawerTabs", () => {
  it("có panel xuất hóa đơn thì thêm tab ngay sau Tài chính", () => {
    const tabs = buildGarageCaseDrawerTabs(t, {
      panels: { entry: "e", financials: "f", invoiceLines: "i" },
    });
    expect(tabs.map((tab) => tab.key)).toEqual([
      GarageCaseDrawerSection.DETAIL,
      GarageCaseDrawerSection.FINANCIALS,
      GarageCaseDrawerSection.INVOICE_LINES,
      GarageCaseDrawerSection.CUSTOMER,
      GarageCaseDrawerSection.HISTORY,
    ]);
    expect(tabs[2]).toMatchObject({ label: "Xuất hóa đơn", content: "i" });
  });

  it("không có panel xuất hóa đơn thì ẩn tab", () => {
    const tabs = buildGarageCaseDrawerTabs(t, { panels: { entry: "e" } });
    expect(tabs.map((tab) => tab.key)).not.toContain(
      GarageCaseDrawerSection.INVOICE_LINES,
    );
  });
});
