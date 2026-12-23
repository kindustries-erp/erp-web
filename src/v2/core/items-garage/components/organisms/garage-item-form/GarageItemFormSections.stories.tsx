import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../itemsGarage.locale";
import {
  emptyGarageItemForm,
  type GarageItemFormValue,
} from "../../../domain/garageItem";
import { GarageItemFormSections } from "./GarageItemFormSections";

function FormStory({
  initial,
  errorField = null,
}: {
  initial: GarageItemFormValue;
  errorField?: string | null;
}) {
  const { t } = useV2Translation();
  const [form, setForm] = React.useState(initial);
  return (
    <div className="w-[36rem]">
      <GarageItemFormSections
        form={form}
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
  title: "Core/ItemsGarage/GarageItemFormSections",
  component: FormStory,
};

export default meta;
type Story = StoryObj<typeof FormStory>;

export const Create: Story = { args: { initial: emptyGarageItemForm() } };

export const Edit: Story = {
  args: {
    initial: {
      itemCode: "DV-0001",
      itemName: "Thay dầu động cơ",
      unit: "Lần",
      itemType: "DV",
      itemGroup: "Bảo dưỡng",
      isOutsourced: true,
      unitPrice: 150000,
      purchasePrice: 90000,
      inventoryAccountId: null,
      revenueAccountId: null,
      cogsAccountId: null,
    },
  },
};

export const MissingRequired: Story = {
  args: { initial: emptyGarageItemForm(), errorField: "itemCode" },
};
