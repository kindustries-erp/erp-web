import * as React from "react";
import {
  useGarageCashflowStatementCandidatesQuery,
  type GarageStatementCandidate,
  type GarageStatementVoucherRef,
} from "../../api";

export const STATEMENT_PICKER_PAGE_SIZES = [10, 20, 50] as const;

/** Tìm, phân trang và dòng đang chọn. Đổi từ khóa hoặc trang thì bỏ chọn, tránh gắn dòng không còn thấy. */
export function useGarageCashflowStatementPicker(
  voucher: GarageStatementVoucherRef,
) {
  const [query, setQuery] = React.useState({
    search: "",
    page: 1,
    pageSize: STATEMENT_PICKER_PAGE_SIZES[0] as number,
  });
  const [selected, setSelected] =
    React.useState<GarageStatementCandidate | null>(null);
  const result = useGarageCashflowStatementCandidatesQuery(voucher, query);
  const items = result.data?.items ?? [];
  const change = (patch: Partial<typeof query>) => {
    setSelected(null);
    setQuery((prev) => ({ ...prev, page: 1, ...patch }));
  };
  return {
    query,
    change,
    selected,
    select: (id: string) =>
      setSelected(items.find((item) => item.id === id) ?? null),
    suggested: items.filter((item) => item.isMatch),
    others: items.filter((item) => !item.isMatch),
    total: result.data?.pagination.total ?? 0,
    loading: result.isLoading,
    /** Đang hiện kết quả của lần tìm trước: chưa cho xác nhận. */
    stale: result.isPlaceholderData,
    failed: result.isError,
  };
}
