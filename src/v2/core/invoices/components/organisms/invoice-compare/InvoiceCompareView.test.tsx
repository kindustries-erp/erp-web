import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { FakeInvoice } from "../../../domain/invoice.types";
import { InvoiceCompareView } from "./InvoiceCompareView";

vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (_key: string, fallback?: string) => fallback ?? _key,
  }),
}));

const makeInvoice = (id: string, invoiceNo: string): FakeInvoice => ({
  id,
  direction: "IN",
  invoiceNo,
  serialNo: "C26TGA",
  invoiceDate: "2026-12-01",
  partner: "NCC A",
  taxCode: "0101234567",
  taxTab: "new",
  branchId: "b1",
  preVat: 1_000_000,
  vat: 100_000,
  total: 1_100_000,
  paid: 0,
  posting: "UNPOSTED",
  note: "",
  status: "ISSUED",
});

describe("InvoiceCompareView", () => {
  it("hiển thị tối đa 3 cột hóa đơn và slot trống khi mới chọn 2 hóa đơn", () => {
    render(
      <InvoiceCompareView
        slots={[
          { id: "i1", record: makeInvoice("i1", "0001") },
          { id: "i2", record: makeInvoice("i2", "0002") },
        ]}
      />,
    );
    expect(screen.getByTestId("invoice-compare-grid")).toBeInTheDocument();
    expect(screen.getByTestId("compare-invoice-column-i1")).toBeInTheDocument();
    expect(screen.getByTestId("compare-invoice-column-i2")).toBeInTheDocument();
    expect(screen.getByTestId("compare-empty-slot-2")).toBeInTheDocument();
  });

  it("hiển thị trạng thái đang tải cho slot đang pending", () => {
    render(<InvoiceCompareView slots={[{ id: "i1", loading: true }]} />);
    expect(screen.getByTestId("compare-loading-slot-0")).toBeInTheDocument();
  });
});
