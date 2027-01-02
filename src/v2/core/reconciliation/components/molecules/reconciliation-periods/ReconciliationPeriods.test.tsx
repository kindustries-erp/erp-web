import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReconciliationPeriods } from "./ReconciliationPeriods";

vi.mock("@/v2/shared/utils/v2MonthFilter", async (load) => ({
  ...(await load<object>()),
  currentV2Month: () => "2027-01",
}));
const button = (name: RegExp | string) => screen.getByRole("button", { name });

describe("ReconciliationPeriods", () => {
  const onOpen = vi.fn();
  beforeEach(() => {
    onOpen.mockClear();
    render(<ReconciliationPeriods onOpen={onOpen} />);
  });

  it("bấm Tháng trước là mở ngay", () => {
    fireEvent.click(button(/Tháng trước/));
    expect(onOpen).toHaveBeenCalledWith({
      dateFrom: "2026-12-01",
      dateTo: "2026-12-31",
    });
  });

  it("Kỳ khác: theo tháng mở được ngay, tùy chỉnh thiếu ngày thì khóa nút Mở", () => {
    fireEvent.click(button(/Kỳ khác/));
    fireEvent.click(button("Mở"));
    expect(onOpen).toHaveBeenLastCalledWith({
      dateFrom: "2027-01-01",
      dateTo: "2027-01-31",
    });
    fireEvent.click(screen.getByRole("tab", { name: "Theo năm" }));
    fireEvent.click(button("Mở"));
    expect(onOpen).toHaveBeenLastCalledWith({
      dateFrom: "2027-01-01",
      dateTo: "2027-12-31",
    });
    fireEvent.click(screen.getByRole("tab", { name: "Tùy chỉnh" }));
    expect(button("Mở")).toBeDisabled();
  });
});
