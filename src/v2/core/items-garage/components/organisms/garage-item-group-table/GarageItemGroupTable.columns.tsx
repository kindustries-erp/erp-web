import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  GARAGE_ITEM_ACCOUNT_KEYS,
  type GarageItemAccountKey,
} from "../../../domain/garageItem";
import type { GarageItemGroup } from "../../../domain/garageItemGroup";
import { GARAGE_ITEM_ACCOUNT_FALLBACKS } from "../garage-item-form/GarageItemAccountFields";

type Translate = (key: string, fallback?: string) => string;

const cellText = (text: string) => (
  <V2Text as="span" className="block truncate">
    {text}
  </V2Text>
);

const accountColumn = (
  t: Translate,
  key: GarageItemAccountKey,
  accountLabel: (id: string | null) => string,
): V2Column<GarageItemGroup> => ({
  key,
  label: t(
    `v2.itemsGarage.accounts.${key}`,
    GARAGE_ITEM_ACCOUNT_FALLBACKS[key],
  ),
  size: 220,
  enableResizing: true,
  mobileSlot: "meta",
  cell: (row) => cellText(accountLabel(row[key])),
});

/** Cột bảng nhóm hàng (bảng client, danh mục nhỏ) */
export const buildGarageItemGroupColumns = (
  t: Translate,
  accountLabel: (id: string | null) => string,
  openDetail: (group: GarageItemGroup) => void,
): V2Column<GarageItemGroup>[] => [
  {
    key: "groupCode",
    label: t("v2.itemsGarage.groups.columns.groupCode", "Mã nhóm"),
    size: 140,
    enableResizing: true,
    mobileSlot: "subtitle",
    cell: (row) => (
      <V2TableText
        text={row.groupCode}
        enableCopy
        onDetailClick={() => openDetail(row)}
      />
    ),
  },
  {
    key: "groupName",
    label: t("v2.itemsGarage.groups.columns.groupName", "Tên nhóm"),
    size: 220,
    enableResizing: true,
    mobileSlot: "title",
    cell: (row) => cellText(row.groupName),
  },
  ...GARAGE_ITEM_ACCOUNT_KEYS.map((key) => accountColumn(t, key, accountLabel)),
  {
    key: "isActive",
    label: t("v2.itemsGarage.groups.columns.isActive", "Đang dùng"),
    size: 110,
    mobileSlot: "meta",
    cell: (row) =>
      cellText(
        row.isActive
          ? t("v2.itemsGarage.groups.active", "Đang dùng")
          : t("v2.itemsGarage.groups.inactive", "Ngừng dùng"),
      ),
  },
];
