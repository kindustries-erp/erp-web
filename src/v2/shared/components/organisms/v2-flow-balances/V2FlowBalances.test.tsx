import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FlowBalance } from "@/v2/shared/api/flowResult";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { V2FlowBalances } from "./V2FlowBalances";

const balance = (patch: Partial<FlowBalance> = {}): FlowBalance => ({
  ref: { type: "INVOICE", id: "1", code: "HD-1" },
  total: 2000,
  used: 500,
  adding: 1000,
  remaining: 500,
  ...patch,
});
const cells = (row: number) =>
  within(screen.getAllByRole("row")[row])
    .getAllByRole("cell")
    .map((cell) => cell.textContent);

describe("V2FlowBalances", () => {
  beforeEach(() => useV2LocaleStore.setState({ locale: "vi" }));

  afterEach(() => vi.restoreAllMocks());

  it("không có số dư thì không hiện gì", () => {
    const { container } = render(<V2FlowBalances balances={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("hiện tiền, dấu của phần thêm hoặc trả lại, và báo vượt bằng chữ", () => {
    render(
      <V2FlowBalances
        balances={[
          balance(),
          balance({ adding: -500, remaining: 2000 }),
          balance({ adding: 1800, remaining: -300 }),
        ]}
      />,
    );
    expect(screen.getByRole("table", { name: "Số dư sau lệnh" })).toBeTruthy();
    expect(cells(1)).toEqual(["HD-1", "2.000 đ", "500 đ", "+1.000 đ", "500 đ"]);
    expect(cells(2)[3]).toBe("-500 đ");
    expect(cells(3)[4]).toBe("Vượt 300 đ");
    expect(screen.getByText("Vượt 300 đ").className).toContain(
      "text-destructive",
    );
  });

  it("số lượng giữ phần lẻ, không có đơn vị tiền; đổi được tên cột", () => {
    render(
      <V2FlowBalances
        unit="quantity"
        labels={{ total: "Đặt" }}
        balances={[balance({ total: 2.125 })]}
      />,
    );
    expect(cells(1)[1]).toBe("2,125");
    expect(screen.getByRole("columnheader", { name: "Đặt" })).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Còn lại" })).toBeTruthy();
  });

  it("chứng từ chưa có mã và nhãn loại chứng từ", () => {
    render(
      <V2FlowBalances
        typeLabels={{ INVOICE: "Hóa đơn" }}
        balances={[
          balance({ ref: { type: "INVOICE", id: "1", code: null } }),
          balance({ ref: { type: "CASHFLOW", id: "2", code: "SK-1" } }),
        ]}
      />,
    );
    expect(cells(1)[0]).toBe("Chưa có mãHóa đơn");
    expect(cells(2)[0]).toBe("SK-1");
  });

  it("màn hẹp đưa Lần này và Còn lại lên trước", () => {
    vi.spyOn(viewportHook, "useViewport").mockReturnValue({
      width: 390,
      height: 844,
      isMobile: true,
      isTablet: false,
      isDesktop: false,
    });
    render(<V2FlowBalances balances={[balance()]} />);
    expect(
      screen.getAllByRole("columnheader").map((th) => th.textContent),
    ).toEqual(["Chứng từ", "Lần này", "Còn lại", "Tổng", "Đã dùng"]);
    expect(cells(1)[2]).toBe("500 đ");
  });

  it("có bản tiếng Anh", () => {
    useV2LocaleStore.setState({ locale: "en" });
    render(<V2FlowBalances balances={[balance({ remaining: -1 })]} />);
    expect(cells(1)[4]).toBe("Over by 1 đ");
  });
});
