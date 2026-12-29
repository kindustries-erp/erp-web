import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import type { GarageCaseDetail } from "../../../cases";
import {
  caseDetail,
  caseLine,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseEntryDraft } from "../garageCaseEntryDraft.helper";
import { GarageCaseInternalModal } from "./GarageCaseInternalModal";

const formOf = (record: GarageCaseDetail) => ({
  draft: createGarageCaseEntryDraft(record),
  errors: null,
  onHeaderChange: vi.fn(),
  onQuoteChange: vi.fn(),
  onLinesChange: vi.fn(),
  onQuoteAndLinesChange: vi.fn(),
  onAddLine: vi.fn(),
});
const part = caseLine({
  id: "p",
  productTypeCode: "PT",
  quantity: 2,
  partsCost: null,
  outsourceCost: null,
});
const service = caseLine({
  id: "s",
  lineNumber: 2,
  productTypeCode: "DV",
  partsCost: null,
  outsourceCost: null,
});

describe("GarageCaseInternalModal", () => {
  it("nhập giá vốn ghi thẳng vào bản nháp; chỉ dòng DV có ô GCN", () => {
    const record = caseDetail({ origin: "NATIVE", services: [part, service] });
    const form = formOf(record);
    render(
      <GarageCaseInternalModal record={record} form={form} onClose={vi.fn()} />,
    );
    const input = screen.getByLabelText("Giá vốn 1");
    fireEvent.change(input, { target: { value: "90000" } });
    fireEvent.blur(input);
    expect(form.onLinesChange).toHaveBeenLastCalledWith([
      { ...form.draft.lines[0], unitCost: 90_000 },
      form.draft.lines[1],
    ]);
    expect(screen.queryByLabelText("GCN 1")).toBeNull();
    fireEvent.click(screen.getByLabelText("GCN 2"));
    expect(form.onLinesChange).toHaveBeenLastCalledWith([
      form.draft.lines[0],
      { ...form.draft.lines[1], isOutsourced: true },
    ]);
  });

  it("chi phí của phiếu: phụ tùng ngoài phiếu và gia công thuê ngoài", () => {
    const record = caseDetail({ origin: "NATIVE", services: [part] });
    const form = formOf(record);
    render(
      <GarageCaseInternalModal record={record} form={form} onClose={vi.fn()} />,
    );
    fireEvent.change(screen.getByLabelText("Phụ tùng ngoài phiếu"), {
      target: { value: "30000" },
    });
    expect(form.onQuoteChange).toHaveBeenCalledWith(
      expect.objectContaining({ externalPartsCost: 30_000 }),
    );
    expect(screen.getByLabelText("Gia công thuê ngoài")).toBeTruthy();
  });

  it("mở để in: báo số dòng thiếu và khóa Lưu và in tới khi đủ", () => {
    const record = caseDetail({ origin: "NATIVE", services: [part, service] });
    const form = formOf(record);
    const print = { saving: false, onSaveAndPrint: vi.fn() };
    const props = { record, print, onClose: vi.fn() };
    const { rerender } = render(
      <GarageCaseInternalModal {...props} form={form} />,
    );
    const save = () =>
      screen.getByRole<HTMLButtonElement>("button", { name: "Lưu và in" });
    expect(screen.getByText(/Còn 1 hạng mục chưa có giá vốn/)).toBeTruthy();
    expect(save().disabled).toBe(true);
    const lines = [
      { ...form.draft.lines[0], unitCost: 0 },
      form.draft.lines[1],
    ];
    rerender(
      <GarageCaseInternalModal
        {...props}
        form={{ ...form, draft: { ...form.draft, lines } }}
      />,
    );
    fireEvent.click(save());
    expect(print.onSaveAndPrint).toHaveBeenCalledTimes(1);
  });

  it("tiền gia công theo bút toán KGara chỉ xem, kể cả khi đang sửa", () => {
    const record = caseDetail({
      origin: "KGARA_SYNC",
      services: [
        caseLine({
          id: "k",
          productTypeCode: "DV",
          partsCost: 0,
          isOutsourced: true,
          outsourceCost: 2_200_000,
        }),
      ],
    });
    render(
      <GarageCaseInternalModal
        record={record}
        form={formOf(record)}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getAllByText("2.200.000").length).toBeGreaterThan(0);
    expect(screen.queryByLabelText("GCN 1")).toBeNull();
    expect(screen.queryByLabelText("Giá vốn 1")).toBeNull();
  });

  it("chỉ xem: phiếu ERP hiện đơn giá vốn bằng tổng vốn chia số lượng", () => {
    const record = caseDetail({
      origin: "NATIVE",
      services: [caseLine({ id: "c", quantity: 2, partsCost: 100_000 })],
    });
    render(<GarageCaseInternalModal record={record} onClose={vi.fn()} />);
    expect(screen.getByText("50.000")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
