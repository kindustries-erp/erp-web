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
const group = (id: string) => within(screen.getByTestId(`settlement-${id}`));
const width = window.innerWidth;

afterEach(() => {
  window.innerWidth = width;
});

describe("GarageReconciliationTable", () => {
  it("đầu nhóm có số tiền, chỗ còn thiếu và một nút theo việc còn thiếu", () => {
    const { onAction } = setup();
    expect(group("d-cus").getByText("Còn thu 3.500.000")).toBeInTheDocument();
    expect(
      group("d-cus").getByText("Thiếu hóa đơn 3.500.000"),
    ).toBeInTheDocument();
    fireEvent.click(
      group("d-cus").getByRole("button", { name: "Thu tiền: Khách: Anh A" }),
    );
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ debtId: "d-cus" }),
    );
    group("d-ins").getByRole("button", { name: /^Bổ sung/ });
    group("d-sup").getByRole("button", { name: /^Chi tiền/ });
    expect(group("d-stock").queryByRole("button")).toBeNull();
    expect(screen.getAllByText("Theo dõi ở đơn mua")).not.toHaveLength(0);
  });

  it("đọc ngang một dòng thấy phiếu, sao kê, hóa đơn, số tiền, tình trạng; gỡ đúng chứng từ", () => {
    const voucher = settlementVoucher({
      statement: bankStatement("BNK-0720"),
      needsStatement: false,
    });
    const { onRelease } = setup({
      lines: [insurerLine({ vouchers: [voucher], todo: [] })],
    });
    const row = screen.getByRole("row", { name: /PT-0012/ });
    for (const text of ["BNK-0720", "C26T-102", "Khớp", "20/07/2026"])
      expect(within(row).getByText(text)).toBeInTheDocument();
    for (const name of ["Hủy phiếu PT-0012", "Gỡ BNK-0720", "Gỡ C26T-102"])
      fireEvent.click(within(row).getByRole("button", { name }));
    expect(onRelease.mock.calls.map(([, target]) => target)).toEqual([
      { kind: "voucher", voucher, code: "PT-0012" },
      { kind: "statement", voucher, code: "BNK-0720" },
      { kind: "invoice", allocationId: "a-102", code: "C26T-102" },
    ]);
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

  it("khoản khác nằm trong bảng, không có nút gỡ; dự thu và đã hủy thu gọn một dòng", () => {
    setup({
      lines: [],
      otherVouchers: [
        otherVoucher(),
        otherVoucher({ id: "e", code: "PT-E", status: "EXPECTED" }),
        otherVoucher({ id: "c", code: "PT-C", status: "CANCELLED" }),
      ],
    });
    expect(
      group("OTHER_PAYMENT").getByText("Đã chi 500.000"),
    ).toBeInTheDocument();
    expect(screen.getByText("Tiền mặt")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Hủy phiếu/ })).toBeNull();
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
    expect(group("CUSTOMER").getByText("Phải thu 500.000")).toBeInTheDocument();
    expect(group("CUSTOMER").queryByRole("button")).toBeNull();
  });

  it("điện thoại: mỗi dòng một thẻ, không dùng bảng", () => {
    window.innerWidth = 390;
    setup();
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.getAllByText("Sao kê").length).toBeGreaterThan(1);
    expect(screen.getByText("PT-0012")).toBeInTheDocument();
  });

  it("phiếu chưa có khoản nào", () => {
    setup({ lines: [] });
    expect(screen.getByText(/chưa có khoản/)).toBeInTheDocument();
  });
});
