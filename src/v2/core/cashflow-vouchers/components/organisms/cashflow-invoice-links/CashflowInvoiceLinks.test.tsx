import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CashflowInvoiceLinks } from "./CashflowInvoiceLinks";
import type { CashflowInvoiceLinkItem } from "./CashflowInvoiceLinks.type";

const invoice = (
  over: Partial<CashflowInvoiceLinkItem>,
): CashflowInvoiceLinkItem => ({
  invoiceId: "i1",
  kind: "LINK",
  invoiceNo: "12",
  serialNo: "C26T",
  invoiceDate: "2026-11-01",
  partnerName: "NCC A",
  totalAmount: 100000,
  netOffAmount: null,
  ...over,
});

describe("CashflowInvoiceLinks", () => {
  it("gỡ link phải xác nhận; dòng cấn trừ không có nút gỡ", async () => {
    const onUnlink = vi.fn();
    render(
      <CashflowInvoiceLinks
        canUpdate
        onUnlink={onUnlink}
        invoices={[
          invoice({}),
          invoice({
            invoiceId: "i2",
            kind: "NET_OFF",
            invoiceNo: "13",
            netOffAmount: 5000,
          }),
        ]}
      />,
    );
    const buttons = screen.getAllByRole("button", { name: /C26T/ });
    expect(buttons).toHaveLength(1);
    await userEvent.click(buttons[0]);
    expect(onUnlink).not.toHaveBeenCalled();
    await userEvent.click(
      screen.getByRole("button", { name: /^(Gỡ|Unlink)$/ }),
    );
    expect(onUnlink).toHaveBeenCalledWith("i1");
  });

  it("không có quyền sửa thì chỉ xem", () => {
    render(
      <CashflowInvoiceLinks
        canUpdate={false}
        onUnlink={vi.fn()}
        invoices={[invoice({})]}
      />,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
