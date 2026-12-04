import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../../receptionsGarage.locale";
import type { ReceptionActionsController } from "./ReceptionActions.hook";
import { ReceptionConfirmModals } from "./ReceptionConfirmModals";
import { ReceptionConfirm } from "./ReceptionDrawer.type";

const actions = (over: Partial<ReceptionActionsController> = {}) =>
  ({
    confirm: ReceptionConfirm.RECEIVE,
    reason: "",
    setReason: vi.fn(),
    missing: { angles: [], items: [] },
    run: vi.fn(),
    close: vi.fn(),
    running: false,
    ...over,
  }) as unknown as ReceptionActionsController;

const confirmBtn = (name: string) => screen.getByRole("button", { name });

describe("ReceptionConfirmModals", () => {
  it("nhận xe đủ ảnh: bấm xác nhận gọi run", () => {
    const a = actions();
    render(<ReceptionConfirmModals actions={a} receptionNo="TN-1" />);
    expect(screen.getByText("Xác nhận nhận xe")).toBeInTheDocument();
    fireEvent.click(confirmBtn("Nhận xe"));
    expect(a.run).toHaveBeenCalled();
  });

  it("thiếu ảnh bắt buộc: liệt kê và khóa nút nhận xe", () => {
    render(
      <ReceptionConfirmModals
        actions={actions({ missing: { angles: ["Đầu xe"], items: [] } })}
        receptionNo="TN-1"
      />,
    );
    expect(screen.getByText(/Đầu xe/)).toBeInTheDocument();
    expect(confirmBtn("Nhận xe")).toBeDisabled();
  });

  it("hủy phiếu bắt buộc nhập lý do", () => {
    const a = actions({ confirm: ReceptionConfirm.CANCEL });
    render(<ReceptionConfirmModals actions={a} receptionNo="TN-1" />);
    expect(confirmBtn("Hủy phiếu")).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Lý do hủy (bắt buộc)"), {
      target: { value: "Khách đổi ý" },
    });
    expect(a.setReason).toHaveBeenCalledWith("Khách đổi ý");
  });
});
