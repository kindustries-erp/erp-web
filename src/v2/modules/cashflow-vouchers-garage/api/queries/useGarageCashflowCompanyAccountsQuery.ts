import { useQuery } from "@tanstack/react-query";
import { fetchGarageCompanyAccounts } from "../garageCashflowAccountsApi";
import { garageCashflowKeys } from "./garageCashflowKeys";

const EMPTY: never[] = [];

/** Tài khoản công ty nhận tiền (drawer phiếu và bản in dùng chung cache). */
export function useGarageCashflowCompanyAccountsQuery() {
  const query = useQuery({
    queryKey: garageCashflowKeys.companyAccounts(),
    queryFn: fetchGarageCompanyAccounts,
    staleTime: 5 * 60_000,
  });
  return query.data ?? EMPTY;
}
