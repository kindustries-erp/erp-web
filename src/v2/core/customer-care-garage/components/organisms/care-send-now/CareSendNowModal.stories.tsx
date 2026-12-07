import type { Meta, StoryObj } from "@storybook/react";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { careMessageRow } from "../../../test/customerCare.fixtures";
import { CareSendNowModal } from "./CareSendNowModal";

const meta: Meta<typeof CareSendNowModal> = {
  title: "Core/CustomerCareGarage/CareSendNowModal",
  component: CareSendNowModal,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <CareStoryProvider>
        <Story />
      </CareStoryProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof CareSendNowModal>;

/** Xác nhận gửi ngay một tin đang chờ. */
export const Open: Story = {
  args: { target: careMessageRow, onClose: () => {} },
};
