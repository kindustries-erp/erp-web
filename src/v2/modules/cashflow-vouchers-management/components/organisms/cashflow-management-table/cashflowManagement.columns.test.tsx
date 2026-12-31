import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { CashflowManagementRow } from "../../../api/dtos/cashflowManagement.dto";
import { buildCashflowManagementColumns } from "./cashflowManagement.columns";

const t = (key: string) => key;

const row = {
  id: "v1",
  voucherCode: "BK-1",
  voucherType: "RECEIPT",
  status: "PAID",
  amount: 1500000,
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
  it("khóa cột trùng khóa API, một cột Số tiền có tổng thu − chi", () => {
    const list = cols();
    expect(list.map((c) => c.key)).toEqual([
      "voucherType",
      "transDate",
      "periodDate",
      "bankCode",
      "accountNumber",
      "referenceNumber",
      "description",
      "signedAmount",
      "balance",
      "partnerName",
      "cashflowClassification",
      "cashflowPurpose",
      "invoiceStatus",
      "accounting",
      "invoiceNo",
      "linkStatus",
      "netoffStatus",
      "unnettedAmount",
      "branchIds",
    ]);
    expect(list.filter((c) => c.summary).map((c) => c.key)).toEqual([
      "signedAmount",
    ]);
    expect(list.find((c) => c.key === "bankCode")?.filter).toBeDefined();
    expect(list.find((c) => c.key === "accountNumber")?.filter).toBeDefined();
    expect(list.find((c) => c.key === "branchIds")?.filter).toBeUndefined();
  });

  it("cột Loại đứng đầu ở cả hai nguồn, chỉ lọc Thu và Chi", () => {
    for (const sourceType of ["BANK", "CASH"] as const) {
      const first = buildCashflowManagementColumns(t, {
        sourceType,
        openDetail: vi.fn(),
        branchOptions: [],
      })[0]!;
      expect(first.key).toBe("voucherType");
      expect(first.filter?.filterOptions?.map((o) => o.value)).toEqual([
        "RECEIPT",
        "PAYMENT",
      ]);
    }
  });

  it("tab CASH giữ cột accountName (Sổ quỹ) kèm filter", () => {
    const list = buildCashflowManagementColumns(t, {
      sourceType: "CASH",
      openDetail: vi.fn(),
      branchOptions: [],
    });
    expect(list.map((c) => c.key)).toContain("accountName");
    expect(list.map((c) => c.key)).not.toContain("bankCode");
    expect(list.map((c) => c.key)).not.toContain("accountNumber");
    expect(list.find((c) => c.key === "accountName")?.filter).toBeDefined();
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

  it("dòng chưa có hóa đơn báo chưa link", () => {
    render(<>{cellOf("linkStatus", { ...row, invoices: [] })}</>);
    expect(
      screen.getByText("v2.cashflowManagement.linkStatus.UNLINKED"),
    ).toBeInTheDocument();
  });

  it("trạng thái cấn trừ và số còn chưa cấn", () => {
    const partial = {
      ...row,
      netoffStatus: "PARTIAL",
      unnettedAmount: 500000,
    } as CashflowManagementRow;
    render(
      <>
        {cellOf("netoffStatus", partial)}
        {cellOf("unnettedAmount", partial)}
      </>,
    );
    expect(
      screen.getByText("v2.cashflowManagement.netoffStatus.PARTIAL"),
    ).toBeInTheDocument();
    expect(screen.getByText(/500\.000/)).toBeInTheDocument();
  });

  it("số tiền có dấu: thu dương, chi âm", () => {
    const payment = { ...row, voucherType: "PAYMENT" } as CashflowManagementRow;
    render(
      <>
        {cellOf("signedAmount")}
        {cellOf("signedAmount", payment)}
      </>,
    );
    expect(screen.getByText(/^\+1\.500\.000/)).toBeInTheDocument();
    expect(screen.getByText(/^−1\.500\.000/)).toBeInTheDocument();
  });
});
