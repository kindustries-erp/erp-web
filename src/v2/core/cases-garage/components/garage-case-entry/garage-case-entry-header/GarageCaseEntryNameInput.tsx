import * as React from "react";

import {
  useCustomerNameSearch,
  type GarageCustomerApi,
} from "@/v2/core/garage-customers";
import {
  V2AutocompleteInput,
  type V2ComboboxOption,
} from "@/v2/shared/components";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import type { GarageCaseDetail } from "../../../cases";
import {
  applyGarageCaseCustomer,
  type GarageCaseHeaderDraft,
} from "../garageCaseEntryHeader.helper";

export interface GarageCaseEntryNameInputProps {
  record: Pick<GarageCaseDetail, "origin">;
  draft: GarageCaseHeaderDraft;
  label: string;
  error: boolean;
  disabled?: boolean;
  onChange: (draft: GarageCaseHeaderDraft) => void;
  /** Thay client API (test/story). */
  api?: Pick<GarageCustomerApi, "suggest">;
}

/**
 * Ô tên khách ở đầu phiếu: gõ thì gợi ý khách garage theo tên.
 * Gõ tự do chỉ đổi tên (giữ khách đang gắn); chọn gợi ý thì gắn khách và điền SĐT, mã.
 */
export function GarageCaseEntryNameInput({
  record,
  draft,
  label,
  error,
  disabled,
  onChange,
  api,
}: GarageCaseEntryNameInputProps) {
  // Chỉ gọi API sau khi người dùng gõ, không gọi với tên có sẵn khi mở phiếu.
  const [typed, setTyped] = React.useState(false);
  const search = useCustomerNameSearch(draft.customerName, {
    api,
    enabled: typed && !disabled,
  });

  const options = React.useMemo<V2ComboboxOption[]>(
    () =>
      search.suggestions.map((c) => ({
        value: c.id,
        label: [c.name, formatV2Phone(c.phone)].filter(Boolean).join(" · "),
        description: c.code,
      })),
    [search.suggestions],
  );

  const pick = (option: V2ComboboxOption) => {
    const customer = search.suggestions.find((c) => c.id === option.value);
    if (!customer) return;
    setTyped(false);
    onChange(applyGarageCaseCustomer(record, draft, customer));
  };

  return (
    <V2AutocompleteInput
      aria-label={label}
      sizeVariant="sm"
      value={draft.customerName}
      onChange={(text) => {
        setTyped(true);
        onChange({ ...draft, customerName: text });
      }}
      options={options}
      filterOptions={false}
      onSelect={pick}
      loading={search.suggesting}
      panelClassName="min-w-80"
      disabled={disabled}
      error={error}
    />
  );
}
