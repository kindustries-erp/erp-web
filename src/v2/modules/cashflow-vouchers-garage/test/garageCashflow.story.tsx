import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type {
  GarageCashflowAllocation,
  GarageCashflowCaseOption,
  GarageCashflowRow,
} from "../api";

/** Dữ liệu giả cho story (không phải dữ liệu thật). */
export const storyVoucher: GarageCashflowRow = {
  id: "00000000-0000-4000-8000-000000000101",
  branchExternalId: null,
  voucherCode: "PT-GARA-261204-001",
  voucherType: "RECEIPT",
  status: "PAID",
  transDate: "2026-12-04",
  amount: 1_500_000,
  caseId: "00000000-0000-4000-8000-000000000001",
  licensePlate: "30A12345",
  paymentMethod: "Chuyển khoản",
  paymentContent: "1. KH thanh toán",
  partnerName: "Khách mẫu A",
  payerType: "KH",
  note: "Thanh toán đợt 1",
  source: "NATIVE",
  createdBy: null,
  createdAt: "2026-12-04T08:00:00.000Z",
  isAutoExpected: false,
  warnings: [],
};

export const storyAllocations: GarageCashflowAllocation[] = [
  {
    id: "a-1",
    debtId: "d-1",
    caseId: "00000000-0000-4000-8000-000000000001",
    caseCode: "GR-PDV2611-0001",
    licensePlate: "30A12345",
    direction: "RECEIVABLE",
    partyType: "CUSTOMER",
    partyCode: "KH0001",
    partyName: "Khách mẫu A",
    payerType: "KH",
    amount: 1_500_000,
    transDate: "2026-12-04",
    reversedAt: null,
    reversalOfId: null,
    origin: "VOUCHER",
    createdAt: "2026-12-04T08:00:00.000Z",
  },
];

export const storyCases: GarageCashflowCaseOption[] = [
  {
    id: "00000000-0000-4000-8000-000000000001",
    caseCode: "GR-PDV2611-0001",
    licensePlate: "30A12345",
    customerName: "Khách mẫu A",
  },
  {
    id: "00000000-0000-4000-8000-000000000002",
    caseCode: "GR-PDV2610-0007",
    licensePlate: "51H01474",
    customerName: "Khách mẫu B",
  },
];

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
