import { V2Input } from "@/v2/shared/components/atoms";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { cn } from "@/v2/shared/utils/cn";
import { V2_FIELD_SIZE_CLASS } from "@/v2/shared/utils/v2FieldSize";
import {
  GARAGE_ITEM_TYPES,
  type GarageItemFormValue,
} from "../../../domain/garageItem";

/** Trần đơn giá, khớp `GARAGE_ITEM_MAX_UNIT_PRICE` của API */
const MAX_UNIT_PRICE = 999_999_999_999;

interface FormProps {
  form: GarageItemFormValue;
  errorField: string | null;
  errorMessage: string;
  t: (key: string, fallback?: string) => string;
  setField: <K extends keyof GarageItemFormValue>(
    key: K,
    value: GarageItemFormValue[K],
  ) => void;
}

type TextKey = "itemCode" | "itemName" | "unit" | "itemGroup";

/** Chế độ sửa và tạo mới của drawer mã hàng; chế độ xem dùng `GarageItemView`. */
export function GarageItemFormSections(props: FormProps) {
  const { form, t, setField } = props;
  const label = (key: string, fallback: string) =>
    t(`v2.itemsGarage.columns.${key}`, fallback);
  const error = (key: string) =>
    props.errorField === key ? props.errorMessage : undefined;
  const text = (key: TextKey, fallback: string, required = false) => (
    <DrawerField
      label={label(key, fallback)}
      required={required}
      error={error(key)}
    >
      <V2Input
        aria-label={label(key, fallback)}
        value={form[key]}
        className={cn(V2_FIELD_SIZE_CLASS, key === "itemCode" && "font-mono")}
        onChange={(event) => setField(key, event.target.value)}
      />
    </DrawerField>
  );

  return (
    <DrawerSection title={t("v2.itemsGarage.form.identity", "Thông tin")}>
      <div className="grid gap-3 sm:grid-cols-2">
        {text("itemCode", "Mã hàng", true)}
        {text("itemName", "Tên hàng", true)}
        {text("unit", "ĐVT")}
        <DrawerField label={label("itemType", "Loại")}>
          <V2Combobox
            aria-label={label("itemType", "Loại")}
            className={V2_FIELD_SIZE_CLASS}
            options={GARAGE_ITEM_TYPES.map((type) => ({
              value: type,
              label: type,
              description: t(`v2.itemsGarage.itemTypes.${type}`, type),
            }))}
            value={form.itemType || null}
            searchable={false}
            clearable
            onValueChange={(v) => setField("itemType", v ?? "")}
          />
        </DrawerField>
        {text("itemGroup", "Nhóm")}
        <DrawerField label={label("unitPrice", "Đơn giá")}>
          <V2MoneyInput
            aria-label={label("unitPrice", "Đơn giá")}
            className={V2_FIELD_SIZE_CLASS}
            min={0}
            max={MAX_UNIT_PRICE}
            decimals={2}
            value={form.unitPrice}
            onValueChange={(v) => setField("unitPrice", v)}
          />
        </DrawerField>
      </div>
    </DrawerSection>
  );
}
