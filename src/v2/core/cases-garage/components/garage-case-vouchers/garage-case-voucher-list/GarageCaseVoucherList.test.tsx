import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import { garageCaseVoucher as v } from "../mocks/garageCaseVouchers.fixture";
import { GarageCaseVoucherList } from "./GarageCaseVoucherList";

const money = (text: string) =>
  screen.getAllByText((_, el) => el?.textContent?.replace(/\s/g, "") === text);

describe("GarageCaseVoucherList", () => {
  it("hiện tổng đã thu, đã chi, còn phải thu và từng phiếu", () => {
    render(
      <GarageCaseVoucherList
        items={[
          v({ id: "1", voucherCode: "PT-01", amount: 3_000_000 }),
          v({
            id: "2",
            voucherCode: "PC-01",
            voucherType: "PAYMENT",
            amount: 1_000_000,
            payerType: null,
          }),
        ]}
        outstanding={2_000_000}
        actions={<button type="button">Tạo</button>}
      />,
    );
    expect(screen.getByText("Đã thu")).toBeInTheDocument();
    expect(screen.getByText("Đã chi")).toBeInTheDocument();
    expect(screen.getByText("Còn phải thu")).toBeInTheDocument();
    expect(screen.queryByText("Thu đang chờ")).not.toBeInTheDocument();
    expect(screen.getByText("PT-01")).toBeInTheDocument();
    expect(screen.getByText("PC-01")).toBeInTheDocument();
    expect(screen.getAllByText("Đã thu chi")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Tạo" })).toBeInTheDocument();
    expect(money("2.000.000₫").length).toBeGreaterThan(0);
  });

  it("phiếu chờ thì hiện dòng chờ; phiếu hủy có ghi chú; mã trạng thái lạ hiện nguyên", () => {
    render(
      <GarageCaseVoucherList
        items={[
          v({ id: "1", status: "PENDING" }),
          v({ id: "2", status: "CANCELLED" }),
          v({ id: "3", status: "LEGACY_X" }),
        ]}
      />,
    );
    expect(screen.getByText("Thu đang chờ")).toBeInTheDocument();
    expect(screen.queryByText("Còn phải thu")).not.toBeInTheDocument();
    expect(
      screen.getByText("Phiếu đã hủy không tính vào tổng."),
    ).toBeInTheDocument();
    expect(screen.getByText("LEGACY_X")).toBeInTheDocument();
  });

  it("không có phiếu thì báo trống", () => {
    render(<GarageCaseVoucherList items={[]} />);
    expect(screen.getByText("Chưa có phiếu thu chi")).toBeInTheDocument();
  });
  it("phiếu có cảnh báo thì hiện nút cảnh báo cạnh mã phiếu; phiếu khác không có", () => {
    render(
      <GarageCaseVoucherList
        items={[
          v({
            id: "1",
            voucherCode: "PT-01",
            warnings: ["SUSPECT_VOUCHER_RECEIPT_OVER"],
          }),
          v({ id: "2", voucherCode: "PT-02" }),
        ]}
      />,
    );
    expect(
      screen.getAllByRole("button", { name: "Cảnh báo phiếu thu chi: 1" }),
    ).toHaveLength(1);
  });
});
