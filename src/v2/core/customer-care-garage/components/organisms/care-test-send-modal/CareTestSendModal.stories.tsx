import type { Meta, StoryObj } from "@storybook/react";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { CareTestSendModal } from "./CareTestSendModal";

const meta: Meta<typeof CareTestSendModal> = {
  title: "Core/CustomerCareGarage/CareTestSendModal",
  component: CareTestSendModal,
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
type Story = StoryObj<typeof CareTestSendModal>;

/** Gửi thử template tới một SĐT. */
export const Open: Story = {
  args: { open: true, campaign: "THANKS_AFTER_SERVICE", onClose: () => {} },
};
