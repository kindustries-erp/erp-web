import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  SpreadsheetCellAlign,
  SpreadsheetCellFormat,
  SpreadsheetFreezeMode,
} from "../../../model";
import { SpreadsheetToolbar } from "./SpreadsheetToolbar";
import { SpreadsheetToolbarButton } from "./SpreadsheetToolbarButton";

const noop = () => {};
const baseProps = {
  canUndo: false,
  canRedo: false,
  hasFilter: false,
  freezeRow: 0,
  onUndo: noop,
  onRedo: noop,
  onApplyBorder: noop,
  onClearFormat: noop,
  onToggleFilter: noop,
  onFreeze: noop,
  onSortAsc: noop,
  onSortDesc: noop,
  onAddRow: noop,
  onAddCol: noop,
};

describe("SpreadsheetToolbarButton", () => {
  it("nút bật có aria-pressed=true, lớp nhấn primary và bo rounded-md", () => {
    render(<SpreadsheetToolbarButton label="Đậm" icon={<span />} active />);
    const btn = screen.getByRole("button", { name: "Đậm" });
    expect(btn).toHaveAttribute("aria-pressed", "true");
    expect(btn).toHaveAttribute("data-active", "true");
    expect(btn.className).toContain("text-primary");
    expect(btn.className).toContain("rounded-md");
  });

  it("nút lệnh thường không có aria-pressed", () => {
    render(<SpreadsheetToolbarButton label="Hoàn tác" icon={<span />} />);
    expect(
      screen.getByRole("button", { name: "Hoàn tác" }),
    ).not.toHaveAttribute("aria-pressed");
  });
});

describe("SpreadsheetToolbar", () => {
  it("đánh dấu đúng nút đang bật theo style của ô", () => {
    const onApplyStyle = vi.fn();
    render(
      <SpreadsheetToolbar
        {...baseProps}
        activeStyle={{ bold: true, align: SpreadsheetCellAlign.CENTER }}
        onApplyStyle={onApplyStyle}
      />,
    );
    const pressed = screen
      .getAllByRole("button")
      .filter((b) => b.getAttribute("aria-pressed") === "true");
    expect(pressed).toHaveLength(2);
    const notPressed = screen
      .getAllByRole("button")
      .filter((b) => b.getAttribute("aria-pressed") === "false");
    expect(notPressed.length).toBeGreaterThan(3);

    fireEvent.click(pressed[0]);
    expect(onApplyStyle).toHaveBeenCalledWith({ bold: false });
  });
});

describe("SpreadsheetToolbar comboboxes", () => {
  it("chọn định dạng số và cỡ chữ qua V2Combobox gọi onApplyStyle", () => {
    const onApplyStyle = vi.fn();
    render(
      <SpreadsheetToolbar
        {...baseProps}
        activeStyle={{}}
        onApplyStyle={onApplyStyle}
      />,
    );
    fireEvent.click(screen.getByRole("combobox", { name: "Định dạng" }));
    fireEvent.click(screen.getByRole("option", { name: /Tiền tệ VNĐ/ }));
    expect(onApplyStyle).toHaveBeenCalledWith({
      format: SpreadsheetCellFormat.CURRENCY_VND,
    });

    const sizeBox = screen.getByRole("combobox", { name: "Cỡ chữ" });
    expect(sizeBox).toHaveTextContent("12");
    fireEvent.click(sizeBox);
    fireEvent.click(screen.getByRole("option", { name: "18" }));
    expect(onApplyStyle).toHaveBeenCalledWith({ fontSize: 18 });
  });
  it("menu Cố định gọi onFreeze theo chế độ; nút sáng khi đang cố định", () => {
    const onFreeze = vi.fn();
    render(
      <SpreadsheetToolbar
        {...baseProps}
        freezeRow={1}
        onApplyStyle={noop}
        onFreeze={onFreeze}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Cố định dòng/cột" });
    expect(trigger).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(trigger);
    fireEvent.click(screen.getByText("Cố định đến ô đang chọn"));
    expect(onFreeze).toHaveBeenCalledWith(SpreadsheetFreezeMode.AT_SELECTION);
  });

  it("nút Gạch ngang bật/tắt strike", () => {
    const onApplyStyle = vi.fn();
    render(<SpreadsheetToolbar {...baseProps} onApplyStyle={onApplyStyle} />);
    fireEvent.click(screen.getByRole("button", { name: "Gạch ngang" }));
    expect(onApplyStyle).toHaveBeenCalledWith({ strike: true });
  });

  it("nút gộp ô: tắt khi chọn 1 ô, bật khi chọn nhiều ô; đang gộp thì thành Hủy gộp", () => {
    const onToggleMerge = vi.fn();
    const { rerender } = render(
      <SpreadsheetToolbar
        {...baseProps}
        onApplyStyle={noop}
        onToggleMerge={onToggleMerge}
      />,
    );
    expect(screen.getByRole("button", { name: "Gộp ô" })).toBeDisabled();
    rerender(
      <SpreadsheetToolbar
        {...baseProps}
        onApplyStyle={noop}
        canMerge
        onToggleMerge={onToggleMerge}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Gộp ô" }));
    expect(onToggleMerge).toHaveBeenCalledTimes(1);
    rerender(
      <SpreadsheetToolbar
        {...baseProps}
        onApplyStyle={noop}
        hasMerge
        onToggleMerge={onToggleMerge}
      />,
    );
    const unmerge = screen.getByRole("button", { name: "Hủy gộp ô" });
    expect(unmerge).toHaveAttribute("aria-pressed", "true");
  });
});
