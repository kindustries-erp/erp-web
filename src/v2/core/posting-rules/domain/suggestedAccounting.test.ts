import { describe, expect, it } from "vitest";
import { describeSuggestedAccounting } from "./suggestedAccounting";

const t = (_: string, fallback = "") => fallback;
const ref = (code: string) => ({ id: code, code, name: code });
const suggested = {
  debit: ref("156"),
  credit: ref("331"),
  vat: ref("133"),
  isFallback: false,
};

describe("describeSuggestedAccounting", () => {
  it("thuế đứng bên Nợ khi mua vào, bên Có khi bán ra", () => {
    expect(describeSuggestedAccounting(suggested, "IN", t)).toBe(
      "Nợ 156, 133 · Có 331",
    );
    expect(describeSuggestedAccounting(suggested, "OUT", t)).toBe(
      "Nợ 156 · Có 331, 133",
    );
  });

  it("ghi rõ mặc định và chưa cấu hình", () => {
    expect(
      describeSuggestedAccounting(
        { ...suggested, vat: null, isFallback: true },
        "IN",
        t,
      ),
    ).toBe("Nợ 156 · Có 331 (Mặc định)");
    expect(describeSuggestedAccounting(null, "IN", t)).toBe("Chưa cấu hình");
  });
});
