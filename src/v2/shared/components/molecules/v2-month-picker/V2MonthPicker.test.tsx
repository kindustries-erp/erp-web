import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { V2MonthPicker } from "./V2MonthPicker";

const setup = (disabled = false) => {
  const onValueChange = vi.fn();
  render(
    <V2MonthPicker
      aria-label="Kỳ"
      value="2026-12"
      onValueChange={onValueChange}
      disabled={disabled}
    />,
  );
  return {
    onValueChange,
    trigger: screen.getByRole("button", { name: "Kỳ: Tháng 12/2026" }),
  };
};

describe("V2MonthPicker", () => {
  beforeEach(() => useV2LocaleStore.setState({ locale: "vi" }));

  it("mở lưới tháng, đổi năm rồi chọn: trả `yyyy-MM` và đóng", () => {
    const { onValueChange, trigger } = setup();
    fireEvent.click(trigger);
    expect(screen.queryByRole("button", { name: "Xóa lọc" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Năm trước" }));
    fireEvent.click(screen.getByRole("button", { name: "Tháng 2" }));
    expect(onValueChange).toHaveBeenCalledWith("2025-02");
    expect(screen.queryByRole("button", { name: "Tháng 2" })).toBeNull();
  });

  it("khóa thì không mở được", () => {
    const { trigger } = setup(true);
    expect(trigger).toBeDisabled();
  });
});
