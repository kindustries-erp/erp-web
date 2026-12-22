import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../itemsGarage.locale";
import {
  emptyGarageItemForm,
  type GarageItemFormValue,
} from "../../../domain/garageItem";
import { GarageItemView } from "./GarageItemView";

function ViewStory({ form }: { form: GarageItemFormValue }) {
  const { t } = useV2Translation();
  return (
    <div className="w-[28rem]">
      <GarageItemView form={form} t={t} />
    </div>
  );
}

const meta: Meta<typeof ViewStory> = {
  title: "Core/ItemsGarage/GarageItemView",
  component: ViewStory,
};

export default meta;
type Story = StoryObj<typeof ViewStory>;

export const Full: Story = {
  args: {
    form: {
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

export const MissingPrice: Story = {
  args: {
    form: { ...emptyGarageItemForm(), itemCode: "VT-0002", itemName: "Ốc" },
  },
};
