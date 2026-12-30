import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { GarageReconciliationTable } from "..";
import type { GarageCaseSettlementState } from "../garageCaseSettlement.type";
import {
  bankStatement,
  caseSettlement,
  insurerLine,
  otherVoucher,
  settlementVoucher,
} from "../mocks/garageCaseSettlement.fixture";

const NONE = {
  pay: false,
  statement: false,
  cancel: false,
  invoice: false,
  net: false,
};
const setup = (patch: Partial<GarageCaseSettlementState> = {}) => {
  const on = {
    onAction: vi.fn(),
    onRelease: vi.fn(),
    openDocument: vi.fn(() => undefined as (() => void) | undefined),
  };
  render(<GarageReconciliationTable data={caseSettlement(patch)} {...on} />);
  return on;
};
const card = (kind: string) => within(screen.getByTestId(`settlement-${kind}`));
const openMenu = (scope: ReturnType<typeof within>, name: RegExp) =>
  fireEvent.click(scope.getByRole("button", { name }));
const width = window.innerWidth;

afterEach(() => {
  window.innerWidth = width;
});

describe("GarageReconciliationTable", () => {
  it("thu và trả ở hai thẻ riêng: ai trả cho ai, tổng, còn lại; nút nằm trên dòng của hạng mục", () => {
    const { onAction } = setup();
    for (const text of [
      "Phải thu",
      "Khách và bảo hiểm trả cho garage",
      "13.500.000",
      "Đã thu 10.000.000 ·",
      "Còn 3.500.000",
    ])
      expect(card("RECEIVABLE").getByText(text)).toBeInTheDocument();
    expect(
      card("PAYABLE").getByText("Garage trả cho nhà cung cấp, thợ ngoài"),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("settlement-OTHER_PAYMENT")).toBeNull();

    const customer = card("RECEIVABLE").getByRole("row", { name: /^Khách/ });
    expect(
      within(customer).getByText("Chưa thu, chưa cấn"),
    ).toBeInTheDocument();
    fireEvent.click(
      within(customer).getByRole("button", { name: "Thu tiền: Khách: Anh A" }),
    );
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ debtId: "d-cus" }),
    );
    card("RECEIVABLE").getByRole("button", { name: /^Bổ sung: Bảo hiểm/ });
    card("PAYABLE").getByRole("button", { name: /^Chi tiền/ });
    const stock = card("PAYABLE").getByRole("row", { name: /Phụ tùng/ });
    expect(within(stock).getByText("1.200.000")).toBeInTheDocument();
    expect(within(stock).getByText("Theo dõi ở đơn mua")).toBeInTheDocument();
    expect(within(stock).queryByRole("button")).toBeNull();
  });

  it("hạng mục và số tiền đứng đầu dòng; gỡ, hủy trong menu đúng chứng từ", () => {
    const voucher = settlementVoucher({
      statement: bankStatement("BNK-0720"),
      needsStatement: false,
    });
    const { onRelease } = setup({
      lines: [insurerLine({ vouchers: [voucher], todo: [] })],
    });
    const row = screen.getByRole("row", { name: /PT-0012/ });
    expect(
      within(row)
        .getAllByRole("cell")
        .slice(0, 6)
        .map((cell) => cell.textContent),
    ).toEqual([
      "Bảo hiểm",
      "10.000.000",
      "PT-001220/07/2026",
      "BNK-0720",
      "C26T-102",
      "Khớp",
    ]);
    expect(card("RECEIVABLE").getByText("Đã thu đủ")).toBeInTheDocument();
    for (const name of [
      "Gỡ sao kê BNK-0720",
      "Gỡ hóa đơn C26T-102",
      "Hủy phiếu PT-0012",
    ]) {
      openMenu(within(row), /^Thao tác khác/);
      fireEvent.click(screen.getByRole("button", { name }));
    }
    expect(onRelease.mock.calls.map(([, target]) => target)).toEqual([
      { kind: "statement", voucher, code: "BNK-0720" },
      { kind: "invoice", allocationId: "a-102", code: "C26T-102" },
      { kind: "voucher", voucher, code: "PT-0012" },
    ]);
  });

  it("một phiếu trả hai hạng mục: hai dòng, ghi rõ chung phiếu", () => {
    const part = (debtId: string, partyName: string, amount: number) =>
      insurerLine({
        debtId,
        direction: "PAYABLE",
        partyType: "SUPPLIER",
        partyName,
        originalAmount: amount,
        settledAmount: amount,
        invoices: [],
        missingInvoice: amount,
        vouchers: [
          settlementVoucher({ amount, voucherAmount: 550_000, otherDebts: 1 }),
        ],
      });
    setup({
      lines: [
        part("a", "Thuê thợ sơn", 300_000),
        part("b", "Mua sơn", 250_000),
      ],
    });
    const rows = card("PAYABLE").getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent(
      /^Thuê thợ sơn300\.000.*chung phiếu 550\.000.*Thiếu sao kê, hóa đơn/,
    );
    expect(rows[1]).toHaveTextContent(/^Mua sơn250\.000/);
  });

  it("không có quyền thì chỉ xem; sao kê không được xem thì không lộ mã", () => {
    setup({
      permissions: NONE,
      lines: [
        insurerLine({
          vouchers: [
            settlementVoucher({ statementHidden: true, needsStatement: false }),
          ],
        }),
      ],
    });
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText(/không có quyền xem/)).toBeInTheDocument();
  });

  it("hóa đơn không thuộc phiếu có nhãn riêng; bấm mã thì mở chứng từ", () => {
    const open = vi.fn();
    render(
      <GarageReconciliationTable
        data={caseSettlement({
          lines: [
            insurerLine({
              vouchers: [
                settlementVoucher({
                  invoices: [
                    { id: "x", code: "HD-X", amount: 1_000, inCase: false },
                  ],
                }),
              ],
            }),
          ],
        })}
        onAction={vi.fn()}
        onRelease={vi.fn()}
        openDocument={(ref) => () => open(ref)}
      />,
    );
    expect(
      screen.getByText("1.000 · Không thuộc phiếu này"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Xem HD-X" }));
    expect(open).toHaveBeenCalledWith({
      kind: "invoice",
      id: "x",
      code: "HD-X",
    });
  });

  it("khoản khác có thẻ riêng, không có nút gỡ; dự thu và đã hủy thu gọn một dòng", () => {
    setup({
      lines: [],
      otherVouchers: [
        otherVoucher(),
        otherVoucher({ id: "e", code: "PT-E", status: "EXPECTED" }),
        otherVoucher({ id: "c", code: "PT-C", status: "CANCELLED" }),
      ],
    });
    expect(card("OTHER_PAYMENT").getAllByText("500.000")).toHaveLength(2);
    expect(
      card("OTHER_PAYMENT").getByText(/không tính vào phải trả/),
    ).toBeInTheDocument();
    expect(screen.getByText("Tiền mặt")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Thao tác khác/ })).toBeNull();
    expect(screen.queryByText("PT-E")).toBeNull();
    fireEvent.click(
      screen.getByRole("button", { name: /1 phiếu dự thu.*1 phiếu đã hủy/ }),
    );
    expect(screen.getByText("PT-E")).toBeInTheDocument();
    expect(screen.getByText("PT-C")).toBeInTheDocument();
  });

  it("phiếu không theo dõi công nợ: ghi rõ số phải thu chỉ để đối chiếu", () => {
    setup({
      lines: [],
      reference: {
        customer: 500_000,
        insurer: null,
        issuesInvoice: false,
        invoices: [],
      },
      otherVouchers: [
        otherVoucher({ voucherType: "RECEIPT", payerType: "KH" }),
      ],
    });
    expect(screen.getByText(/chỉ để đối chiếu/)).toBeInTheDocument();
    expect(card("RECEIVABLE").getAllByText("500.000")).toHaveLength(2);
    expect(card("RECEIVABLE").queryByRole("button")).toBeNull();
  });

  it("chi khác nói rõ không nằm trong số phải trả ở thẻ trên", () => {
    setup({ otherVouchers: [otherVoucher()] });
    expect(
      card("OTHER_PAYMENT").getByText(
        "Đã chi cho phiếu này, không nằm trong 3.200.000 phải trả ở trên",
      ),
    ).toBeInTheDocument();
  });

  it("điện thoại: mỗi hạng mục một mục danh sách, không dùng bảng, bỏ ô trống", () => {
    window.innerWidth = 390;
    setup();
    expect(screen.queryByRole("table")).toBeNull();
    expect(card("RECEIVABLE").getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByText("Sao kê")).toHaveLength(1);
    expect(screen.getByText("PT-0012")).toBeInTheDocument();
  });

  it("phiếu chưa có khoản nào", () => {
    setup({ lines: [] });
    expect(screen.getByText(/chưa có khoản/)).toBeInTheDocument();
  });
});
