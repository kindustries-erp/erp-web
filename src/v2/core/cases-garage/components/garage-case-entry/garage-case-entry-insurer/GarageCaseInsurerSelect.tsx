import * as React from "react";

import {
  GarageCustomerType,
  useCustomerNameSearch,
  type GarageCustomerApi,
  type GarageCustomerRecord,
} from "@/v2/core/garage-customers";
import {
  V2Combobox,
  V2CreatableField,
  type V2ComboboxOption,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  GarageCaseCustomerCreateDrawer,
  useCanCreateGarageCaseCustomer,
} from "../garage-case-customer-create";

const CURRENT = "__current-insurer__";

export interface GarageCaseInsurerSelectProps {
  /** Tên bên bảo hiểm đang lưu ở phiếu. */
  value: string;
  label: string;
  error: boolean;
  /** Chọn (hoặc vừa tạo) một khách loại Bảo hiểm. */
  onPick: (insurer: GarageCustomerRecord) => void;
  onClear: () => void;
  /** Thay client API (test/story). */
  api?: Pick<GarageCustomerApi, "suggest">;
}

/**
 * Bên bảo hiểm: nút + rồi dropdown khách garage loại Bảo hiểm (tìm theo tên trên server). Chưa có thì bấm +
 * (theo quyền tạo khách) mở form khách, điền sẵn loại Bảo hiểm và tên đang tìm; tạo xong tự chọn.
 */
export function GarageCaseInsurerSelect({
  value,
  label,
  error,
  onPick,
  onClear,
  api,
}: GarageCaseInsurerSelectProps) {
  const { t } = useV2Translation();
  const [query, setQuery] = React.useState("");
  const [creating, setCreating] = React.useState(false);
  const canCreate = useCanCreateGarageCaseCustomer();
  const search = useCustomerNameSearch(query, {
    api,
    customerType: GarageCustomerType.INSURER,
  });

  const options = React.useMemo<V2ComboboxOption[]>(
    () =>
      search.suggestions.map((c) => ({
        value: c.id,
        label: c.name,
        description: [c.code, c.taxCode].filter(Boolean).join(" · "),
      })),
    [search.suggestions],
  );
  const selected = search.suggestions.find((c) => c.name === value)?.id;

  return (
    <V2CreatableField
      createLabel={t("v2.garageCaseEntry.insurer.create", "Thêm bên bảo hiểm")}
      onCreate={canCreate ? () => setCreating(true) : undefined}
    >
      <V2Combobox
        aria-label={label}
        className={error ? "border-destructive" : undefined}
        options={options}
        value={selected ?? (value ? CURRENT : null)}
        fallbackLabel={value}
        onValueChange={(id) => {
          if (!id) return onClear();
          const insurer = search.suggestions.find((c) => c.id === id);
          if (insurer) onPick(insurer);
        }}
        placeholder={t(
          "v2.garageCaseEntry.insurer.placeholder",
          "Chọn bên bảo hiểm",
        )}
        onSearchChange={setQuery}
        clientFilter={false}
        loading={search.suggesting}
        clearable
        emptyLabel={t(
          "v2.garageCaseEntry.insurer.empty",
          "Chưa có bên bảo hiểm phù hợp",
        )}
      />
      {creating && (
        <GarageCaseCustomerCreateDrawer
          initialForm={{
            name: query.trim(),
            customerType: GarageCustomerType.INSURER,
          }}
          onClose={() => setCreating(false)}
          onCreated={(insurer) => {
            setCreating(false);
            onPick(insurer);
          }}
        />
      )}
    </V2CreatableField>
  );
}
