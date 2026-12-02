import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import type { EmployeeApi } from "../employeeApi.type";
import type { EmployeeKeys } from "../employeeKeys";

export interface EmployeeCatalogChoice {
  value: string;
  label: string;
}

/** Danh mục cố định (phòng ban, hình thức làm việc) cho ô chọn và bộ lọc; ít đổi nên cache lâu */
export function useEmployeeCatalogQuery(
  api: EmployeeApi,
  keys: EmployeeKeys,
  enabled = true,
) {
  const query = useQuery({
    queryKey: keys.catalog(),
    queryFn: () => api.catalog(),
    enabled,
    staleTime: 60 * 60_000,
  });
  const toChoices = (items?: { code: string; label: string }[]) =>
    (items ?? []).map((i) => ({ value: i.code, label: i.label }));
  const departmentOptions = React.useMemo<EmployeeCatalogChoice[]>(
    () => toChoices(query.data?.departments),
    [query.data],
  );
  const employmentTypeOptions = React.useMemo<EmployeeCatalogChoice[]>(
    () => toChoices(query.data?.employmentTypes),
    [query.data],
  );
  // File import ghi phòng ban / hình thức bằng chữ: ô sửa lỗi dùng nhãn làm giá trị (API khớp theo nhãn)
  const importCellOptions = React.useMemo<
    Record<string, EmployeeCatalogChoice[]>
  >(
    () => ({
      department: departmentOptions.map((o) => ({ ...o, value: o.label })),
      employmentType: employmentTypeOptions.map((o) => ({
        ...o,
        value: o.label,
      })),
    }),
    [departmentOptions, employmentTypeOptions],
  );
  return {
    ...query,
    departmentOptions,
    employmentTypeOptions,
    importCellOptions,
  };
}
