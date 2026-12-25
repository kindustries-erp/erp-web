import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { StockIssueFormValue } from "../../../domain/stockIssue";
import { StockIssueForm } from "./StockIssueForm";

const t = (key: string, fallback?: string) => fallback ?? key;

const form: StockIssueFormValue = {
  voucherDate: "2026-12-20",
  partnerName: "Xưởng",
  remarks: "",
  lines: [
    {
      clientKey: "l1",
      itemCode: "PT-001",
      itemName: "Má phanh",
      unit: "Bộ",
      qty: "2",
      notes: "",
      unitCost: 50000,
      amount: 100000,
    },
  ],
};

describe("StockIssueForm", () => {
  it("chế độ sửa: đổi mã hàng, thêm và xóa dòng", () => {
    const onChange = vi.fn();
    render(
      <StockIssueForm form={form} viewing={false} t={t} onChange={onChange} />,
    );

    fireEvent.change(screen.getByDisplayValue("PT-001"), {
      target: { value: "PT-002" },
    });
    expect(onChange.mock.calls[0][0].lines[0].itemCode).toBe("PT-002");

    fireEvent.click(screen.getByRole("button", { name: /Thêm dòng/ }));
    expect(onChange.mock.calls[1][0].lines).toHaveLength(2);

    fireEvent.click(screen.getByLabelText("Xóa"));
    expect(onChange.mock.calls[2][0].lines).toHaveLength(0);
    // Khi sửa không hiện cột giá vốn
    expect(screen.queryByText("Thành tiền")).toBeNull();
  });

  it("hiện lỗi của dòng hàng", () => {
    render(
      <StockIssueForm
        form={form}
        viewing={false}
        t={t}
        onChange={vi.fn()}
        error="qty"
      />,
    );
    expect(screen.getByText("Số lượng phải lớn hơn 0")).toBeDefined();
  });

  it("chế độ xem: hiện nguồn, lý do chờ, giá vốn và không cho sửa", () => {
    render(
      <StockIssueForm
        form={form}
        viewing
        t={t}
        onChange={vi.fn()}
        voucherNo="XK-0001"
        sourceCode="GR-PDV-1"
        pendingReason="INSUFFICIENT_STOCK"
        pendingItemCodes={["PT-001"]}
      />,
    );
    expect(screen.getByText("XK-0001")).toBeDefined();
    expect(screen.getByText("20/12/2026")).toBeDefined();
    expect(screen.getByText("GR-PDV-1")).toBeDefined();
    expect(
      screen.getByText("Chưa ghi sổ được vì thiếu tồn kho: PT-001"),
    ).toBeDefined();
    expect(screen.getAllByText("100.000").length).toBeGreaterThan(0);
    expect(screen.queryByLabelText("Xóa")).toBeNull();
    expect(screen.queryByRole("button", { name: /Thêm dòng/ })).toBeNull();
  });
});
