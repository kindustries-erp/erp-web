import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { JournalEntryLine } from "../../../domain/journalEntry";
import { JournalLineDimensions } from "./JournalLineDimensions";

const t = (_key: string, fallback?: string) => fallback ?? "";

const line = (patch: Partial<JournalEntryLine>): JournalEntryLine => ({
  id: "l1",
  accountId: "a1",
  accountCode: "1561011",
  accountName: "Hàng hóa PQ",
  branchId: null,
  invoiceFlag: null,
  debit: 100,
  credit: 0,
  description: null,
  ...patch,
});

describe("JournalLineDimensions", () => {
  it("ẩn khi không dòng nào mang chi nhánh hay cờ hóa đơn", () => {
    const { container } = render(
      <JournalLineDimensions lines={[line({})]} t={t} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("hiện tài khoản, tên chi nhánh và có hay không hóa đơn", () => {
    render(
      <JournalLineDimensions
        lines={[
          line({ branchId: "b1", invoiceFlag: 1 }),
          line({ id: "l2", accountCode: "131", invoiceFlag: 0 }),
        ]}
        branchNames={new Map([["b1", "Phổ Quang"]])}
        t={t}
      />,
    );
    expect(screen.getByText("1561011")).toBeInTheDocument();
    expect(screen.getByText("Phổ Quang · Có hóa đơn")).toBeInTheDocument();
    expect(
      screen.getByText("Chưa có chi nhánh · Không hóa đơn"),
    ).toBeInTheDocument();
  });
});
