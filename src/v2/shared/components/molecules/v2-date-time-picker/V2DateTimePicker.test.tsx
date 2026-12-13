import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2DateTimePicker } from "./V2DateTimePicker";

describe("V2DateTimePicker", () => {
  it("hiện 1 field duy nhất dd/MM/yyyy HH:mm; mở popover có lịch, vạch chia dọc và cột giờ/phút", () => {
    const onValueChange = vi.fn();
    render(
      <V2DateTimePicker
        aria-label="Bắt đầu lúc"
        value="2026-11-24T08:30"
        onValueChange={onValueChange}
        clearable
      />,
    );
    const trigger = screen.getByRole("button", { name: "Bắt đầu lúc" });
    expect(trigger).toHaveTextContent("24/11/2026 08:30");
    fireEvent.click(trigger);
    expect(screen.getByTestId("v2-date-time-divider")).toBeInTheDocument();
    expect(screen.getByRole("listbox", { name: "Giờ" })).toBeInTheDocument();
    fireEvent.click(
      within(screen.getByRole("listbox", { name: "Phút" })).getByRole(
        "option",
        { name: "15" },
      ),
    );
    expect(onValueChange).toHaveBeenCalledWith("2026-11-24T08:15");
    fireEvent.click(screen.getByRole("button", { name: "Xóa ngày giờ" }));
    expect(onValueChange).toHaveBeenLastCalledWith("");
  });

  it("nút chọn nhanh trả thời điểm lùi tương ứng", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 24, 10, 0));
    const onValueChange = vi.fn();
    render(
      <V2DateTimePicker
        aria-label="Bắt đầu lúc"
        value=""
        onValueChange={onValueChange}
        quickMinutesAgo={[0, 30, 60]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "30 phút trước" }));
    expect(onValueChange).toHaveBeenLastCalledWith("2026-11-24T09:30");
    fireEvent.click(screen.getByRole("button", { name: "1 giờ trước" }));
    expect(onValueChange).toHaveBeenLastCalledWith("2026-11-24T09:00");
    fireEvent.click(screen.getByRole("button", { name: "Bây giờ" }));
    expect(onValueChange).toHaveBeenLastCalledWith("2026-11-24T10:00");
    vi.useRealTimers();
  });

  it("noFuture: hôm nay khóa giờ sau hiện tại, ngày trước thì không", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 24, 10, 0));
    const { rerender } = render(
      <V2DateTimePicker
        aria-label="Bắt đầu lúc"
        value="2026-11-24T08:30"
        onValueChange={vi.fn()}
        noFuture
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu lúc" }));
    const hours = () => within(screen.getByRole("listbox", { name: "Giờ" }));
    expect(hours().getByRole("option", { name: "11" })).toBeDisabled();
    rerender(
      <V2DateTimePicker
        aria-label="Bắt đầu lúc"
        value="2026-11-23T08:30"
        onValueChange={vi.fn()}
        noFuture
      />,
    );
    expect(hours().getByRole("option", { name: "11" })).toBeEnabled();
    vi.useRealTimers();
  });
});
