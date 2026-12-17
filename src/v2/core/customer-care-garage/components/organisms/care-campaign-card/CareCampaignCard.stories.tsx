import type { Meta, StoryObj } from "@storybook/react";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { CareCampaignCard } from "./CareCampaignCard";

const meta: Meta<typeof CareCampaignCard> = {
  title: "Core/CustomerCareGarage/CareCampaignCard",
  component: CareCampaignCard,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <CareStoryProvider>
        <div className="w-[720px]">
          <Story />
        </div>
      </CareStoryProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof CareCampaignCard>;

/** Tin cảm ơn sau dịch vụ (đủ trường chống gửi nhiều, báo đánh giá). */
export const ThanksAfterService: Story = {
  args: { campaign: "THANKS_AFTER_SERVICE" },
};

/** Tin xác nhận nhận xe (chỉ lịch gửi, template). */
export const ReceptionReceived: Story = {
  args: { campaign: "RECEPTION_RECEIVED" },
};
