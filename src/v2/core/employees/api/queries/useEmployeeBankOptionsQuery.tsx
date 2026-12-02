import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { resolveBankLogoUrl } from "@/v2/core/transfer-qr-core";
import { V2Image, type V2ComboboxOption } from "@/v2/shared/components";
import type { EmployeeApi } from "../employeeApi.type";
import type { EmployeeKeys } from "../employeeKeys";

/** Danh sách ngân hàng (đang hoạt động) cho ô chọn tài khoản nhận lương; chỉ tải khi cần */
export function useEmployeeBankOptionsQuery(
  api: EmployeeApi,
  keys: EmployeeKeys,
  enabled = true,
) {
  const query = useQuery({
    queryKey: keys.banks(),
    queryFn: () => api.listBanks(),
    enabled,
    staleTime: 30 * 60_000,
  });
  const options = React.useMemo<V2ComboboxOption[]>(
    () =>
      (query.data ?? []).map((b) => ({
        value: b.id,
        label: `${b.code} · ${b.shortName}`,
        description: b.name,
        icon: (
          <V2Image
            src={resolveBankLogoUrl(b.code, b.logoUrl)}
            alt={b.code}
            className="h-4 w-4 rounded-sm object-contain"
            loading="lazy"
          />
        ),
      })),
    [query.data],
  );
  return { ...query, options };
}
