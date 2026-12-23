import { V2CheckboxRow, V2Input } from "@/v2/shared/components/atoms";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { cn } from "@/v2/shared/utils/cn";
import { V2_FIELD_SIZE_CLASS } from "@/v2/shared/utils/v2FieldSize";
import {
  GARAGE_ITEM_TYPES,
  type GarageItemAccountKey,
  type GarageItemFormValue,
} from "../../../domain/garageItem";
import { canOutsourceGarageItem } from "../../../domain/garageItemRules";
import {
  GarageItemAccountFields,
  type GarageItemAccountOption,
} from "./GarageItemAccountFields";

/** Trần đơn giá, khớp `GARAGE_ITEM_MAX_UNIT_PRICE` của API */
const MAX_UNIT_PRICE = 999_999_999_999;

interface FormProps {
  form: GarageItemFormValue;
  /** Tạo mới: loại hàng bắt buộc, không có ô mã vì server tự đặt mã khi lưu */
  creating?: boolean;
  errorField: string | null;
  errorMessage: string;
  /** Nhóm hàng đang dùng cho ô chọn nhóm */
  groups?: GarageItemAccountOption[];
  accounts?: GarageItemAccountOption[];
  /** Tài khoản đang lấy theo nhóm, hiện làm gợi ý ở ô chưa ghi đè */
  groupAccountLabels?: Partial<Record<GarageItemAccountKey, string>>;
  t: (key: string, fallback?: string) => string;
  setField: <K extends keyof GarageItemFormValue>(
    key: K,
    value: GarageItemFormValue[K],
  ) => void;
}

type TextKey = "itemCode" | "itemName" | "unit";

/** Chế độ sửa và tạo mới của drawer mã hàng; chế độ xem dùng `GarageItemView`. */
export function GarageItemFormSections(props: FormProps) {
  const { form, t, setField, creating = false } = props;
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

  const money = (key: "unitPrice" | "purchasePrice", fallback: string) => (
    <DrawerField label={label(key, fallback)}>
      <V2MoneyInput
        aria-label={label(key, fallback)}
        className={V2_FIELD_SIZE_CLASS}
        min={0}
        max={MAX_UNIT_PRICE}
        decimals={2}
        value={form[key]}
        onValueChange={(v) => setField(key, v)}
      />
    </DrawerField>
  );

  // Mã nhóm cũ không còn trong danh mục vẫn hiện để không mất giá trị đang lưu
  const groups = props.groups ?? [];
  const groupOptions =
    form.itemGroup && !groups.some((g) => g.value === form.itemGroup)
      ? [{ value: form.itemGroup, label: form.itemGroup }, ...groups]
      : groups;

  return (
    <>
      <DrawerSection title={t("v2.itemsGarage.form.identity", "Thông tin")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <DrawerField
            label={label("itemType", "Loại")}
            required={creating}
            error={error("itemType")}
          >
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
              clearable={!creating}
              onValueChange={(v) => setField("itemType", v ?? "")}
            />
          </DrawerField>
          {creating
            ? text("itemName", "Tên hàng", true)
            : text("itemCode", "Mã hàng", true)}
          {canOutsourceGarageItem(form.itemType) && (
            <V2CheckboxRow
              className="px-0 text-sm hover:bg-transparent sm:col-span-2"
              checked={form.isOutsourced}
              ariaLabel={t("v2.itemsGarage.outsourced", "Gia công ngoài (GCN)")}
              onToggle={() => setField("isOutsourced", !form.isOutsourced)}
            >
              {t("v2.itemsGarage.outsourced", "Gia công ngoài (GCN)")}
            </V2CheckboxRow>
          )}
          {!creating && text("itemName", "Tên hàng", true)}
          {text("unit", "ĐVT")}
          <DrawerField label={label("itemGroup", "Nhóm")}>
            <V2Combobox
              aria-label={label("itemGroup", "Nhóm")}
              className={V2_FIELD_SIZE_CLASS}
              options={groupOptions}
              value={form.itemGroup || null}
              clearable
              onValueChange={(v) => setField("itemGroup", v ?? "")}
            />
          </DrawerField>
          {money("purchasePrice", "Giá mua")}
          {money("unitPrice", "Giá bán")}
        </div>
      </DrawerSection>
      <DrawerSection
        title={t("v2.itemsGarage.accounts.title", "Tài khoản kế toán")}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <GarageItemAccountFields
            values={form}
            accounts={props.accounts ?? []}
            placeholders={props.groupAccountLabels}
            t={t}
            onChange={setField}
          />
          <V2Text
            as="p"
            className="text-xs text-muted-foreground sm:col-span-2"
          >
            {t(
              "v2.itemsGarage.accounts.overrideHint",
              "Để trống thì lấy theo nhóm hàng",
            )}
          </V2Text>
        </div>
      </DrawerSection>
    </>
  );
}
