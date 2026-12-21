import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { V2_FIELD_SIZE_CLASS } from "@/v2/shared/utils/v2FieldSize";
import {
  GARAGE_ITEM_ACCOUNT_KEYS,
  type GarageItemAccountKey,
  type GarageItemAccountValues,
} from "../../../domain/garageItem";

export interface GarageItemAccountOption {
  value: string;
  label: string;
}

export const GARAGE_ITEM_ACCOUNT_FALLBACKS: Record<
  GarageItemAccountKey,
  string
> = {
  inventoryAccountId: "TK hàng tồn kho",
  revenueAccountId: "TK doanh thu",
  cogsAccountId: "TK giá vốn",
};

interface Props {
  values: GarageItemAccountValues;
  accounts: GarageItemAccountOption[];
  /** Gợi ý khi ô trống, ví dụ tài khoản đang lấy theo nhóm */
  placeholders?: Partial<Record<GarageItemAccountKey, string>>;
  t: (key: string, fallback?: string) => string;
  onChange: (key: GarageItemAccountKey, value: string | null) => void;
}

/** Ba ô chọn tài khoản kho, doanh thu, giá vốn; dùng cho nhóm hàng và mã hàng */
export function GarageItemAccountFields(props: Props) {
  const { t } = props;
  return (
    <>
      {GARAGE_ITEM_ACCOUNT_KEYS.map((key) => {
        const label = t(
          `v2.itemsGarage.accounts.${key}`,
          GARAGE_ITEM_ACCOUNT_FALLBACKS[key],
        );
        return (
          <DrawerField key={key} label={label}>
            <V2Combobox
              aria-label={label}
              className={V2_FIELD_SIZE_CLASS}
              options={props.accounts}
              value={props.values[key]}
              clearable
              placeholder={
                props.placeholders?.[key] ??
                t("v2.itemsGarage.accounts.placeholder", "Chọn tài khoản")
              }
              onValueChange={(v) => props.onChange(key, v ?? null)}
            />
          </DrawerField>
        );
      })}
    </>
  );
}
