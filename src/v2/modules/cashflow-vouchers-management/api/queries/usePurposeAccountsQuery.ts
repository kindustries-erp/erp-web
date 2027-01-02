import { useQuery } from "@tanstack/react-query";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { PurposeAccount } from "../../domain/purposeAccount.type";
import { cashflowManagementKeys } from "./cashflowManagementKeys";

/** Chưa tải được thì danh sách mục đích vẫn dùng được, chỉ thiếu mã tài khoản. */
export const usePurposeAccountsQuery = () =>
  useQuery({
    queryKey: [...cashflowManagementKeys.all, "purpose-accounts"],
    queryFn: async () =>
      (
        await v2HttpClient.get<PurposeAccount[]>(
          "/api/v2/cashflow-vouchers-management/purpose-accounts",
        )
      ).data,
    staleTime: 60_000,
  });
