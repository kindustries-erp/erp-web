import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { emptyGoodsReceiptForm } from "@/v2/core/goods-receipts";
import { GoodsReceiptOrderCompare } from "./GoodsReceiptOrderCompare";

const t = (key: string, fallback?: string) => fallback ?? key;
const show = (totalAmount: string) =>
  render(
    <GoodsReceiptOrderCompare
      t={t}
      form={{
        ...emptyGoodsReceiptForm(),
        orderGoodsAmount: 1000000,
        orderReceivedAmount: 300000,
        totalAmount,
      }}
    />,
  );

describe("GoodsReceiptOrderCompare", () => {
  it("nhận một phần: nêu đủ các số và phần còn lại", () => {
    show("500000");
    expect(screen.getByText("Đã nhận ở phiếu khác: 300.000")).toBeTruthy();
    expect(screen.getByText("Còn chưa nhận: 200.000")).toBeTruthy();
  });

  it("cao hơn đơn mua thì báo phần chênh", () => {
    show("900000");
    expect(screen.getByText("Cao hơn đơn mua: 200.000")).toBeTruthy();
  });

  it("bằng đơn mua thì không hiện", () => {
    show("1000000");
    expect(screen.queryByTestId("receipt-order-compare")).toBeNull();
  });
});
