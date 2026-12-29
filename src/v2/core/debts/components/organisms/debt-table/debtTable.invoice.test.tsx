import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  applyV2ColumnSummaries,
  getV2SummaryKeys,
} from "@/v2/shared/components/templates/v2-module-page";
import { lookupV2ModuleKey } from "@/v2/shared/locales";
import "../../../debts.locale";
import { DEBT_INVOICE_STATUSES } from "../../../domain/types/debtGroup.types";
import { debtGroupRowFixture } from "../../../test/debts.fixtures";
import { buildDebtCaseColumns } from "./debtCaseTable.columns";
import { buildDebtGroupColumns } from "./debtGroupTable.columns";
import { debtInvoiceColumn } from "./debtTable.invoice";

const t = (key: string, fb?: string) => {
  const v = lookupV2ModuleKey("vi", key);
  return typeof v === "string" ? v : (fb ?? key);
};
const cell = (
  over: Partial<typeof debtGroupRowFixture>,
  direction: "RECEIVABLE" | "PAYABLE" = "RECEIVABLE",
) =>
  render(
    <>
      {debtInvoiceColumn<typeof debtGroupRowFixture>(t, direction).cell(
        { ...debtGroupRowFixture, ...over },
        0,
      )}
    </>,
  );

describe("cột Hóa đơn", () => {
  it.each(["vehicle", "customer", "party", "month"] as const)(
    "xem theo %s: đứng ngay sau cột còn nợ, chỉ khi được xem hóa đơn",
    (groupBy) => {
      const keys = (withInvoices: boolean) =>
        buildDebtGroupColumns(t, {
          direction: "RECEIVABLE",
          groupBy,
          openGroup: vi.fn(),
          withInvoices,
        }).map((c) => c.key);
      const shown = keys(true);
      expect(shown.indexOf("invoiceStatus")).toBe(
        shown.indexOf("balanceAmount") + 1,
      );
      expect(keys(false)).not.toContain("invoiceStatus");
    },
  );

  it("bảng phiếu trong drawer cũng có cột", () => {
    const keys = buildDebtCaseColumns(t, {
      direction: "PAYABLE",
      withInvoices: true,
    }).map((c) => c.key);
    expect(keys).toContain("invoiceStatus");
  });

  it("lọc đủ sáu tình trạng; dòng tổng lấy số còn thiếu của API", () => {
    const column = debtInvoiceColumn(t, "RECEIVABLE");
    expect(column.filter?.filterOptions?.map((o) => o.value)).toEqual([
      ...DEBT_INVOICE_STATUSES,
    ]);
    expect(getV2SummaryKeys([column])).toEqual(["invoiceMissing"]);
    const [applied] = applyV2ColumnSummaries([column], {
      invoiceMissing: { total: 9, pageSubtotal: 5, cumulative: 5 },
    });
    expect(applied.summary?.total).toBe(9);
  });

  it("thiếu: hiện số còn thiếu, đã có và tình trạng", () => {
    cell({});
    expect(screen.getByText(/^4\.000\.000/)).toBeInTheDocument();
    expect(screen.getByText(/Đã có 8\.000\.000/)).toBeInTheDocument();
    expect(screen.getByText("Thiếu")).toBeInTheDocument();
  });

  it("không cần hóa đơn; vật tư kho ở Phải trả ghi theo dõi ở đơn mua", () => {
    const none = { invoiceStatus: "NOT_REQUIRED" as const, supplierTotal: 5 };
    cell(none);
    expect(screen.getByText("Không cần hóa đơn")).toBeInTheDocument();
    cell(none, "PAYABLE");
    expect(screen.getByText("Theo dõi ở đơn mua")).toBeInTheDocument();
  });

  it("hóa đơn đã hủy hoặc cấn vượt: báo cần kiểm tra", () => {
    cell({ invoiceStatus: "REVIEW", invoiceMissing: 0 });
    expect(screen.getByText("Cần kiểm tra")).toBeInTheDocument();
  });
});
