import type * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { cashflowManagementKeys as keys } from "../../api/queries/cashflowManagementKeys";

export const cashflowDetailFixture: CashflowManagementDetail = {
  id: "v1",
  voucherCode: "BK-1",
  voucherType: "PAYMENT",
  status: "PAID",
  sourceType: "BANK",
  transDate: "2026-11-30",
  transactedAt: "2026-11-30T03:00:00Z",
  amount: 250000,
  signedAmount: -250000,
  creditAmount: 0,
  debitAmount: 250000,
  balance: 12_500_000,
  description: "Thanh toán tiền hàng",
  referenceNumber: "FT123",
  seqNo: null,
  stt: 1,
  bankAccountId: "a1",
  cashBookId: null,
  accountName: "TCB 1903",
  bankCode: "TCB",
  accountNumber: "1903",
  branchId: "b1",
  branchIds: ["b1"],
  partnerId: "p1",
  partnerName: "NCC A",
  partnerMasterName: "Công ty TNHH A",
  correspondentName: "NCC A",
  correspondentAccount: "0011",
  correspondentBank: "VCB",
  categoryId: null,
  cashflowClassification: "OPERATING",
  cashflowPurpose: "SUPPLIER_PAYMENT",
  paymentMethod: null,
  note: "ghi chú cũ",
  source: "LEGACY",
  importBatchId: null,
  createdAt: "2026-11-30T03:00:00Z",
  linkedInvoices: [],
  linkedGarageVouchers: [],
};

export const cashflowBranchFixture = [{ value: "b1", label: "HN — Hà Nội" }];

/** Nạp sẵn cache để story không gọi API. */
export const seededCashflowClient = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  client.setQueryData(
    keys.detail(cashflowDetailFixture.id),
    cashflowDetailFixture,
  );
  client.setQueryData(keys.suggestions(cashflowDetailFixture.id), []);
  client.setQueryData(keys.netoff(cashflowDetailFixture.id), {
    source: {
      id: "v1",
      code: "BK-1",
      direction: "OUT",
      amount: 250000,
      used: 0,
      remaining: 250000,
      blockedReason: null,
      journalPosted: false,
    },
    items: [],
  });
  client.setQueryData(keys.netoffSuggestions(cashflowDetailFixture.id, ""), []);
  client.setQueryData(keys.netoffPartner(cashflowDetailFixture.id), {
    overview: null,
    proposal: [],
  });
  client.setQueryData(keys.netoffHistory(cashflowDetailFixture.id), []);
  client.setQueryData(keys.accounts("BANK"), [
    { value: "a1", label: "TCB 1903 · CTY" },
  ]);
  client.setQueryData(keys.accounts("CASH"), [
    { value: "c1", label: "Quỹ văn phòng" },
  ]);
  client.setQueryData(["branches-options"], cashflowBranchFixture);
  return client;
};

export const withCashflowCache = (Story: React.ComponentType) => (
  <QueryClientProvider client={seededCashflowClient()}>
    <div className="w-[560px] max-w-full p-4">
      <Story />
    </div>
  </QueryClientProvider>
);
