import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type {
  DebtDirection,
  DebtExcessCasesResult,
  DebtGroupCaseRow,
  DebtGroupCasesResult,
  DebtHorizonCasesResult,
} from "@/v2/core/debts";
import { debtGroupRow } from "./debtsGarage.fixtures";

/** Dữ liệu giả cho story (không phải dữ liệu thật). */
const caseRow = (over: Partial<DebtGroupCaseRow>): DebtGroupCaseRow => {
  const { groupBy, groupKey, groupLabel, licensePlates, ...amounts } =
    debtGroupRow();
  void groupBy;
  void groupKey;
  void groupLabel;
  void licensePlates;
  return {
    ...amounts,
    caseCount: 1,
    caseId: "00000000-0000-4000-8000-000000000001",
    caseCode: "GR-PDV2611-0001",
    statusName: "Kết thúc",
    licensePlate: "30A12345",
    customerName: "Khách mẫu A",
    ...over,
  };
};

const metric = (v: number) => ({ total: v, pageSubtotal: v, cumulative: v });

export const storyCasesResult = (
  direction: DebtDirection,
): DebtGroupCasesResult => {
  const items = [
    caseRow({ balanceAmount: 6_000_000, maxAgingDays: 15 }),
    caseRow({
      caseId: "00000000-0000-4000-8000-000000000002",
      caseCode: "GR-PDV2610-0007",
      balanceAmount: 4_000_000,
      maxAgingDays: 72,
    }),
  ];
  return {
    items,
    total: items.length,
    summaries: {
      balanceAmount: metric(10_000_000),
      totalAmount: metric(12_000_000),
    },
    extra: {
      group: debtGroupRow(
        direction === "PAYABLE"
          ? { customerBalance: 0, supplierBalance: 10_000_000 }
          : { insurerBalance: 3_000_000, customerBalance: 7_000_000 },
      ),
      breakdown: [],
    },
  };
};

export const storyHorizonResult: DebtHorizonCasesResult = {
  items: [
    {
      id: "h-1",
      caseId: "00000000-0000-4000-8000-000000000001",
      soChungTu: "GR-PDV2611-0001",
      bienSoXe: "30A12345",
      accountKey: "MAIN",
      customerCode: "KH0001",
      customerName: "Khách mẫu A",
      totalAmount: 12_000_000,
      paidAmount: 2_000_000,
      balanceAmount: 10_000_000,
      completionDate: "2026-10-20",
      agingDays: 45,
      branchExternalId: null,
      status: "Kết thúc",
      description: "",
    },
  ],
  total: 1,
  summary: {
    horizon: "overdue31To60",
    horizonLabel: "Quá hạn 31–60 ngày",
    receivableAmount: 10_000_000,
    receivableTotalAmount: 12_000_000,
    receivedAmount: 2_000_000,
    receivableCount: 1,
    topPartners: [],
  },
};

export const storyExcessResult: DebtExcessCasesResult = {
  items: [
    {
      id: "e-1",
      caseId: "00000000-0000-4000-8000-000000000001",
      caseCode: "GR-PDV2611-0001",
      licensePlate: "30A12345",
      customerName: "Khách mẫu A",
      partyNames: "NCC mẫu",
      dueBaseDate: "2026-10-20",
      totalAmount: 10_000_000,
      paidAmount: 12_000_000,
      excessAmount: 2_000_000,
    },
  ],
  total: 1,
  summary: {
    kind: "supplier-excess",
    totalAmount: 10_000_000,
    paidAmount: 12_000_000,
    excessAmount: 2_000_000,
    caseCount: 1,
  },
};

/** Decorator nạp sẵn cache React Query để story không gọi API. */
export const withSeededQueries =
  (seed: (client: QueryClient) => void) =>
  (Story: React.ComponentType): React.ReactElement => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    seed(client);
    return (
      <QueryClientProvider client={client}>
        <Story />
      </QueryClientProvider>
    );
  };
