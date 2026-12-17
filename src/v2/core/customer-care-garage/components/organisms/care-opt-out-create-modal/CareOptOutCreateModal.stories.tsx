import type { Meta, StoryObj } from "@storybook/react";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { CareOptOutCreateModal } from "./CareOptOutCreateModal";

const meta: Meta<typeof CareOptOutCreateModal> = {
  title: "Core/CustomerCareGarage/CareOptOutCreateModal",
  component: CareOptOutCreateModal,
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
type Story = StoryObj<typeof CareOptOutCreateModal>;

/** Thêm số không nhận tin. */
export const Open: Story = { args: { open: true, onClose: () => {} } };
