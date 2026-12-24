import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import {
  GarageItemDrawer,
  type GarageItemFormValue,
} from "@/v2/core/items-garage";
import { V2AutocompleteInput } from "@/v2/shared/components";
import {
  LineItemSearchFieldKind,
  type LineItemSearchFieldProps,
} from "@/v2/shared/context/LineItemSearchFieldContext";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { listGarageItemOptions } from "../api/garageItemOptions";
import { toGarageItemPick } from "./garageItemPick";

const MIN_CHARS = 2;
const DEBOUNCE_MS = 250;
/** Giá trị của mục "Thêm mã hàng mới" cuối danh sách gợi ý (không trùng mã hàng thật). */
export const GARAGE_ITEM_CREATE_OPTION = "__garage-item-create__";

/**
 * Ô mã hoặc tên hàng của bảng dòng, gợi ý từ danh mục garage (server tìm theo cả mã và tên).
 * Gõ tự do vẫn được; chọn gợi ý thì điền mã, tên, ĐVT, loại hàng, giá bán và giá mua (giá vốn) theo danh mục.
 * Chỉ tìm theo chữ người dùng gõ: giá trị do chọn gợi ý hoặc nạp dòng có sẵn không gọi API.
 * Có quyền tạo mã hàng thì cuối danh sách có mục "Thêm mã hàng mới": mở drawer tạo mã, lưu xong thì điền mã
 * vừa tạo vào dòng. Chữ gõ ở ô tên điền sẵn tên hàng; chữ gõ ở ô mã không điền vì hệ thống tự đặt mã theo loại.
 */
export function GarageItemSearchField({
  value,
  ariaLabel,
  field,
  placeholder,
  className,
  multiline,
  onTextChange,
  onPick,
}: LineItemSearchFieldProps) {
  const { t } = useV2Translation();
  const canCreate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_ITEMS,
    action: V2ErpAction.CREATE,
  });
  const [typed, setTyped] = React.useState("");
  const [term, setTerm] = React.useState("");
  const [prefill, setPrefill] =
    React.useState<Partial<GarageItemFormValue> | null>(null);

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
    // Đang tìm chữ mới thì giữ gợi ý cũ, tránh danh sách đóng rồi mở lại (chớp) theo từng phím gõ.
    placeholderData: keepPreviousData,
  });
  const searching = term.length >= MIN_CHARS;
  const items = React.useMemo(
    () => (searching ? (query.data ?? []) : []),
    [query.data, searching],
  );
  const showCreate = canCreate && searching && !query.isPending;
  const options = React.useMemo(() => {
    const found = items.map((item) => ({
      value: item.itemCode,
      label:
        field === LineItemSearchFieldKind.CODE ? item.itemCode : item.itemName,
      description: [
        field === LineItemSearchFieldKind.CODE ? item.itemName : item.itemCode,
        item.unit,
        item.itemType,
      ]
        .filter(Boolean)
        .join(" · "),
    }));
    if (!showCreate) return found;
    return [
      ...found,
      {
        value: GARAGE_ITEM_CREATE_OPTION,
        label:
          field === LineItemSearchFieldKind.CODE
            ? t("v2.itemsGarage.createFromSearch", "Thêm mã hàng mới")
            : `${t("v2.itemsGarage.createFromSearch", "Thêm mã hàng mới")} "${term}"`,
        icon: <Plus className="size-3.5" />,
      },
    ];
  }, [items, field, showCreate, term, t]);

  return (
    <>
      <V2AutocompleteInput
        aria-label={ariaLabel}
        className={className}
        multiline={multiline}
        sizeVariant="xs"
        panelClassName="w-[26rem] max-w-[80vw]"
        value={value}
        placeholder={placeholder}
        options={options}
        filterOptions={false}
        loading={query.isFetching}
        maxSuggestions={16}
        onChange={onTextChange}
        onSearchChange={setTyped}
        onSelect={(option) => {
          const item = items.find((i) => i.itemCode === option.value);
          setTyped("");
          setTerm("");
          if (option.value === GARAGE_ITEM_CREATE_OPTION) {
            setPrefill(
              field === LineItemSearchFieldKind.CODE ? {} : { itemName: term },
            );
            return;
          }
          if (item) onPick(toGarageItemPick(item));
        }}
      />
      {prefill && (
        <GarageItemDrawer
          open
          recordId={null}
          mode="edit"
          canUpdate={false}
          initialForm={prefill}
          onCreated={(item) => onPick(toGarageItemPick(item))}
          onClose={() => setPrefill(null)}
        />
      )}
    </>
  );
}
