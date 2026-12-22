import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InvoicePartnerDebtAnalysis } from "./InvoicePartnerDebtAnalysis";
import { partnerDebtFixture } from "./invoicePartnerDebt.fixture";

const tableOf = (name: string, index: number) => {
  fireEvent.click(
    screen.getAllByRole("button", { name: "Xem dạng bảng" })[index],
  );
  return within(screen.getByRole("table", { name }));
};

describe("InvoicePartnerDebtAnalysis", () => {
  it("bán ra: bốn thẻ tổng, tuổi nợ và ghi chú chỉ hiện khoản có số", () => {
    render(
      <InvoicePartnerDebtAnalysis data={partnerDebtFixture} direction="OUT" />,
    );
    expect(screen.getByText("Phải thu")).toBeInTheDocument();
    expect(screen.getByText("Đã thu")).toBeInTheDocument();
    expect(screen.getByText("62%")).toBeInTheDocument();
    expect(screen.getByTestId("debt-aging-agingOver90")).toHaveTextContent(
      "2.000.000",
    );
    expect(screen.getByText(/đến 20\/12\/2026/)).toBeInTheDocument();
    expect(screen.getByText(/1 HĐ điều chỉnh giảm/)).toHaveTextContent(
      "-1.000.000",
    );
    expect(screen.getByText(/2 HĐ thu vượt/)).toBeInTheDocument();
    expect(screen.queryByText(/vẫn đang gắn tiền/)).toBeNull();
  });

  it("mua vào đổi nhãn sang trả", () => {
    render(
      <InvoicePartnerDebtAnalysis data={partnerDebtFixture} direction="IN" />,
    );
    expect(screen.getByText("Phải trả")).toBeInTheDocument();
    expect(screen.getByText("Tỷ lệ trả theo tháng hóa đơn")).toBeVisible();
    expect(screen.getByText(/2 HĐ trả vượt/)).toBeInTheDocument();
    expect(screen.queryByText("Phải thu")).toBeNull();
  });

  it("bảng tháng đủ ba cột số; tháng không có hóa đơn không hiện tỷ lệ 0%", () => {
    render(
      <InvoicePartnerDebtAnalysis data={partnerDebtFixture} direction="OUT" />,
    );
    const trend = tableOf("Biến động theo tháng", 0);
    expect(trend.getAllByRole("row")).toHaveLength(4);
    expect(trend.getByText("11/2026")).toBeInTheDocument();
    expect(trend.getByText(/28\.000\.000/)).toBeInTheDocument();
    const rate = tableOf("Tỷ lệ thu theo tháng hóa đơn", 1);
    expect(rate.getByText("80,5%")).toBeInTheDocument();
    expect(rate.queryByText("11/2026")).toBeNull();
  });

  it("không có hóa đơn thì báo trống; không có ghi chú thì ẩn khối ghi chú", () => {
    const none = { count: 0, amount: 0 };
    const { rerender } = render(
      <InvoicePartnerDebtAnalysis
        direction="OUT"
        data={{
          ...partnerDebtFixture,
          notes: {
            unmatchedReduction: none,
            overCollected: none,
            inactiveInvoices: none,
            offsetImbalance: 0,
          },
        }}
      />,
    );
    expect(screen.queryByText("Cần xem lại")).toBeNull();
    rerender(
      <InvoicePartnerDebtAnalysis
        direction="OUT"
        data={{
          ...partnerDebtFixture,
          totals: { invoiceCount: 0, invoiced: 0, collected: 0, remaining: 0 },
          months: [],
        }}
      />,
    );
    expect(screen.getByText(/Chưa có hóa đơn nào/)).toBeInTheDocument();
  });
});
