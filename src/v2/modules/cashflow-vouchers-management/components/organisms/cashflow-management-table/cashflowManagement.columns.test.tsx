import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { CashflowManagementRow } from "../../../api/dtos/cashflowManagement.dto";
import { buildCashflowManagementColumns } from "./cashflowManagement.columns";

const t = (key: string) => key;

const row = {
  id: "v1",
  voucherCode: "BK-1",
  creditAmount: 1500000,
  debitAmount: 0,
  branchIds: ["b1", "b2"],
  invoices: [
    { invoiceId: "i1", kind: "LINK", serialNo: "C26T", invoiceNo: "12" },
  ],
} as unknown as CashflowManagementRow;

const cols = () =>
  buildCashflowManagementColumns(t, {
    openDetail: vi.fn(),
    branchOptions: [
      { value: "b1", label: "HN — Hà Nội" },
      { value: "b2", label: "SG — Sài Gòn" },
    ],
  });

const cellOf = (key: string, r = row) =>
  cols()
    .find((c) => c.key === key)
    ?.cell?.(r, 0);

describe("buildCashflowManagementColumns", () => {
  it("khóa cột trùng khóa API, có tổng thu và chi", () => {
    const list = cols();
    expect(list.map((c) => c.key)).toEqual([
      "transDate",
      "accountName",
      "referenceNumber",
      "description",
      "creditAmount",
      "debitAmount",
      "balance",
      "partnerName",
      "cashflowClassification",
      "cashflowPurpose",
      "invoiceNo",
      "linkStatus",
      "branchIds",
    ]);
    expect(list.filter((c) => c.summary).map((c) => c.key)).toEqual([
      "creditAmount",
      "debitAmount",
    ]);
    expect(list.find((c) => c.key === "accountName")?.filter).toBeUndefined();
    expect(list.find((c) => c.key === "branchIds")?.filter).toBeUndefined();
  });

  it("hiện số hóa đơn, trạng thái đã link và mã chi nhánh", () => {
    render(
      <>
        {cellOf("invoiceNo")}
        {cellOf("linkStatus")}
        {cellOf("branchIds")}
      </>,
    );
    expect(screen.getByText("C26T 12")).toBeInTheDocument();
    expect(
      screen.getByText("v2.cashflowManagement.linkStatus.LINKED"),
    ).toBeInTheDocument();
    expect(screen.getByText("HN, SG")).toBeInTheDocument();
  });

  it("dòng chưa có hóa đơn báo chưa link; cột chi trống khi bằng 0", () => {
    render(<>{cellOf("linkStatus", { ...row, invoices: [] })}</>);
    expect(
      screen.getByText("v2.cashflowManagement.linkStatus.UNLINKED"),
    ).toBeInTheDocument();
    expect(cellOf("debitAmount")).toBeNull();
  });
});
