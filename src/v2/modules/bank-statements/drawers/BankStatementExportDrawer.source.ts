import {
  bankStatementExportApi,
  cashflowManagementExportApi,
  type BankStatementExportApi,
} from "../api/bankStatementExportApi";
import type { BankStatementExportQuery } from "../api/dtos/bankStatementExport.dto";
import type { BankStatementExportVariant } from "../hooks/useBankStatementExportProgress";
import {
  buildExportPayload,
  buildExportPayloadV2,
  type BankStatementExportPayloadInput,
} from "./BankStatementExportDrawer.helper";

export interface BankStatementExportSource {
  api: BankStatementExportApi;
  buildPayload: (
    input: BankStatementExportPayloadInput,
  ) => BankStatementExportQuery;
}

const SOURCES: Record<BankStatementExportVariant, BankStatementExportSource> = {
  legacy: { api: bankStatementExportApi, buildPayload: buildExportPayload },
  cashflow: {
    api: cashflowManagementExportApi,
    buildPayload: buildExportPayloadV2,
  },
};

/** Chọn API và cách dựng payload theo nguồn xuất (V1 mặc định, hoặc dòng tiền V2). */
export const resolveBankStatementExportSource = (
  variant: BankStatementExportVariant = "legacy",
): BankStatementExportSource => SOURCES[variant];
