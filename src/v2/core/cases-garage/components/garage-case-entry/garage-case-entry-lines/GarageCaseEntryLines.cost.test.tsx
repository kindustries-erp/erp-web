import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { caseLine } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseLineDraft } from "../garageCaseEntryLines.helper";
import { GarageCaseEntryLines } from "./GarageCaseEntryLines";

const lines = [
  caseLine({ id: "a", productName: "Kèn", quantity: 1, unitPrice: 650_000 }),
  caseLine({ id: "b", lineNumber: 2, productName: "Công sửa", quantity: 1 }),
];

describe("GarageCaseEntryLines - cột giá vốn", () => {
  it("cột Giá vốn chỉ hiện khi bật showCost; phiếu ERP hiện đơn giá vốn = tổng vốn / SL", () => {
    const costLines = [caseLine({ id: "c", quantity: 2, partsCost: 100_000 })];
    const { unmount } = render(<GarageCaseEntryLines lines={costLines} />);
    expect(screen.queryByText("Giá vốn")).toBeNull();
    unmount();
    render(<GarageCaseEntryLines lines={costLines} showCost origin="NATIVE" />);
    expect(screen.getByText("Giá vốn")).toBeTruthy();
    expect(screen.getByText("50.000")).toBeTruthy();
  });

  it("chế độ sửa: nhập giá vốn cập nhật unitCost của dòng", () => {
    const drafts = lines.map((line) => createGarageCaseLineDraft(line));
    const onChange = vi.fn();
    render(
      <GarageCaseEntryLines
        lines={lines}
        drafts={drafts}
        onChange={onChange}
        showCost
      />,
    );
    const input = screen.getByLabelText("Giá vốn 1");
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "90000" } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenLastCalledWith([
      { ...drafts[0], unitCost: 90000 },
      drafts[1],
    ]);
  });
});
