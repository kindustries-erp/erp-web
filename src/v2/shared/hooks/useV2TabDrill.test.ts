import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { parseV2TableQuery } from "@/v2/shared/utils/v2TableUrl";
import { useV2TabDrill } from "./useV2TabDrill";

const params = () => new URLSearchParams(window.location.search);

describe("useV2TabDrill", () => {
  beforeEach(() =>
    window.history.replaceState(
      null,
      "",
      "/x?tab=overview&period=2026-12&bank.q=cu&bank.page=3&bankAccount=a1",
    ),
  );

  it("mở tab đích với đúng bộ lọc mới, bỏ bộ lọc cũ, giữ kỳ", () => {
    const { result } = renderHook(() => useV2TabDrill());
    const before = result.current.resetKeyOf("bank");
    act(() =>
      result.current.drill(
        "bank",
        { dateRanges: { transDate: { from: "2026-12-01", to: "2026-12-31" } } },
        { bankAccount: null },
      ),
    );
    expect(params().get("tab")).toBe("bank");
    expect(params().get("period")).toBe("2026-12");
    expect(params().has("bankAccount")).toBe(false);
    expect(parseV2TableQuery(params(), "bank")).toEqual({
      dateRanges: { transDate: { from: "2026-12-01", to: "2026-12-31" } },
    });
    expect(result.current.resetKeyOf("bank")).not.toBe(before);
    expect(result.current.resetKeyOf("cash")).toBe(before);
  });
});
