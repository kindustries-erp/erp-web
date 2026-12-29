import { describe, expect, it } from "vitest";
import {
  mainTabOf,
  subTabOf,
  toInvoiceDetailTabKey,
} from "./invoiceDrawerTabs.rule";

describe("invoiceDrawerTabs.rule", () => {
  it.each([
    ["info", "detail", "lines"],
    ["items", "detail", "lines"],
    ["documents", "detail", "documents"],
    ["netoff", "detail", "linked"],
    ["accounting", "detail", "accounting"],
    ["partner", "partner", "lines"],
    ["partnerLines", "partner", "lines"],
    ["partnerDebt", "partner", "lines"],
    ["history", "history", "lines"],
  ] as const)("khóa %s mở %s / %s", (key, main, sub) => {
    expect(mainTabOf(key)).toBe(main);
    expect(subTabOf(key)).toBe(sub);
    expect(toInvoiceDetailTabKey(key)).toBe(key);
  });

  it("khóa lạ về tab Chi tiết", () => {
    expect(toInvoiceDetailTabKey("linkedDocs")).toBe("info");
    expect(toInvoiceDetailTabKey(undefined)).toBe("info");
  });
});
