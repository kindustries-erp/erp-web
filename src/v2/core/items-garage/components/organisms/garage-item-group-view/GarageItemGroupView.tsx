import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  GARAGE_ITEM_ACCOUNT_KEYS,
  type GarageItemAccountKey,
} from "../../../domain/garageItem";
import type { GarageItemGroupFormValue } from "../../../domain/garageItemGroup";
import { GARAGE_ITEM_ACCOUNT_FALLBACKS } from "../garage-item-form/GarageItemAccountFields";

export interface GarageItemGroupViewProps {
  form: GarageItemGroupFormValue;
  /** Nhãn "mã — tên" của từng tài khoản đã chọn; thiếu thì hiện "—" */
  accountLabels?: Partial<Record<GarageItemAccountKey, string>>;
  t: (key: string, fallback?: string) => string;
}

/** Chế độ xem của drawer nhóm hàng: thông tin dạng dòng, không có ô nhập. */
export function GarageItemGroupView(props: GarageItemGroupViewProps) {
  const { form, t } = props;
  const label = (key: string, fallback: string) =>
    t(`v2.itemsGarage.groups.columns.${key}`, fallback);

  return (
    <>
      <DrawerSection title={t("v2.itemsGarage.form.identity", "Thông tin")}>
        <V2DrawerRowList
          rows={[
            {
              key: "groupCode",
              label: label("groupCode", "Mã nhóm"),
              value: form.groupCode.trim() || "—",
              copyable: Boolean(form.groupCode),
              valueClassName: "font-mono",
            },
            {
              key: "groupName",
              label: label("groupName", "Tên nhóm"),
              value: form.groupName.trim() || "—",
              multiline: 2,
            },
            {
              key: "isActive",
              label: label("isActive", "Đang dùng"),
              value: form.isActive
                ? t("v2.itemsGarage.groups.active", "Đang dùng")
                : t("v2.itemsGarage.groups.inactive", "Ngừng dùng"),
            },
          ]}
        />
      </DrawerSection>
      <DrawerSection
        title={t("v2.itemsGarage.accounts.title", "Tài khoản kế toán")}
      >
        <V2DrawerRowList
          rows={GARAGE_ITEM_ACCOUNT_KEYS.map((key) => ({
            key,
            label: t(
              `v2.itemsGarage.accounts.${key}`,
              GARAGE_ITEM_ACCOUNT_FALLBACKS[key],
            ),
            value: props.accountLabels?.[key] ?? "—",
          }))}
        />
      </DrawerSection>
    </>
  );
}
