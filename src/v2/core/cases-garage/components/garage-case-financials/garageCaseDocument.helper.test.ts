import { describe, expect, it } from "vitest";
import {
  settlementCategoryLabel,
  settlementSourceLabel,
} from "./garageCaseDocument.helper";
import { settlement } from "./mocks/garageCaseFinancials.fixture";

const t = (key: string) => key;

describe("garageCaseDocument.helper", () => {
  it("nguồn ghi nhận và loại khoản", () => {
    const key = (name: string) => `v2.garageCaseFinancials.source.${name}`;
    expect(
      settlementSourceLabel(
        settlement({ sourceChannel: "OFF_SYSTEM_MANUAL" }),
        t,
      ),
    ).toBe(key("manual"));
    expect(
      settlementSourceLabel(settlement({ cashflowVoucherId: "v1" }), t),
    ).toBe(key("cashBook"));
    expect(settlementSourceLabel(settlement(), t)).toBe(key("bank"));
    expect(
      settlementSourceLabel(settlement({ bankTransactionId: null }), t),
    ).toBe(key("system"));
    expect(settlementCategoryLabel("MA_LA", t)).toBe("MA_LA");
    expect(settlementCategoryLabel(null, t)).toBeNull();
  });
});
