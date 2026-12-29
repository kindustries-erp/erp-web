import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { JournalLinesTable } from "./JournalLinesTable";

const t = (_key: string, fallback?: string) => fallback ?? "";
const line = (id: string, debit: number, credit: number, branchId = "b1") => ({
  id,
  accountId: id,
  accountCode: id,
  accountName: "Tên " + id,
  branchId,
  invoiceFlag: 1,
  debit,
  credit,
  description: "Dòng " + id,
});

describe("JournalLinesTable", () => {
  it("có cột Nợ, Có, chi nhánh, dòng tổng, và tô dòng của tài khoản đang chọn", () => {
    render(
      <JournalLinesTable
        lines={[line("1561", 700, 0), line("331", 0, 700, "b9")]}
        branchNames={new Map([["b1", "Phổ Quang"]])}
        activeAccountId="331"
        t={t}
      />,
    );
    const [, first, second, total] = screen.getAllByRole("row");
    expect(within(first).getByText("Phổ Quang")).toBeInTheDocument();
    expect(first).not.toHaveAttribute("data-highlighted");
    expect(second).toHaveAttribute("data-highlighted", "true");
    expect(within(total).getAllByText("700")).toHaveLength(2);
    expect(screen.getByText("Dòng 1561")).toBeInTheDocument();
  });
});
