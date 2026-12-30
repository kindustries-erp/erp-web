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
import {
  PAYABLE_SOFT_TINT,
  PAYABLE_TINT,
  RECEIVABLE_SOFT_TINT,
  RECEIVABLE_TINT,
} from "./garageCaseTint";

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
  it("dòng tổng gửi đúng các khóa tổng của API; cột Có VAT không có tổng", () => {
    expect(
      columns
        .filter((c) => c.summary && c.summary.variant !== "label")
        .map((c) => c.key),
    ).toEqual([
      "partsAmount",
      "serviceAmount",
      "discountAmount",
      "preTaxAmount",
      "vatAmount",
      "revenue",
      "cost",
      "profit",
      "customerReceivableAmount",
      "insurerReceivableAmount",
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

  it("phải thu, phải trả: tổng ở trên, còn lại hoặc đã đủ ở dưới, không có %", () => {
    const text = (key: Key, item = caseItem()) =>
      render(<>{column(key).cell(item, 0)}</>).container.textContent?.replace(
        /\s/g,
        " ",
      );
    expect(text(Key.RECEIVABLE_PROGRESS)).toBe(
      `${money(1_000_000)}Còn ${money(600_000)}`,
    );
    expect(text(Key.PAYABLE_PROGRESS)).toBe(`${money(450_000)}Đã trả đủ`);
    expect(
      text(Key.RECEIVABLE_PROGRESS, caseItem({ outstandingAmount: 0 })),
    ).toBe(`${money(1_000_000)}Đã thu đủ`);
    expect(text(Key.RECEIVABLE_PROGRESS, unfinished)).toBe(
      `${money(1_000_000)}Chưa hoàn thành`,
    );
  });

  it("chi vượt NCC ghi chú ở ô Tổng phải trả", () => {
    const item = caseItem({ supplierExcessAmount: 5_000 });
    const show = (key: Key) =>
      render(<>{column(key).cell(item, 0)}</>).container;
    expect(show(Key.PAYABLE_PROGRESS)).toHaveTextContent("Chi vượt NCC");
    expect(show(Key.REMAINING_PAYABLE)).not.toHaveTextContent("Chi vượt NCC");
  });

  it("dòng tổng của bốn cột có thêm số còn lại do API cộng", () => {
    const second = (key: Key) => column(key).summary?.secondary;
    expect(second(Key.CUSTOMER_RECEIVABLE)?.apiKey).toBe(
      "customerOutstandingAmount",
    );
    expect(second(Key.INSURER_RECEIVABLE)?.apiKey).toBe(
      "insurerOutstandingAmount",
    );
    expect(second(Key.RECEIVABLE_PROGRESS)?.apiKey).toBe("outstandingAmount");
    expect(second(Key.PAYABLE_PROGRESS)).toEqual({
      apiKey: "remainingPayable",
      label: "Còn",
    });
  });

  it("4 cột tách phải trả đứng ngay trước Tổng phải trả; hiện số API trả, null thì gạch ngang", () => {
    const keys = columns.map((c) => c.key);
    const at = keys.indexOf(Key.PAYABLE_PROGRESS);
    expect(keys.slice(at - 4, at)).toEqual([
      Key.PAYABLE_PARTS,
      Key.PAYABLE_OUTSOURCE,
      Key.PAYABLE_COMMISSION,
      Key.PAYABLE_OTHER,
    ]);
    const row = caseItem({
      payablePartsAmount: 300_000,
      payableOutsourceAmount: 100_000,
      payableCommissionAmount: 0,
      payableOtherAmount: 50_000,
    });
    const text = (key: Key, item = row) =>
      render(<>{column(key).cell(item, 0)}</>).container.textContent?.replace(
        /\s/g,
        " ",
      );
    expect(text(Key.PAYABLE_PARTS)).toBe(money(300_000));
    expect(text(Key.PAYABLE_COMMISSION)).toBe(money(0));
    expect(text(Key.PAYABLE_OTHER, caseItem())).toBe("—");
    expect(column(Key.PAYABLE_PARTS).label).toBe("PT kho");
    expect(column(Key.PAYABLE_PARTS).tooltip).toBe("Phụ tùng kho (1541)");
    expect(column(Key.PAYABLE_PARTS).filter?.linkedSelect).toBeUndefined();
    expect(column(Key.PAYABLE_PARTS).summary).toBeUndefined();
  });

  it("phải thu KH theo bên: số phải thu và còn lại, lọc theo số phải thu; có popup khi đã thu", () => {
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
    ).toHaveTextContent(money(1_000_000));
    expect(kh.key).toBe("customerReceivableAmount");
  });

  it.each([
    [
      Key.RECEIVABLE_PROGRESS,
      "receivableStatus",
      ["Chưa thu", "Thu một phần", "Đã thu đủ", "Thu dư", "Chưa hoàn thành"],
    ],
    [
      Key.CUSTOMER_RECEIVABLE,
      "customerReceivableStatus",
      ["Chưa thu", "Thu một phần", "Đã thu đủ", "Chưa hoàn thành"],
    ],
    [
      Key.INSURER_RECEIVABLE,
      "insurerReceivableStatus",
      ["Chưa thu", "Thu một phần", "Đã thu đủ", "Chưa hoàn thành"],
    ],
    [
      Key.PAYABLE_PROGRESS,
      "payableStatus",
      ["Chưa trả", "Trả một phần", "Đã trả đủ", "Trả dư"],
    ],
  ])("%s lọc tình trạng qua khóa %s, chọn nhiều", (key, filterKey, labels) => {
    const filter = column(key).filter!.linkedSelect!;
    expect(filter.filterKey).toBe(filterKey);
    expect(filter.multiple).toBe(true);
    expect(filter.options.map((o) => o.label)).toEqual(labels);
    expect(column(Key.OUTSTANDING).filter!.linkedSelect).toBeUndefined();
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

describe("nền nhóm thu chi", () => {
  it("cột tổng nền đậm, các cột khác trong nhóm nền nhạt", () => {
    const tint = (key: Key) => column(key).className;
    expect(tint(Key.RECEIVABLE_PROGRESS)).toBe(RECEIVABLE_TINT);
    expect(tint(Key.PAYABLE_PROGRESS)).toBe(PAYABLE_TINT);
    for (const key of [
      Key.CUSTOMER_RECEIVABLE,
      Key.INSURER_RECEIVABLE,
      Key.OUTSTANDING,
      Key.OVER_COLLECTED,
    ]) {
      expect(tint(key)).toBe(RECEIVABLE_SOFT_TINT);
    }
    for (const key of [
      Key.PAYABLE_PARTS,
      Key.PAYABLE_OUTSOURCE,
      Key.PAYABLE_COMMISSION,
      Key.PAYABLE_OTHER,
      Key.REMAINING_PAYABLE,
      Key.OVER_PAID,
    ]) {
      expect(tint(key)).toBe(PAYABLE_SOFT_TINT);
    }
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
