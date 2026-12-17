import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import type { GarageVoucherCaseSplitItem } from "../garageVoucherCaseSplit.rule";
import { GarageVoucherCaseSplitList } from "./GarageVoucherCaseSplitList";

const items: GarageVoucherCaseSplitItem[] = [
  {
    key: "1",
    caseId: "a",
    caseCode: "DV-1",
    amount: 600,
    revenue: 3000,
    balance: 500,
  },
  {
    key: "2",
    caseId: "b",
    caseCode: "DV-2",
    amount: 300,
    revenue: 1000,
    balance: 900,
  },
];

const setup = (
  props: Partial<React.ComponentProps<typeof GarageVoucherCaseSplitList>> = {},
) => {
  const onChange = vi.fn();
  render(
    <GarageVoucherCaseSplitList
      total={1000}
      items={items}
      onChange={onChange}
      renderCasePicker={(item) => <span>{item.caseCode ?? "chọn"}</span>}
      voucherType="RECEIPT"
      {...props}
    />,
  );
  return onChange;
};
const amounts = (onChange: ReturnType<typeof vi.fn>) =>
  (onChange.mock.lastCall?.[0] as GarageVoucherCaseSplitItem[]).map(
    (i) => i.amount,
  );

describe("GarageVoucherCaseSplitList", () => {
  it("hiện từng dòng, tổng đã chia và cảnh báo vượt còn nợ", () => {
    setup();
    expect(screen.getByText("DV-1")).toBeInTheDocument();
    expect(screen.getByText("DV-2")).toBeInTheDocument();
    expect(
      screen.getByTestId("garage-voucher-case-split-list-total").textContent,
    ).toMatch(/^Đã chia 900.*\/ 1\.000/);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("chia đều và theo tỷ trọng doanh thu ghi đè số tiền", () => {
    const onChange = setup();
    fireEvent.click(screen.getByRole("button", { name: "Chia đều" }));
    expect(amounts(onChange)).toEqual([500, 500]);
    fireEvent.click(
      screen.getByRole("button", { name: "Theo tỷ trọng doanh thu" }),
    );
    expect(amounts(onChange)).toEqual([750, 250]);
  });

  it("khóa nút theo doanh thu khi doanh thu bằng 0, ẩn nút chia khi < 2 dòng", () => {
    setup({ items: items.map((i) => ({ ...i, revenue: 0 })) });
    expect(
      screen.getByRole("button", { name: "Theo tỷ trọng doanh thu" }),
    ).toBeDisabled();
  });

  it("ẩn nút chia nhanh khi chỉ có 1 dòng hoặc chưa có số tiền", () => {
    setup({ items: [items[0]] });
    expect(screen.queryByRole("button", { name: "Chia đều" })).toBeNull();
  });

  it("báo đỏ khi tổng vượt số tiền phiếu", () => {
    setup({ total: 800 });
    expect(screen.getByRole("alert").textContent).toContain(
      "Tổng cấn trừ vượt số tiền phiếu",
    );
  });

  it("sửa tay số tiền, xóa dòng và thêm dòng với phần chưa chia", () => {
    const onChange = setup();
    const input = screen.getAllByRole("textbox", { name: "Số tiền cấn" })[1];
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "350" } });
    expect(amounts(onChange)).toEqual([600, 350]);
    fireEvent.click(
      screen.getAllByRole("button", { name: "Bỏ phiếu DV này" })[0],
    );
    expect(amounts(onChange)).toEqual([300]);
    fireEvent.click(screen.getByRole("button", { name: "Thêm phiếu DV" }));
    const added = onChange.mock.lastCall?.[0] as GarageVoucherCaseSplitItem[];
    expect(added).toHaveLength(3);
    expect(added[2]).toMatchObject({ caseId: null, amount: 100 });
  });

  it("danh sách rỗng hiện ghi chú, không có dòng tổng", () => {
    setup({ items: [] });
    expect(
      screen.getByText("Chưa gắn phiếu dịch vụ: phiếu không trừ công nợ"),
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("garage-voucher-case-split-list-total"),
    ).toBeNull();
  });

  it("khối công nợ nằm hàng riêng trải hết bề ngang (không nằm trong cột số tiền)", () => {
    setup({
      items: [
        { key: "a", caseId: "c1", caseCode: "SC-1", amount: 100, cost: 50 },
      ],
    });
    const block = screen.getByTestId("garage-voucher-case-financials");
    expect(block.parentElement?.className).toContain("sm:col-span-full");
  });

  it("nút xóa nằm cạnh ô số tiền, trước bảng công nợ (không rớt xuống cuối dòng)", () => {
    setup({
      items: [
        { key: "a", caseId: "c1", caseCode: "SC-1", amount: 100, cost: 50 },
      ],
    });
    const row = screen.getByTestId("garage-voucher-case-split-row-0");
    const remove = screen.getByRole("button", { name: "Bỏ phiếu DV này" });
    const table = screen.getByTestId("garage-voucher-case-financials");
    expect(
      remove.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(row.contains(remove)).toBe(true);
  });

  it("hiện chú thích phần dư khi tổng cấn trừ nhỏ hơn tổng tiền phiếu", () => {
    setup({ total: 1000 });
    expect(
      screen.getByTestId("garage-voucher-case-split-list-total").textContent,
    ).toMatch(/Còn dư 100.*chưa cấn phiếu DV/);
  });
});
