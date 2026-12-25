import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReceiptInvoiceStatusBadge } from "./ReceiptInvoiceStatusBadge";

describe("ReceiptInvoiceStatusBadge", () => {
  it.each([
    ["PENDING", "Chờ hóa đơn"],
    ["INVOICED", "Đã có hóa đơn"],
    ["NO_INVOICE", "Không có hóa đơn"],
  ] as const)("trạng thái %s hiện %s", (status, label) => {
    render(<ReceiptInvoiceStatusBadge status={status} />);
    expect(screen.getByText(label)).toBeTruthy();
  });
});
