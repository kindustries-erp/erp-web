import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2PaymentAllocationList } from "./V2PaymentAllocationList";
import { V2PaymentProgressCell } from "./V2PaymentProgressCell";
import { resolvePaymentProgress } from "./v2PaymentProgress.helper";

const fmt = (v: number) => `${v}đ`;

describe("resolvePaymentProgress", () => {
  it("phần trăm làm tròn xuống; còn lại null là chưa chốt", () => {
    expect(resolvePaymentProgress(3, 2, null)).toEqual({
      state: "open",
      rate: 66,
    });
    expect(resolvePaymentProgress(100, 100, 0)?.state).toBe("paid");
    expect(resolvePaymentProgress(100, 40, 60)?.state).toBe("partial");
    expect(resolvePaymentProgress(100, 0, 100)?.state).toBe("unpaid");
    expect(resolvePaymentProgress(0, 0, 0)).toBeNull();
  });
});

describe("V2PaymentProgressCell", () => {
  it("dòng chính là còn lại; dòng phụ đã thu kèm %, dòng cuối tổng", () => {
    render(
      <V2PaymentProgressCell
        total={3992000}
        paid={2000000}
        balance={1992000}
        formatMoney={fmt}
      />,
    );
    expect(screen.getByText("1992000đ")).toBeInTheDocument();
    expect(screen.getByText("Đã thu 2000000đ")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    expect(screen.getByText("Tổng 3992000đ")).toBeInTheDocument();
  });

  it("đủ thì hiện badge Đã đủ thay cho số 0", () => {
    render(
      <V2PaymentProgressCell
        total={100}
        paid={100}
        balance={0}
        formatMoney={fmt}
      />,
    );
    expect(screen.getByText("Đã đủ")).toBeInTheDocument();
    expect(screen.queryByText("0đ")).not.toBeInTheDocument();
  });

  it("chưa chốt còn lại: dòng chính là đã thu", () => {
    render(
      <V2PaymentProgressCell
        total={100}
        paid={0}
        balance={null}
        formatMoney={fmt}
      />,
    );
    expect(screen.getByText("Đã thu:")).toBeInTheDocument();
    expect(screen.getByText("0đ")).toBeInTheDocument();
  });

  it("không có số thì gạch ngang", () => {
    render(<V2PaymentProgressCell total={null} paid={0} balance={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("có details thì bấm mở popup và không lan click ra dòng", () => {
    const onRow = vi.fn();
    render(
      <div onClick={onRow}>
        <V2PaymentProgressCell
          total={100}
          paid={40}
          balance={60}
          formatMoney={fmt}
          details={<span>danh sách phiếu</span>}
        />
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Phiếu thu chi" }));
    expect(onRow).not.toHaveBeenCalled();
    expect(screen.getByText("danh sách phiếu")).toBeInTheDocument();
  });
});

describe("V2PaymentProgressCell totalFirst", () => {
  const view = (balance: number | null, props = {}) =>
    render(
      <V2PaymentProgressCell
        total={1000}
        paid={400}
        balance={balance}
        formatMoney={fmt}
        totalFirst
        {...props}
      />,
    ).container;

  it("tổng ở trên, còn lại ở dưới; không có đã thu hay %", () => {
    expect(view(600)).toHaveTextContent(/^1000đCòn 600đ$/);
    expect(screen.getByText("Còn 600đ")).toHaveClass("text-warning");
  });

  it("đã đủ và chưa chốt dùng chữ của nơi gọi", () => {
    const labels = { settledLabel: "Đã thu đủ", openLabel: "Chưa hoàn thành" };
    expect(view(0, labels)).toHaveTextContent(/^1000đĐã thu đủ$/);
    expect(screen.getByText("Đã thu đủ")).toHaveClass("text-success");
    expect(view(null, labels)).toHaveTextContent(/^1000đChưa hoàn thành$/);
    expect(view(null)).toHaveTextContent("Chưa chốt");
  });

  it("không có tổng lẫn còn lại thì chỉ hiện gạch ngang", () => {
    expect(view(null, { total: null })).toHaveTextContent(/^—$/);
  });

  it("có details thì vẫn bấm mở popup", () => {
    view(600, { details: <span>phiếu</span> });
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByText("phiếu")).toBeInTheDocument();
  });
});

describe("V2PaymentAllocationList", () => {
  it("liệt kê phiếu, cộng tổng; dòng có onOpen bấm được", () => {
    const onOpen = vi.fn();
    render(
      <V2PaymentAllocationList
        formatMoney={fmt}
        items={[
          {
            id: "1",
            code: "PT-1",
            date: "2026-12-15",
            amount: 2000000,
            onOpen,
          },
          {
            id: "2",
            code: "",
            sourceLabel: "Cấn trừ",
            date: null,
            amount: 500,
          },
        ]}
      />,
    );
    fireEvent.click(screen.getByText("PT-1"));
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Cấn trừ")).toBeInTheDocument();
    expect(screen.getByText("Cộng 2 phiếu")).toBeInTheDocument();
    expect(screen.getByText("2000500đ")).toBeInTheDocument();
  });

  it("rỗng và lỗi có thông báo", () => {
    const { rerender } = render(<V2PaymentAllocationList items={[]} />);
    expect(screen.getByText("Chưa có phiếu nào")).toBeInTheDocument();
    rerender(<V2PaymentAllocationList items={[]} isError />);
    expect(
      screen.getByText("Không tải được danh sách phiếu"),
    ).toBeInTheDocument();
  });
});
