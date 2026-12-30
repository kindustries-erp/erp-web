import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../debts.locale";
import type { DebtTopGroup } from "../../../domain/types/debtAnalytics.types";
import { DebtTopList } from "./DebtTopList";

const top = (over: Partial<DebtTopGroup>): DebtTopGroup => ({
  groupBy: "vehicle",
  groupKey: "30A12345",
  licensePlates: ["30A12345"],
  accountKey: "MAIN",
  partnerCode: "30A12345",
  partnerName: "",
  totalAmount: 10_000_000,
  balanceAmount: 6_000_000,
  overdueAmount: 2_000_000,
  maxAgingDays: 95,
  caseCount: 2,
  ...over,
});

describe("DebtTopList", () => {
  it("tên trống thì hiện biển số; có quá hạn và số phiếu", () => {
    render(<DebtTopList title="Top" items={[top({})]} />);
    const list = screen.getByTestId("debt-top-list");
    expect(list).toHaveTextContent("30A12345");
    expect(list).toHaveTextContent("2 phiếu");
    expect(list).toHaveTextContent("Quá hạn 2.000.000 đ");
  });

  it("bấm dòng có groupKey thì mở; dòng thiếu groupKey không bấm được", () => {
    const onSelect = vi.fn();
    const a = top({ partnerName: "Anh A" });
    const b = top({ groupKey: undefined, partnerName: "Anh B" });
    render(<DebtTopList title="Top" items={[a, b]} onSelect={onSelect} />);
    fireEvent.click(screen.getByText("Anh A"));
    expect(onSelect).toHaveBeenCalledWith(a);
    expect(screen.getByText("Anh B").closest("button")).toBeDisabled();
  });

  it("rỗng thì hiện không có công nợ", () => {
    render(<DebtTopList title="Top" items={[]} />);
    expect(screen.getByText("Không có công nợ")).toBeInTheDocument();
  });

  it("thanh so với dòng nợ nhiều nhất", () => {
    render(
      <DebtTopList
        title="Top"
        items={[
          top({ balanceAmount: 8_000_000 }),
          top({ groupKey: "B", balanceAmount: 2_000_000 }),
        ]}
      />,
    );
    const values = screen
      .getAllByRole("progressbar")
      .map((bar) => bar.getAttribute("aria-valuenow"));
    expect(values).toEqual(["100", "25"]);
  });
});
