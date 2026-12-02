import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { caseLine } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseLineDraft } from "../garageCaseEntryLines.helper";
import { GarageCaseEntryLines } from "./GarageCaseEntryLines";

const lines = [
  caseLine({ id: "a", productName: "Kèn", quantity: 1, unitPrice: 650_000 }),
  caseLine({
    id: "b",
    lineNumber: 2,
    productCode: "DV-1",
    productName: "Công sửa",
    productTypeCode: "DV",
    quantity: 1,
    unitPrice: 1_200_000,
    taxRate: 0,
    overriddenFields: ["unitPrice"],
  }),
];

describe("GarageCaseEntryLines", () => {
  it("chế độ xem: dòng, loại, thành tiền và tổng, không có ô nhập", () => {
    render(<GarageCaseEntryLines lines={lines} />);
    const table = screen.getByRole("table");
    expect(within(table).getByText("Kèn")).toBeTruthy();
    expect(within(table).getByText("DV")).toBeTruthy();
    expect(within(table).getByText("1.850.000")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByText("Thêm phụ tùng")).toBeNull();
  });

  it("dòng sửa đè có dấu và nút về KGara", () => {
    const onRevertLine = vi.fn();
    render(<GarageCaseEntryLines lines={lines} onRevertLine={onRevertLine} />);
    expect(screen.getByText("Đã sửa ở ERP")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Về giá trị KGara 2" }));
    expect(onRevertLine).toHaveBeenCalledWith("b");
  });

  it("chế độ sửa: đổi tên, đổi loại, xóa dòng, thêm dòng", () => {
    const drafts = lines.map(createGarageCaseLineDraft);
    const onChange = vi.fn();
    const onAdd = vi.fn();
    render(
      <GarageCaseEntryLines
        lines={lines}
        drafts={drafts}
        onChange={onChange}
        onAdd={onAdd}
      />,
    );
    fireEvent.change(screen.getByLabelText("Tên SP-DV 1"), {
      target: { value: "Kèn đôi" },
    });
    expect(onChange).toHaveBeenLastCalledWith([
      { ...drafts[0], productName: "Kèn đôi" },
      drafts[1],
    ]);
    fireEvent.click(screen.getByLabelText("Loại 1"));
    expect(onChange).toHaveBeenLastCalledWith([
      { ...drafts[0], productTypeCode: "DV" },
      drafts[1],
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Xóa dòng 2" }));
    expect(onChange).toHaveBeenLastCalledWith([drafts[0]]);
    fireEvent.click(screen.getByText("Thêm dịch vụ"));
    expect(onAdd).toHaveBeenCalledWith("DV");
  });

  it("báo dòng sai theo số thứ tự", () => {
    const drafts = lines.map(createGarageCaseLineDraft);
    render(
      <GarageCaseEntryLines
        lines={lines}
        drafts={drafts}
        errors={["b"]}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText(/\(2\)$/)).toBeTruthy();
  });
});
