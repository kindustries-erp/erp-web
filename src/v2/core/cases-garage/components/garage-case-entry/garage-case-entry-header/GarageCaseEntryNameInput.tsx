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
import type { GarageCaseDetail, GarageCasePlateLookup } from "../../../cases";
import {
  pastCustomerOption,
  usePastCustomerSuggest,
} from "./usePastCustomerSuggest";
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
  /** Có ở form tạo phiếu: gợi ý khách đã từng sửa chữa (mới nhất trước) rồi mới tới danh bạ khách. */
  lookup?: GarageCasePlateLookup;
}

/**
 * Ô tên khách ở đầu phiếu: gõ thì gợi ý khách garage theo tên. Khi tạo phiếu, khách đã từng sửa chữa đứng trước;
 * chọn thì điền khách và xe từ phiếu gần nhất.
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
  lookup,
}: GarageCaseEntryNameInputProps) {
  // Chỉ gọi API sau khi người dùng gõ, không gọi với tên có sẵn khi mở phiếu.
  const [typed, setTyped] = React.useState(false);
  const search = useCustomerNameSearch(draft.customerName, {
    api,
    enabled: typed && !disabled,
  });

  const past = usePastCustomerSuggest(
    draft.customerName,
    typed && !disabled ? lookup : undefined,
  );

  const options = React.useMemo<V2ComboboxOption[]>(() => {
    // Chờ phiếu cũ rồi mới hiện danh bạ, để danh sách không nhảy thứ tự.
    if (past.pending) return [];
    const phones = new Set(past.items.map((s) => s.customerPhone));
    const codes = new Set(past.items.map((s) => s.customerCode));
    const directory = search.suggestions.filter(
      (c) => !codes.has(c.code) && !(c.phone && phones.has(c.phone)),
    );
    return [
      ...past.items.map(pastCustomerOption),
      ...directory.map((c) => ({
        value: c.id,
        label: [c.name, formatV2Phone(c.phone)].filter(Boolean).join(" · "),
        description: c.code,
      })),
    ];
  }, [past.pending, past.items, search.suggestions]);

  const pick = (option: V2ComboboxOption) => {
    const previous = past.items.find((s) => s.caseId === option.value);
    if (previous && lookup) {
      setTyped(false);
      lookup.pickCustomer(previous, draft.licensePlate);
      return;
    }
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
      loading={search.suggesting || past.loading}
      panelClassName="min-w-80"
      disabled={disabled}
      error={error}
    />
  );
}
