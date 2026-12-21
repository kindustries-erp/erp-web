import * as React from "react";
import type { GarageCaseAdvisorSelectProps } from "@/v2/core/cases-garage";
import { V2Combobox, type V2ComboboxOption } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useCaseAdvisorsQuery } from "../../api/queries/useCaseAdvisorsQuery";

/** Khóa của cố vấn đang chọn: mã nhân viên; chưa có mã (tên nhập tay, dữ liệu KGara) thì theo tên. */
const NAME_KEY = "name:";
const advisorKey = (value: GarageCaseAdvisorSelectProps["value"]) =>
  value ? value.code || `${NAME_KEY}${value.name}` : null;

/**
 * Ô chọn Cố vấn dịch vụ từ danh sách nhân viên đang làm, tìm theo tên hoặc mã trên server.
 * Cố vấn không bắt buộc nên không có trạng thái lỗi.
 */
export function GarageCaseAdvisorSelect({
  label,
  value,
  disabled,
  popoverAlign,
  onChange,
}: GarageCaseAdvisorSelectProps) {
  const { t } = useV2Translation();
  const [search, setSearch] = React.useState("");
  const query = useCaseAdvisorsQuery(search);
  const advisors = React.useMemo(() => query.data ?? [], [query.data]);

  const options: V2ComboboxOption[] = advisors.map((a) => ({
    value: a.code,
    label: a.name,
    description: [a.code, a.jobTitle].filter(Boolean).join(" · "),
  }));

  const handleChange = (key: string | null) => {
    if (!key) return onChange(null);
    const picked = advisors.find((a) => a.code === key);
    if (picked) onChange({ code: picked.code, name: picked.name });
  };

  return (
    <V2Combobox
      aria-label={label}
      options={options}
      value={advisorKey(value)}
      fallbackLabel={value?.name}
      onValueChange={handleChange}
      onSearchChange={setSearch}
      clientFilter={false}
      loading={query.isFetching}
      clearable
      disabled={disabled}
      popoverAlign={popoverAlign}
      placeholder={t("v2.garageCaseEntry.advisor.placeholder", "Chọn cố vấn")}
      searchPlaceholder={t(
        "v2.garageCaseEntry.advisor.search",
        "Tìm theo tên hoặc mã nhân viên",
      )}
      emptyLabel={t(
        "v2.garageCaseEntry.advisor.empty",
        "Không có nhân viên phù hợp",
      )}
    />
  );
}
