import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { formatGarageMoney } from "../../cases";
import { GarageCaseColumnKey as Key } from "./GarageCaseColumns.type";
import {
  buildGarageCaseColumns,
  getGarageCaseRowClassName,
} from "./GarageCasesTable.columns";
import { resolveCaseProgress } from "./garage-case-progress-cell";
import { formatMargin, marginBandClass } from "./garage-case-margin-badge";
import { caseItem, columnContext } from "./mocks/garageCaseColumns.fixture";

/** `toHaveTextContent` đổi khoảng trắng không ngắt thành khoảng trắng thường ở phần nhận được. */
const money = (value: number) => formatGarageMoney(value)!.replace(/\s/g, " ");

const columns = buildGarageCaseColumns(columnContext());
const column = (key: Key) => columns.find((c) => c.key === key)!;
const unfinished = caseItem({
  status: "IN_PROGRESS",
  revenue: null,
  cost: null,
  payableAmount: null,
  profit: null,
  margin: null,
  outstandingAmount: null,
  remainingPayable: null,
  paidOutAmount: 0,
});

describe("cột tài chính", () => {
  it("dòng tổng gửi đúng 9 khóa API, trong giới hạn 10; VAT không có tổng", () => {
    expect(
      columns
        .filter((c) => c.summary && c.summary.variant !== "label")
        .map((c) => c.key),
    ).toEqual([
      "revenue",
      "cost",
      "profit",
      "customerOutstandingAmount",
      "insurerOutstandingAmount",
      "totalAmountWithTax",
      "outstandingAmount",
      "costProgress",
      "remainingPayable",
    ]);
    expect(column(Key.CUSTOMER).summary?.variant).toBe("label");
  });

  it("tổng phải trả cộng theo số phải trả (không gồm HH chung) khi bảng tự cộng", () => {
    expect(column(Key.PAYABLE_PROGRESS).summary!.accessor!(caseItem())).toBe(
      450_000,
    );
  });

  it.each([
    Key.REVENUE,
    Key.COST,
    Key.PROFIT,
    Key.MARGIN,
    Key.OUTSTANDING,
    Key.REMAINING_PAYABLE,
    Key.PAYABLE_PROGRESS,
  ])("phiếu chưa hoàn thành: %s để trống, không hiện 0", (key) => {
    const { container } = render(<>{column(key).cell(unfinished, 0)}</>);
    expect(container).toHaveTextContent(/^—$/);
  });

  it("phiếu hoàn thành chi phí 0 vẫn hiện số 0", () => {
    const { container } = render(
      <>{column(Key.COST).cell(caseItem({ cost: 0 }), 0)}</>,
    );
    expect(container).toHaveTextContent(money(0));
  });

  it("tổng phải thu: dòng chính còn thu, dòng phụ đã thu kèm %, dòng cuối tổng", () => {
    const { container } = render(
      <>{column(Key.RECEIVABLE_PROGRESS).cell(caseItem(), 0)}</>,
    );
    expect(container).toHaveTextContent(money(600_000));
    expect(container).toHaveTextContent(`Đã thu ${money(400_000)}`);
    expect(container).toHaveTextContent("40%");
    expect(container).toHaveTextContent(`Tổng ${money(1_000_000)}`);
  });

  it("phải thu KH theo bên: còn lại, đã thu, tổng; có popup khi đã thu", () => {
    const renderPaymentDetails = vi.fn(() => <span>phiếu</span>);
    const cols = buildGarageCaseColumns(
      columnContext({ renderPaymentDetails }),
    );
    const kh = cols.find((c) => c.key === Key.CUSTOMER_RECEIVABLE)!;
    render(<>{kh.cell(caseItem(), 0)}</>);
    expect(renderPaymentDetails).toHaveBeenCalledWith(
      expect.objectContaining({ id: caseItem().id }),
      "customer",
    );
    expect(
      screen.getByRole("button", { name: "Phiếu thu chi" }),
    ).toHaveTextContent(money(600_000));
  });

  it("phải thu BH không có phần BH thì gạch ngang", () => {
    const bh = column(Key.INSURER_RECEIVABLE);
    const { container } = render(<>{bh.cell(caseItem(), 0)}</>);
    expect(container).toHaveTextContent(/^—$/);
  });

  it("ô thuế chỉ hiện tiền thuế; cột số hóa đơn hiện số hóa đơn và mở Tài chính", () => {
    const onOpenFinancials = vi.fn();
    const cols = buildGarageCaseColumns(columnContext({ onOpenFinancials }));
    const vat = cols.find((c) => c.key === Key.VAT)!;
    const invoiceCol = cols.find((c) => c.key === Key.INVOICE_NUMBERS)!;
    const linked = caseItem({
      linkedInvoiceCount: 3,
      linkedInvoiceOutCount: 2,
      linkedInvoiceInCount: 1,
      linkedInvoiceNumbers: ["00001234", "00005678"],
    });
    const vatView = render(<>{vat.cell(linked, 0)}</>);
    expect(screen.queryByRole("button")).toBeNull();
    vatView.unmount();

    const emptyView = render(<>{invoiceCol.cell(caseItem(), 0)}</>);
    expect(screen.queryByRole("button")).toBeNull();
    emptyView.unmount();

    render(<>{invoiceCol.cell(linked, 0)}</>);
    const btn = screen.getByRole("button", {
      name: "00001234, 00005678 · 2 HĐ bán ra, 1 HĐ mua vào",
    });
    expect(btn).toHaveTextContent("00001234 (+1)");
    btn.click();
    expect(onOpenFinancials).toHaveBeenCalledWith(linked);
  });

  it("làm mờ phiếu đã hủy", () => {
    expect(getGarageCaseRowClassName({ status: "CANCELLED" })).toBe(
      "opacity-50",
    );
    expect(getGarageCaseRowClassName({ status: "COMPLETED" })).toBeUndefined();
  });
});

describe("tiến độ thu chi", () => {
  it.each([
    [null, 0, null, null],
    [1000, 0, 1000, { state: "unpaid", rate: 0 }],
    [1000, 996, 4, { state: "partial", rate: 99 }],
    [1000, 1000, 0, { state: "paid", rate: 100 }],
    [1000, 1500, 0, { state: "paid", rate: 100 }],
    [1000, 1000, null, { state: "open", rate: 100 }],
    [null, 200, null, { state: "open", rate: null }],
  ])("tổng %s, đã %s, còn %s", (total, paid, balance, expected) => {
    expect(resolveCaseProgress(total, paid, balance)).toEqual(expected);
  });
});

describe("biên lãi", () => {
  it("6 dải màu theo ngưỡng 0, 20, 40, 60, 80", () => {
    const bands = [-1, 0, 20, 40, 60, 80].map(marginBandClass);
    expect(new Set(bands).size).toBe(6);
    expect(marginBandClass(19.9)).toBe(marginBandClass(0));
    expect(formatMargin(44.44)).toBe("+44.4%");
    expect(formatMargin(-3)).toBe("-3.0%");
  });
});
