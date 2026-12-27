import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { V2PeriodBar } from "./V2PeriodBar";
import { useV2PeriodBar } from "./V2PeriodBar.hook";

const NOW = new Date(2026, 11, 26);

describe("V2PeriodBar", () => {
  it("đổi đơn vị thì về kỳ hiện tại của đơn vị đó", async () => {
    const onValueChange = vi.fn();
    render(
      <V2PeriodBar value="2026-10" onValueChange={onValueChange} now={NOW} />,
    );
    expect(screen.getByText("Tháng 10/2026")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Quý" }));
    expect(onValueChange).toHaveBeenCalledWith("2026-Q4");
  });

  it("chọn một kỳ khác trong danh sách", async () => {
    const onValueChange = vi.fn();
    render(
      <V2PeriodBar value="2026-Q4" onValueChange={onValueChange} now={NOW} />,
    );
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(await screen.findByText("Quý 3/2026"));
    expect(onValueChange).toHaveBeenCalledWith("2026-Q3");
  });
});

describe("useV2PeriodBar", () => {
  beforeEach(() => window.history.replaceState(null, "", "/x"));

  it("đọc và ghi kỳ trên URL; giá trị lạ về tháng này", () => {
    window.history.replaceState(null, "", "/x?period=bay-ba");
    const { result } = renderHook(() => useV2PeriodBar());
    expect(result.current.period).toMatch(/^\d{4}-\d{2}$/);
    act(() => result.current.setPeriod("2025-Q2"));
    expect(result.current.period).toBe("2025-Q2");
    expect(result.current.range).toMatchObject({
      from: "2025-04-01",
      to: "2025-06-30",
    });
    expect(window.location.search).toContain("period=2025-Q2");
  });
});
