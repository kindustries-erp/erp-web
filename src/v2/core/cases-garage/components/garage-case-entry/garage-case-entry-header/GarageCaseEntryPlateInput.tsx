import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import {
  V2AutocompleteInput,
  type V2ComboboxOption,
} from "@/v2/shared/components";
import { useV2DebouncedValue } from "@/v2/shared/hooks/useV2DebouncedValue";
import type { GarageCasePlateLookup } from "../../../cases";
import { formatDayTime } from "../../../workshop";

/** Số ký tự chữ/số tối thiểu để gợi ý (khớp API `plate-suggest`). */
export const PLATE_SUGGEST_MIN_CHARS = 2;
const plateChars = (value: string) => value.replace(/[^0-9a-z]/gi, "");

export interface GarageCaseEntryPlateInputProps {
  value: string;
  label: string;
  error: boolean;
  lookup: GarageCasePlateLookup;
  onChange: (value: string) => void;
}

/**
 * Ô biển số ở form tạo phiếu: gõ thì gợi ý biển đã từng làm (mỗi biển một phiếu gần nhất);
 * chọn thì tầng module tải phiếu cũ và điền khách, xe (kèm ghi chú sửa chữa lần trước, hiện ở section
 * khách hàng); gõ lại biển số thì bỏ ghi chú đó.
 */
export function GarageCaseEntryPlateInput({
  value,
  label,
  error,
  lookup,
  onChange,
}: GarageCaseEntryPlateInputProps) {
  // Chỉ gọi API sau khi người dùng gõ.
  const [typed, setTyped] = React.useState(false);
  const q = useV2DebouncedValue(value.trim());
  // Chờ ngừng gõ (giá trị trễ khớp giá trị hiện tại) để không gọi với chuỗi cũ.
  const enabled =
    typed &&
    q === value.trim() &&
    plateChars(q).length >= PLATE_SUGGEST_MIN_CHARS;
  const query = useQuery({
    queryKey: ["v2-garage-cases", "plate-suggest", q],
    queryFn: () => lookup.suggest(q),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  const showing = typed && plateChars(value).length >= PLATE_SUGGEST_MIN_CHARS;
  const suggestions = React.useMemo(
    () => (showing ? (query.data ?? []) : []),
    [showing, query.data],
  );

  const options = React.useMemo<V2ComboboxOption[]>(
    () =>
      suggestions.map((s) => ({
        value: s.caseId,
        label: [s.licensePlate, s.customerName].filter(Boolean).join(" · "),
        description: [
          s.caseCode,
          s.issuedAt && formatDayTime(s.issuedAt),
          [s.vehicleBrandName, s.vehicleModelName].filter(Boolean).join(" "),
        ]
          .filter(Boolean)
          .join(" · "),
      })),
    [suggestions],
  );

  const pick = (option: V2ComboboxOption) => {
    const suggestion = suggestions.find((s) => s.caseId === option.value);
    if (!suggestion) return;
    setTyped(false);
    lookup.pick(suggestion);
  };

  return (
    <V2AutocompleteInput
      aria-label={label}
      sizeVariant="sm"
      value={value}
      onChange={(text) => {
        setTyped(true);
        if (lookup.previousNote) lookup.clearPreviousNote?.();
        onChange(text);
      }}
      options={options}
      filterOptions={false}
      onSelect={pick}
      loading={enabled && query.isFetching}
      error={error}
      panelClassName="min-w-80"
    />
  );
}
