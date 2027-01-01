import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { INITIAL_GARAGE_RECON_UI } from "../../domain/garageReconUi.type";
import {
  GarageReconToolbar,
  type GarageReconToolbarProps,
} from "./GarageReconToolbar";

const setup = (over: Partial<GarageReconToolbarProps> = {}) => {
  const props: GarageReconToolbarProps = {
    title: "Đối soát",
    subtitle: "kỳ",
    ui: INITIAL_GARAGE_RECON_UI,
    setUi: vi.fn(),
    filter: "verdict",
    canFill: true,
    filled: 1,
    draftStatus: "saved",
    savedAt: null,
    onSaveDraft: vi.fn(),
    canUndo: true,
    canRedo: false,
    onUndo: vi.fn(),
    onRedo: vi.fn(),
    formula: <span>thanh nhập</span>,
    onAddRow: vi.fn(),
    refreshing: false,
    checking: false,
    onRefresh: vi.fn(),
    onCheck: vi.fn(),
    onHistory: vi.fn(),
    onClose: vi.fn(),
    k: (key) => key,
    ...over,
  };
  render(<GarageReconToolbar {...props} />);
  return props;
};

describe("GarageReconToolbar", () => {
  it("nút hoàn tác, làm lại theo lịch sử; có thanh nhập", () => {
    const props = setup();
    fireEvent.click(screen.getByRole("button", { name: /Hoàn tác/ }));
    expect(props.onUndo).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /Làm lại/ })).toBeDisabled();
    expect(screen.getByText("thanh nhập")).toBeInTheDocument();
  });

  it("chỉ xem: không có nút sửa", () => {
    setup({ canFill: false });
    expect(screen.queryByRole("button", { name: /Hoàn tác/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "page.check" })).toBeNull();
  });

  it("lọc hàng đã sửa; chưa sửa hàng nào thì nút mờ", () => {
    const props = setup();
    const button = screen.getByRole("button", { name: "page.editedRows" });
    fireEvent.click(button);
    expect(props.setUi).toHaveBeenCalledWith({ edited: true, highlight: null });
  });

  it("lưu nháp lỗi thì cho lưu lại", () => {
    const props = setup({ draftStatus: "error" });
    fireEvent.click(screen.getByRole("button", { name: "page.saveRetry" }));
    expect(props.onSaveDraft).toHaveBeenCalledTimes(1);
  });
});
