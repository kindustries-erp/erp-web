import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InvoiceRelationLine } from "./InvoiceRelationLine";

describe("InvoiceRelationLine", () => {
  it("bấm số hóa đơn thì mở hóa đơn kia, không kích hoạt dòng bảng", () => {
    const onOpen = vi.fn();
    const onRow = vi.fn();
    render(
      <div onClick={onRow}>
        <InvoiceRelationLine
          relation={{
            role: "ADJUSTED_BY",
            id: "inv-2",
            invoiceNo: "1830",
            totalAmount: -946980,
          }}
          onOpen={onOpen}
        />
      </div>,
    );
    expect(screen.getByText("ĐC bởi")).toBeInTheDocument();
    expect(screen.getByText("-946.980")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "1830" }));
    expect(onOpen).toHaveBeenCalledWith("inv-2");
    expect(onRow).not.toHaveBeenCalled();
  });

  it("hóa đơn gốc chưa có trong hệ thống thì không bấm được", () => {
    render(
      <InvoiceRelationLine
        relation={{ role: "ADJUSTS", invoiceNo: "1474" }}
        onOpen={vi.fn()}
      />,
    );
    expect(screen.getByText("1474")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
