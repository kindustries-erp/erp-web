import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { InvoiceItemLinkRow } from "../../../domain/invoiceStock";
import {
  buildInvoiceReceiptColumn,
  canMatchReceipt,
} from "./InvoiceItemLinkTable.receiptColumn";

const t = (_key: string, fallback?: string) => fallback ?? _key;
const row = (over: Partial<InvoiceItemLinkRow> = {}) =>
  ({
    id: "line-1",
    direction: "IN",
    status: "POSTED",
    itemCode: "PT-1",
    qty: 10,
    ...over,
  }) as InvoiceItemLinkRow;

describe("buildInvoiceReceiptColumn", () => {
  it.each([
    [{ receiptMatchedQty: 10 }, "Đã khớp"],
    [{ receiptMatchedQty: 6, receiptSuggested: true }, "Đã khớp 6/10"],
    [{ receiptMatchedQty: 0, receiptSuggested: true }, "Có gợi ý"],
    [{}, "Chưa có phiếu nhập"],
  ])("%o hiện %s", (over, label) => {
    const onReceipt = vi.fn();
    const value = row(over);
    render(<>{buildInvoiceReceiptColumn(t, onReceipt).cell(value, 0)}</>);
    fireEvent.click(screen.getByText(label));
    expect(onReceipt).toHaveBeenCalledWith(value);
  });

  it.each([
    { direction: "OUT" as const },
    { itemCode: null },
    { status: "PENDING" as const },
    { status: "IGNORED" as const },
    { isSubstitute: true },
  ])("%o không khớp được với phiếu nhập", (over) => {
    expect(canMatchReceipt(row(over))).toBe(false);
    expect(buildInvoiceReceiptColumn(t).cell(row(over), 0)).toBe("—");
  });
});
