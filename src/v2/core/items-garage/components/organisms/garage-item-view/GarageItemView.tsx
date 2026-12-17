import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import type { GarageItemFormValue } from "../../../domain/garageItem";
import { formatGarageItemPrice } from "../../../domain/garageItemRules";

export interface GarageItemViewProps {
  form: GarageItemFormValue;
  t: (key: string, fallback?: string) => string;
}

const dash = (text: string) => text.trim() || "—";

/** Chế độ xem của drawer mã hàng: thông tin dạng dòng, không có ô nhập. */
export function GarageItemView({ form, t }: GarageItemViewProps) {
  const label = (key: string, fallback: string) =>
    t(`v2.itemsGarage.columns.${key}`, fallback);
  const typeName = form.itemType
    ? `${form.itemType} · ${t(`v2.itemsGarage.itemTypes.${form.itemType}`, form.itemType)}`
    : "—";

  return (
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
          { key: "unit", label: label("unit", "ĐVT"), value: dash(form.unit) },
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
            key: "unitPrice",
            label: label("unitPrice", "Đơn giá"),
            value: formatGarageItemPrice(form.unitPrice),
            valueClassName: "tabular-nums",
          },
        ]}
      />
    </DrawerSection>
  );
}
