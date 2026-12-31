import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { resolveVatRate } from "@/v2/core/vat-rates";
import {
  vatRateSettingsApi,
  type VatRateInput,
} from "../api/vatRateSettingsApi";

const vatRateKeys = { list: ["v2", "vat-rate-settings", "list"] as const };

/** Dùng chung cho hook và chỗ phải chờ có mức thuế rồi mới chạy tiếp (`fetchQuery`), như in từ dòng bảng. */
export const vatRatesQueryOptions = queryOptions({
  queryKey: vatRateKeys.list,
  queryFn: vatRateSettingsApi.list,
  staleTime: 5 * 60_000,
});

export const useVatRatesQuery = () => useQuery(vatRatesQueryOptions);

/** Thuế suất VAT mặc định (%) vào ngày của `at`, trống là hôm nay; `null` khi chưa tải xong. */
export const useDefaultVatRate = (at?: string | null): number | null =>
  resolveVatRate(useVatRatesQuery().data, at);

export function useVatRateMutations() {
  const client = useQueryClient();
  const onSuccess = () =>
    client.invalidateQueries({ queryKey: vatRateKeys.list });
  return {
    save: useMutation({
      mutationFn: ({ id, input }: { id?: string; input: VatRateInput }) =>
        id
          ? vatRateSettingsApi.update(id, input)
          : vatRateSettingsApi.create(input),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: vatRateSettingsApi.remove, onSuccess }),
  };
}
