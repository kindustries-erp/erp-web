import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  toJournalForm,
  type JournalEntry,
  type JournalStatus,
} from "../../../domain/journalEntry";
import { JournalEntryFormSections } from "./JournalEntryFormSections";

const t = (_key: string, fallback?: string) => fallback ?? "";
const line = (code: string, debit: number, credit: number) => ({
  id: "l" + code,
  accountId: code,
  accountCode: code,
  accountName: null,
  branchId: "b1",
  invoiceFlag: 1,
  debit,
  credit,
  description: null,
});
const entry = (pairStatus: JournalStatus = "PENDING"): JournalEntry => ({
  id: "e1",
  entryNo: null,
  sourceType: "MANUAL",
  sourceId: null,
  status: "PENDING",
  origin: "AUTO",
  manuallyEdited: false,
  isStale: false,
  entryDate: "2026-12-25",
  documentDate: null,
  description: "Chốt phiếu nhập",
  subjectName: "NCC A",
  reference: null,
  totalAmount: 500,
  invoiceFlag: 1,
  branchIds: ["b1"],
  warnings: [],
  statusReason: null,
  approvedAt: null,
  lines: [line("335", 500, 0), line("1388", 0, 500)],
  siblings: [
    {
      id: "e0",
      entryNo: null,
      status: pairStatus,
      invoiceFlag: 0,
      totalAmount: 500,
      lines: [line("1388", 500, 0), line("331", 0, 500)],
    },
  ],
});

const setup = (value: JournalEntry, viewing = true) =>
  render(
    <JournalEntryFormSections
      entry={value}
      form={toJournalForm(value)}
      disabled={viewing}
      accounts={[]}
      errorMessage=""
      branchNames={new Map([["b1", "Phổ Quang"]])}
      t={t}
      setForm={vi.fn()}
    />,
  );

describe("JournalEntryFormSections", () => {
  it("xem: thông tin chung, chữ T hai sổ, bảng dòng; chọn tài khoản thì tô dòng", async () => {
    setup(entry());
    expect(screen.getByText("25/12/2026")).toBeInTheDocument();
    expect(screen.getAllByTestId("journal-t-book")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Xóa dòng" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /335/ }));
    const table = screen.getByRole("table", { name: "Dòng định khoản" });
    expect(within(table).getByText("335").closest("tr")).toHaveAttribute(
      "data-highlighted",
      "true",
    );
  });

  it("cặp chưa cùng trạng thái thì nhắc", () => {
    setup(entry("POSTED"));
    expect(screen.getByText(/chưa cùng trạng thái/)).toBeInTheDocument();
  });

  it("sửa: có ô nhập ở từng dòng, vẫn xem được chữ T", () => {
    setup(entry(), false);
    expect(screen.getAllByRole("button", { name: "Xóa dòng" })).toHaveLength(2);
    expect(screen.getAllByTestId("journal-t-book")).toHaveLength(2);
  });
});
