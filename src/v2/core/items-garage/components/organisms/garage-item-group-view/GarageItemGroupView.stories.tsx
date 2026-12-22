import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../itemsGarage.locale";
import {
  emptyGarageItemGroupForm,
  type GarageItemGroupFormValue,
} from "../../../domain/garageItemGroup";
import {
  GarageItemGroupView,
  type GarageItemGroupViewProps,
} from "./GarageItemGroupView";

function ViewStory(props: {
  form: GarageItemGroupFormValue;
  accountLabels?: GarageItemGroupViewProps["accountLabels"];
}) {
  const { t } = useV2Translation();
  return (
    <div className="w-[28rem]">
      <GarageItemGroupView {...props} t={t} />
    </div>
  );
}

const meta: Meta<typeof ViewStory> = {
  title: "Core/ItemsGarage/GarageItemGroupView",
  component: ViewStory,
};

export default meta;
type Story = StoryObj<typeof ViewStory>;

export const Full: Story = {
  args: {
    form: {
      ...emptyGarageItemGroupForm(),
      groupCode: "PT",
      groupName: "Phụ tùng",
    },
    accountLabels: {
      inventoryAccountId: "1561 — Giá mua hàng hóa",
      revenueAccountId: "5111 — Doanh thu bán hàng hóa",
      cogsAccountId: "632 — Giá vốn hàng bán",
    },
  },
};

export const NoAccounts: Story = {
  args: {
    form: {
      ...emptyGarageItemGroupForm(),
      groupCode: "DV",
      groupName: "Dịch vụ",
      isActive: false,
    },
  },
};
