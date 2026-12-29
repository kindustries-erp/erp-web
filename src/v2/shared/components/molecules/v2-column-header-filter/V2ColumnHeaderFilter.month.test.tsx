import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import { open, renderFilter } from "./V2ColumnHeaderFilter.fixture";

const setup = (dateRange?: { from?: string; to?: string }) => {
  const props = renderFilter({
    valueType: ColumnValueType.DATE,
    monthOnly: true,
    dateRange,
  });
  open();
  return props;
};
const button = (name: string) => screen.getByRole("button", { name });

describe("V2ColumnHeaderFilter chọn theo tháng", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-01-15T05:00:00Z"));
    useV2LocaleStore.setState({ locale: "vi" });
  });
  afterEach(() => vi.useRealTimers());

  it("không còn ô từ ngày, đến ngày và chọn nhanh theo ngày", () => {
    setup();
    expect(screen.queryByText("Từ ngày")).toBeNull();
    expect(screen.queryByText("Đến ngày")).toBeNull();
    expect(screen.queryByText("Hôm nay")).toBeNull();
    expect(screen.getByText("2027")).toBeInTheDocument();
  });

  it("đổi năm rồi chọn tháng: gửi trọn tháng (kể cả năm nhuận) và đóng popup", () => {
    const props = setup({ from: "2027-01-01", to: "2027-01-31" });
    for (let i = 0; i < 3; i++) fireEvent.click(button("Năm trước"));
    expect(props.onDateRangeChange).not.toHaveBeenCalled();
    fireEvent.click(button("Tháng 2"));
    expect(props.onDateRangeChange).toHaveBeenCalledWith({
      from: "2024-02-01",
      to: "2024-02-29",
    });
    expect(screen.queryByText("2024")).toBeNull();
  });

  it("Tháng trước vào tháng 1 thì lùi sang tháng 12 năm trước", () => {
    const props = setup();
    fireEvent.click(button("Tháng trước"));
    expect(props.onDateRangeChange).toHaveBeenCalledWith({
      from: "2026-12-01",
      to: "2026-12-31",
    });
  });

  it("mở ở năm đang lọc và đánh dấu đúng tháng", () => {
    setup({ from: "2025-11-01", to: "2025-11-30" });
    expect(screen.getByText("2025")).toBeInTheDocument();
    expect(button("Tháng 11")).toHaveAttribute("aria-pressed", "true");
    expect(button("Tháng 10")).toHaveAttribute("aria-pressed", "false");
  });

  it("khoảng cũ không trọn tháng: không đánh dấu tháng nào, vẫn xóa được", () => {
    const props = setup({ from: "2026-12-05", to: "2026-12-10" });
    expect(button("Tháng 12")).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button("Xóa bộ lọc"));
    expect(props.onDateRangeChange).toHaveBeenCalledWith(null);
  });
});
