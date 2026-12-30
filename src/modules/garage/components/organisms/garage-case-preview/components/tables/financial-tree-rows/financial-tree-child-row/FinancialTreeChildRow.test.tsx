import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FinancialTreeChildRow } from "./FinancialTreeChildRow";
import type { FinancialTreeItem } from "../FinancialTree.type";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (k: string, opts?: any) => {
      if (typeof opts === "string") return opts;
      if (opts && typeof opts === "object" && opts.defaultValue) {
        return typeof opts.defaultValue === "string" ? opts.defaultValue : k;
      }
      return k;
    },
  }),
}));

describe("FinancialTreeChildRow", () => {
  const baseItem: FinancialTreeItem = {
    id: "set-1",
    rowType: "CHILD_ITEM",
    direction: "REVENUE",
    title: "PT-0012",
    iconType: "BANK",
    amount: 1000000,
    partnerName: "Công ty ABC",
    isPending: true,
    statement: { id: "txn-1", code: "FT-1" },
    invoices: [
      {
        invoiceId: "i-375",
        invoiceNo: "375",
        amount: 900000,
        inCase: true,
        sourceId: "link-1",
      },
      { invoiceId: "i-9", invoiceNo: "9", amount: 100000, inCase: false },
    ],
    statuses: ["NO_INVOICE"],
    sourceId: "s-1",
    sourceType: "SETTLEMENT",
  };

  it("một dòng có phiếu, sao kê, hóa đơn, số tiền, tình trạng; bấm mã mở chứng từ", () => {
    const onOpenStatement = vi.fn();
    const onOpenInvoice = vi.fn();
    render(
      <FinancialTreeChildRow
        item={baseItem}
        onOpenStatement={onOpenStatement}
        onOpenInvoice={onOpenInvoice}
      />,
    );
    for (const text of [
      "PT-0012",
      "Công ty ABC",
      "1.000.000 ₫",
      "Thiếu hóa đơn",
      "Chờ lưu",
      "Không thuộc phiếu này",
    ])
      expect(screen.getByText(text)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "FT-1" }));
    expect(onOpenStatement).toHaveBeenCalledWith("txn-1");
    fireEvent.click(screen.getByRole("button", { name: "HĐ 375" }));
    expect(onOpenInvoice).toHaveBeenCalledWith("i-375");
  });

  it("gỡ hóa đơn và gỡ khoản tiền là hai nút riêng", () => {
    const onRemoveInvoice = vi.fn();
    const onRemoveSettlement = vi.fn();
    render(
      <FinancialTreeChildRow
        item={baseItem}
        canRemove
        onRemoveInvoice={onRemoveInvoice}
        onRemoveSettlement={onRemoveSettlement}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Xóa HĐ 375" }));
    expect(onRemoveInvoice).toHaveBeenCalledWith("link-1");
    fireEvent.click(screen.getByRole("button", { name: "Xóa PT-0012" }));
    expect(onRemoveSettlement).toHaveBeenCalledWith("s-1");
    expect(screen.queryByRole("button", { name: "Xóa HĐ 9" })).toBeNull();
  });

  it("chưa bật chỉnh sửa thì nút gỡ bị khóa và nói lý do", () => {
    const onRemoveSettlement = vi.fn();
    const reason = "Cần bật Chế độ chỉnh sửa để thao tác.";
    render(
      <FinancialTreeChildRow
        item={baseItem}
        disabledReason={reason}
        onRemoveSettlement={onRemoveSettlement}
      />,
    );
    const button = screen.getByRole("button", { name: "Xóa PT-0012" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("title", reason);
    fireEvent.click(button);
    expect(onRemoveSettlement).not.toHaveBeenCalled();
  });

  it("dòng ghi chú chỉ có chữ và số tiền", () => {
    render(
      <FinancialTreeChildRow
        item={{
          ...baseItem,
          isNote: true,
          title: "Hoa hồng đã trả",
          sourceId: undefined,
        }}
        canRemove
        onRemoveSettlement={vi.fn()}
      />,
    );
    expect(screen.getByText("Hoa hồng đã trả")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
