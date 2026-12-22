import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  GARAGE_ITEM_ACCOUNT_KEYS,
  type GarageItemAccountKey,
  type GarageItemFormValue,
} from "../../../domain/garageItem";
import { GARAGE_ITEM_ACCOUNT_FALLBACKS } from "../garage-item-form/GarageItemAccountFields";
import { formatGarageItemPrice } from "../../../domain/garageItemRules";

export interface GarageItemViewProps {
  form: GarageItemFormValue;
  /** Nhãn tài khoản hiệu lực kèm nguồn (mã hàng hoặc nhóm); thiếu thì hiện "—" */
  accountLabels?: Partial<Record<GarageItemAccountKey, string>>;
  t: (key: string, fallback?: string) => string;
}

const dash = (text: string) => text.trim() || "—";

/** Chế độ xem của drawer mã hàng: thông tin dạng dòng, không có ô nhập. */
export function GarageItemView(props: GarageItemViewProps) {
  const { form, t } = props;
  const label = (key: string, fallback: string) =>
    t(`v2.itemsGarage.columns.${key}`, fallback);
  const typeName = form.itemType
    ? [
        form.itemType,
        t(`v2.itemsGarage.itemTypes.${form.itemType}`, form.itemType),
        form.isOutsourced
          ? t("v2.itemsGarage.outsourced", "Gia công ngoài (GCN)")
          : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "—";

  return (
    <>
      <DrawerSection title={t("v2.itemsGarage.form.identity", "Thông tin")}>
        <V2DrawerRowList
          rows={[
            {
              key: "itemCode",
              label: label("itemCode", "Mã hàng"),
              value: dash(form.itemCode),
              copyable: Boolean(form.itemCode),
              valueClassName: "font-mono",
            },
            {
              key: "itemName",
              label: label("itemName", "Tên hàng"),
              value: dash(form.itemName),
              multiline: 2,
            },
            {
              key: "unit",
              label: label("unit", "ĐVT"),
              value: dash(form.unit),
            },
            {
              key: "itemType",
              label: label("itemType", "Loại"),
              value: typeName,
            },
            {
              key: "itemGroup",
              label: label("itemGroup", "Nhóm"),
              value: dash(form.itemGroup),
            },
            {
              key: "purchasePrice",
              label: label("purchasePrice", "Giá mua"),
              value: formatGarageItemPrice(form.purchasePrice),
              valueClassName: "tabular-nums",
            },
            {
              key: "unitPrice",
              label: label("unitPrice", "Giá bán"),
              value: formatGarageItemPrice(form.unitPrice),
              valueClassName: "tabular-nums",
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
