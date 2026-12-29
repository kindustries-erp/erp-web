import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { GarageSettlementList } from "..";
import type { GarageCaseSettlementState } from "../garageCaseSettlement.type";
import {
  caseSettlement,
  insurerLine,
  settlementVoucher,
  unnettedLine,
} from "../mocks/garageCaseSettlement.fixture";

const setup = (data: GarageCaseSettlementState = caseSettlement()) => {
  const on = {
    onAction: vi.fn(),
    onRelease: vi.fn(),
    openDocument: vi.fn(() => undefined as (() => void) | undefined),
  };
  render(<GarageSettlementList data={data} {...on} />);
  return on;
};
const line = (id: string) => within(screen.getByTestId(`settlement-${id}`));

describe("GarageSettlementList", () => {
  it("chia Thu, Chi; mỗi khoản một nút theo việc còn thiếu", () => {
    const { onAction } = setup();
    expect(
      within(screen.getByRole("list", { name: "Thu" })).getAllByTestId(
        /^settlement-/,
      ),
    ).toHaveLength(2);
    fireEvent.click(
      line("d-cus").getByRole("button", { name: "Thu tiền: Khách: Anh A" }),
    );
    expect(onAction).toHaveBeenCalledWith(
      expect.objectContaining({ debtId: "d-cus" }),
    );
    expect(
      line("d-ins").getByRole("button", { name: /^Bổ sung/ }),
    ).toBeInTheDocument();
    expect(
      line("d-sup").getByRole("button", { name: /^Chi tiền/ }),
    ).toBeInTheDocument();
    expect(line("d-stock").getByText("Theo dõi ở đơn mua")).toBeInTheDocument();
    expect(line("d-stock").queryByRole("button")).toBeNull();
  });

  it("hóa đơn đã gắn vào phiếu mà chưa cấn thì nói rõ; chưa có phiếu thì không có hàng Sao kê", () => {
    setup();
    expect(line("d-cus").getByText("C26T-101")).toBeInTheDocument();
    expect(line("d-cus").getByText(/có trong phiếu/)).toBeInTheDocument();
    expect(line("d-cus").getByText("Chưa cấn")).toBeInTheDocument();
    expect(line("d-cus").queryByText("Sao kê")).toBeNull();
    expect(line("d-ins").getByText("Chưa gắn")).toBeInTheDocument();
  });

  it("sao kê và hóa đơn đủ mà chưa cấn với nhau: không báo Xong, có nút Bổ sung", () => {
    setup(caseSettlement({ lines: [unnettedLine()] }));
    expect(line("d-ins").getByText("Chưa cấn với hóa đơn")).toBeInTheDocument();
    expect(line("d-ins").queryByText("Xong")).toBeNull();
    expect(
      line("d-ins").getByRole("button", { name: /^Bổ sung/ }),
    ).toBeInTheDocument();
  });

  it("gỡ đúng chứng từ: phiếu, sao kê, hóa đơn", () => {
    const statement = { id: "b-720", code: "BNK-0720", date: null };
    const voucher = settlementVoucher({ statement, needsStatement: false });
    const { onRelease } = setup(
      caseSettlement({
        lines: [insurerLine({ vouchers: [voucher], todo: [] })],
      }),
    );
    expect(line("d-ins").getByText("Xong")).toBeInTheDocument();
    for (const name of ["Hủy phiếu PT-0012", "Gỡ BNK-0720", "Gỡ C26T-102"]) {
      fireEvent.click(screen.getByRole("button", { name }));
    }
    expect(onRelease.mock.calls.map(([, target]) => target)).toEqual([
      { kind: "voucher", voucher, code: "PT-0012" },
      { kind: "statement", voucher, code: "BNK-0720" },
      { kind: "invoice", allocationId: "a-102", code: "C26T-102" },
    ]);
  });

  it("không có quyền thì chỉ xem; sao kê không được xem thì không lộ mã", () => {
    setup(
      caseSettlement({
        permissions: {
          pay: false,
          statement: false,
          cancel: false,
          invoice: false,
          net: false,
        },
        lines: [
          insurerLine({
            vouchers: [
              settlementVoucher({
                statementHidden: true,
                needsStatement: false,
              }),
            ],
          }),
        ],
      }),
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText(/không có quyền xem/)).toBeInTheDocument();
  });

  it("tiền mặt không cần sao kê; bấm mã thì mở chứng từ", () => {
    const open = vi.fn();
    render(
      <GarageSettlementList
        data={caseSettlement({
          lines: [
            insurerLine({
              vouchers: [
                settlementVoucher({ isCash: true, needsStatement: false }),
              ],
            }),
          ],
        })}
        onAction={vi.fn()}
        onRelease={vi.fn()}
        openDocument={({ kind }) => (kind === "voucher" ? open : undefined)}
      />,
    );
    expect(screen.getByText(/tiền mặt/)).toBeInTheDocument();
    expect(screen.queryByText("Sao kê")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Xem PT-0012" }));
    expect(open).toHaveBeenCalled();
  });

  it("phiếu chưa có khoản nào", () => {
    setup(caseSettlement({ lines: [] }));
    expect(screen.getByText(/chưa có khoản/)).toBeInTheDocument();
  });
});
