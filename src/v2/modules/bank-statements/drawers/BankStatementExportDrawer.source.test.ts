import { describe, expect, it } from "vitest";
import {
  bankStatementExportApi,
  cashflowManagementExportApi,
} from "../api/bankStatementExportApi";
import {
  buildExportPayload,
  buildExportPayloadV2,
} from "./BankStatementExportDrawer.helper";
import { resolveBankStatementExportSource } from "./BankStatementExportDrawer.source";

describe("resolveBankStatementExportSource", () => {
  it("mặc định là V1: API bank-transactions-core và payload startDate/endDate", () => {
    const source = resolveBankStatementExportSource();
    expect(source.api).toBe(bankStatementExportApi);
    expect(source.buildPayload).toBe(buildExportPayload);
  });

  it("cashflow: API dòng tiền V2 và payload date_from/date_to", () => {
    const source = resolveBankStatementExportSource("cashflow");
    expect(source.api).toBe(cashflowManagementExportApi);
    expect(source.buildPayload).toBe(buildExportPayloadV2);
  });
});
