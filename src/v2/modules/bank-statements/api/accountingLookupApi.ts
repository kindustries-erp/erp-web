import { chartAccountsV2Api } from "@/v2/core/chart-of-accounts";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

const BASE = "/api/v1/accounting-core";

export interface ChartOfAccountDto {
  id: string;
  accountCode: string;
  accountName: string;
}

export interface JournalEntryLineDto {
  id?: string;
  accountId: string;
  debit: number;
  credit: number;
  description?: string | null;
}

/** Bút toán đã ghi sổ; trường số bút toán có thể là voucherNo hoặc entryNo tùy bản API */
export interface JournalEntryDto {
  id: string;
  entryDate?: string | null;
  voucherNo?: string | null;
  entryNo?: string | null;
  description?: string | null;
  lines: JournalEntryLineDto[];
}

export const accountingLookupApi = {
  /** Toàn bộ tài khoản, không phân trang */
  listChartOfAccounts: (): Promise<ChartOfAccountDto[]> =>
    chartAccountsV2Api.accountOptions(),

  getJournalEntry: async (id: string): Promise<JournalEntryDto> => {
    const { data } = await v2HttpClient.get<JournalEntryDto>(
      `${BASE}/journal-entries/${id}`,
    );
    return data;
  },
};
