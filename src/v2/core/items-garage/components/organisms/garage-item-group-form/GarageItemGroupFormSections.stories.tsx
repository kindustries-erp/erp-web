import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../itemsGarage.locale";
import {
  emptyGarageItemGroupForm,
  type GarageItemGroupFormValue,
} from "../../../domain/garageItemGroup";
import { GarageItemGroupFormSections } from "./GarageItemGroupFormSections";

const accounts = [
  { value: "a1561", label: "1561 — Giá mua hàng hóa" },
  { value: "a5111", label: "5111 — Doanh thu bán hàng hóa" },
  { value: "a632", label: "632 — Giá vốn hàng bán" },
];

function FormStory({
  initial,
  errorField = null,
}: {
  initial: GarageItemGroupFormValue;
  errorField?: string | null;
}) {
  const { t } = useV2Translation();
  const [form, setForm] = React.useState(initial);
  return (
    <div className="w-[36rem]">
      <GarageItemGroupFormSections
        form={form}
        accounts={accounts}
        errorField={errorField}
        errorMessage={t(
          "v2.itemsGarage.form.required",
          "Trường này là bắt buộc",
        )}
        t={t}
        setField={(key, value) => setForm((f) => ({ ...f, [key]: value }))}
      />
    </div>
  );
}

const meta: Meta<typeof FormStory> = {
  title: "Core/ItemsGarage/GarageItemGroupFormSections",
  component: FormStory,
};

export default meta;
type Story = StoryObj<typeof FormStory>;

export const Create: Story = { args: { initial: emptyGarageItemGroupForm() } };

export const Edit: Story = {
  args: {
    initial: {
      groupCode: "PT",
      groupName: "Phụ tùng",
      isActive: true,
      inventoryAccountId: "a1561",
      revenueAccountId: "a5111",
      cogsAccountId: "a632",
    },
  },
};

export const MissingRequired: Story = {
  args: { initial: emptyGarageItemGroupForm(), errorField: "groupCode" },
};
