import { describe, expect, it } from "vitest";
import type { CashflowSourceType } from "../../../api/dtos/cashflowManagement.dto";
import { buildCashflowManagementColumns } from "./cashflowManagement.columns";
import {
  applyCashflowViewLayout,
  CASHFLOW_MANAGEMENT_VIEWS,
  CashflowManagementView,
} from "./cashflowManagement.views";

const columnsOf = (sourceType: CashflowSourceType) =>
  buildCashflowManagementColumns((key) => key, {
    sourceType,
    openDetail: () => undefined,
    branchOptions: [],
  });
const shownKeys = (
  sourceType: CashflowSourceType,
  view: CashflowManagementView,
) =>
  applyCashflowViewLayout(columnsOf(sourceType), view)
    .filter((column) => !column.defaultHidden)
    .map((column) => column.key);

describe("applyCashflowViewLayout", () => {
  it("Tổng quan của sao kê: Loại đứng đầu, 10 cột đúng thứ tự", () => {
    expect(shownKeys("BANK", CashflowManagementView.OVERVIEW)).toEqual([
      "voucherType",
      "transDate",
      "bankCode",
      "accountNumber",
      "referenceNumber",
      "description",
      "signedAmount",
      "balance",
      "partnerName",
      "cashflowPurpose",
    ]);
  });

  it("Đối soát hóa đơn: cụm hóa đơn và cấn trừ đứng ngay sau Số tiền", () => {
    expect(shownKeys("BANK", CashflowManagementView.RECONCILE)).toEqual([
      "voucherType",
      "transDate",
      "accountNumber",
      "referenceNumber",
      "description",
      "partnerName",
      "signedAmount",
      "invoiceStatus",
      "invoiceNo",
      "linkStatus",
      "netoffStatus",
      "unnettedAmount",
    ]);
  });

  it("sổ quỹ thay cột tài khoản bằng cột Sổ quỹ ở cả hai chế độ", () => {
    for (const view of [
      CashflowManagementView.OVERVIEW,
      CashflowManagementView.RECONCILE,
    ]) {
      const keys = shownKeys("CASH", view);
      expect(keys[2]).toBe("accountName");
      expect(keys).not.toContain("accountNumber");
    }
  });

  it("Tất cả cột: giữ nguyên cột và thứ tự", () => {
    const columns = columnsOf("BANK");
    expect(
      applyCashflowViewLayout(columns, CashflowManagementView.ALL_COLUMNS),
    ).toEqual(columns);
    expect(columns).toHaveLength(19);
  });

  it.each(["BANK", "CASH"] as const)(
    "%s: không chế độ nào làm rơi cột",
    (sourceType) => {
      const all = columnsOf(sourceType).map((column) => column.key);
      for (const view of CASHFLOW_MANAGEMENT_VIEWS) {
        const keys = applyCashflowViewLayout(columnsOf(sourceType), view).map(
          (column) => column.key,
        );
        expect([...keys].sort()).toEqual([...all].sort());
      }
    },
  );
});
