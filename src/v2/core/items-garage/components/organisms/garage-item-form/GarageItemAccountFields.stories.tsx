import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../itemsGarage.locale";
import {
  emptyGarageItemAccounts,
  type GarageItemAccountKey,
  type GarageItemAccountValues,
} from "../../../domain/garageItem";
import { GarageItemAccountFields } from "./GarageItemAccountFields";

const accounts = [
  { value: "a1561", label: "1561 — Giá mua hàng hóa" },
  { value: "a5111", label: "5111 — Doanh thu bán hàng hóa" },
  { value: "a632", label: "632 — Giá vốn hàng bán" },
];

function FieldsStory(props: {
  initial: GarageItemAccountValues;
  placeholders?: Partial<Record<GarageItemAccountKey, string>>;
}) {
  const { t } = useV2Translation();
  const [values, setValues] = React.useState(props.initial);
  return (
    <div className="grid w-[36rem] gap-3 sm:grid-cols-2">
      <GarageItemAccountFields
        values={values}
        accounts={accounts}
        placeholders={props.placeholders}
        t={t}
        onChange={(key, value) => setValues((v) => ({ ...v, [key]: value }))}
      />
    </div>
  );
}

const meta: Meta<typeof FieldsStory> = {
  title: "Core/ItemsGarage/GarageItemAccountFields",
  component: FieldsStory,
};

export default meta;
type Story = StoryObj<typeof FieldsStory>;

export const Empty: Story = { args: { initial: emptyGarageItemAccounts() } };

export const Selected: Story = {
  args: {
    initial: {
      inventoryAccountId: "a1561",
      revenueAccountId: "a5111",
      cogsAccountId: "a632",
    },
  },
};

export const InheritedFromGroup: Story = {
  args: {
    initial: emptyGarageItemAccounts(),
    placeholders: { inventoryAccountId: "Theo nhóm: 1561 — Giá mua hàng hóa" },
  },
};
