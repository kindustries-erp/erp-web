import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { JournalTDiagram } from "./JournalTDiagram";

const t = (_key: string, fallback?: string) => fallback ?? "";
const line = (
  accountCode: string,
  accountName: string,
  debit: number,
  credit: number,
) => ({ accountId: accountCode, accountCode, accountName, debit, credit });

const withInvoice = {
  id: "e1",
  status: "PENDING" as const,
  invoiceFlag: 1,
  lines: [
    line("335011", "Chi phí phải trả", 500000, 0),
    line("1563011", "Phụ tùng", 0, 300000),
    line("1388011", "Phải thu khác", 0, 200000),
  ],
};
const noInvoice = {
  id: "e0",
  status: "PENDING" as const,
  invoiceFlag: 0,
  lines: [
    line("1563010", "Phụ tùng", 300000, 0),
    line("1388010", "Phải thu khác", 200000, 0),
    line("331010", "Phải trả người bán", 0, 500000),
  ],
};

const num = (value: number) => value.toLocaleString("vi-VN");

describe("JournalTDiagram", () => {
  it("một bút toán một chữ T: Nợ bên trái, Có bên phải, tổng bằng nhau", () => {
    render(<JournalTDiagram current={withInvoice} t={t} />);
    expect(screen.getAllByTestId("journal-t-book")).toHaveLength(1);
    const debit = within(screen.getByTestId("journal-t-debit"));
    const credit = within(screen.getByTestId("journal-t-credit"));
    expect(debit.getByText("335011")).toBeInTheDocument();
    expect(debit.queryByText("1563011")).toBeNull();
    expect(credit.getByText("1563011")).toBeInTheDocument();
    expect(screen.getByText("Đã cân")).toBeInTheDocument();
    expect(screen.queryByText("Cả hai sổ")).toBeNull();
    expect(screen.queryByTestId("journal-inter-book-check")).toBeNull();
  });

  it("hai sổ: hai chữ T cạnh nhau, kiểm 1388, chọn xem một sổ", async () => {
    const onOpenEntry = vi.fn();
    render(
      <JournalTDiagram
        current={noInvoice}
        pair={[withInvoice]}
        onOpenEntry={onOpenEntry}
        t={t}
      />,
    );
    const books = screen.getAllByTestId("journal-t-book");
    expect(books[0]).toHaveTextContent("Sổ có hóa đơn");
    expect(books[1]).toHaveTextContent("Đang mở");
    expect(screen.getByTestId("journal-inter-book-check")).toHaveTextContent(
      `Nợ ${num(200000)}, Có ${num(200000)}, còn 0`,
    );
    await userEvent.click(screen.getByText("Mở bút toán này"));
    expect(onOpenEntry).toHaveBeenCalledWith("e1");
    await userEvent.click(
      screen.getByRole("button", { name: "Không hóa đơn" }),
    );
    expect(screen.getAllByTestId("journal-t-book")).toHaveLength(1);
  });

  it("1388 hai sổ không bù nhau thì báo", () => {
    render(
      <JournalTDiagram
        current={withInvoice}
        pair={[{ ...noInvoice, lines: noInvoice.lines.slice(0, 1) }]}
        t={t}
      />,
    );
    expect(screen.getByTestId("journal-inter-book-check")).not.toBeNull();
    expect(screen.getByText(/Hai sổ chưa bù nhau/)).toBeInTheDocument();
    expect(screen.getByText(/^Lệch/)).toBeInTheDocument();
  });

  it("bấm tài khoản của bút toán đang mở thì báo ra ngoài", async () => {
    const onPickAccount = vi.fn();
    render(
      <JournalTDiagram
        current={withInvoice}
        activeAccountId="335011"
        onPickAccount={onPickAccount}
        t={t}
      />,
    );
    const button = screen.getByRole("button", { name: /335011/ });
    expect(button).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(button);
    expect(onPickAccount).toHaveBeenCalledWith("335011");
  });
});
