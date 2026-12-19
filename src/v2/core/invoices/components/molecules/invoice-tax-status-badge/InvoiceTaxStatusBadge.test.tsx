import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { InvoiceTaxStatusBadge } from "./InvoiceTaxStatusBadge";

it.each([
  [1, 100, "Mới"],
  [3, -5, "Điều chỉnh giảm"],
  [3, 5, "Điều chỉnh tăng"],
  [3, 0, "Điều chỉnh thông tin"],
  [4, 100, "Bị thay thế"],
  [6, 100, "Đã hủy"],
])("trạng thái %s, tổng %s hiện %s", (taxInvoiceStatus, total, label) => {
  render(
    <InvoiceTaxStatusBadge
      invoice={{ taxInvoiceStatus, total, taxTab: "new" }}
    />,
  );
  expect(screen.getByText(label)).toBeInTheDocument();
});
