import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { V2AutocompleteInput } from "@/v2/shared/components";
import {
  LineItemSearchFieldKind,
  type LineItemSearchFieldProps,
} from "@/v2/shared/context/LineItemSearchFieldContext";
import { listGarageItemOptions } from "../api/garageItemOptions";

const MIN_CHARS = 2;
const DEBOUNCE_MS = 250;

/**
 * Ô mã hoặc tên hàng của bảng dòng, gợi ý từ danh mục garage (server tìm theo cả mã và tên).
 * Gõ tự do vẫn được; chọn gợi ý thì điền mã, tên, ĐVT, loại hàng và đơn giá.
 * Chỉ tìm theo chữ người dùng gõ: giá trị do chọn gợi ý hoặc nạp dòng có sẵn không gọi API.
 */
export function GarageItemSearchField({
  value,
  ariaLabel,
  field,
  placeholder,
  className,
  onTextChange,
  onPick,
}: LineItemSearchFieldProps) {
  const [typed, setTyped] = React.useState("");
  const [term, setTerm] = React.useState("");

  React.useEffect(() => {
    const timer = setTimeout(() => setTerm(typed.trim()), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [typed]);

  const query = useQuery({
    queryKey: ["v2-items-garage", "options", term],
    queryFn: () => listGarageItemOptions(term),
    enabled: term.length >= MIN_CHARS,
    staleTime: 30_000,
    retry: false,
  });
  const items = React.useMemo(
    () => (term.length >= MIN_CHARS ? (query.data ?? []) : []),
    [query.data, term],
  );
  const options = React.useMemo(
    () =>
      items.map((item) => ({
        value: item.itemCode,
        label:
          field === LineItemSearchFieldKind.CODE
            ? item.itemCode
            : item.itemName,
        description: [
          field === LineItemSearchFieldKind.CODE
            ? item.itemName
            : item.itemCode,
          item.unit,
          item.itemType,
        ]
          .filter(Boolean)
          .join(" · "),
      })),
    [items, field],
  );

  return (
    <V2AutocompleteInput
      aria-label={ariaLabel}
      className={className}
      sizeVariant="xs"
      panelClassName="w-[26rem] max-w-[80vw]"
      value={value}
      placeholder={placeholder}
      options={options}
      filterOptions={false}
      loading={query.isFetching}
      maxSuggestions={15}
      onChange={onTextChange}
      onSearchChange={setTyped}
      onSelect={(option) => {
        const item = items.find((i) => i.itemCode === option.value);
        setTyped("");
        setTerm("");
        if (!item) return;
        onPick({
          itemCode: item.itemCode,
          itemName: item.itemName,
          unit: item.unit ?? undefined,
          itemType: item.itemType ?? undefined,
          unitPrice: item.unitPrice ?? undefined,
        });
      }}
    />
  );
}
