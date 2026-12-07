import type { Meta, StoryObj } from "@storybook/react";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { careFeedbackRow } from "../../../test/customerCare.fixtures";
import { CareFeedbackHandlingModal } from "./CareFeedbackHandlingModal";

const meta: Meta<typeof CareFeedbackHandlingModal> = {
  title: "Core/CustomerCareGarage/CareFeedbackHandlingModal",
  component: CareFeedbackHandlingModal,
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
type Story = StoryObj<typeof CareFeedbackHandlingModal>;

/** Đánh giá thấp mới, chưa xử lý. */
export const NewLowRating: Story = {
  args: { feedback: careFeedbackRow, onClose: () => {} },
};

/** Đánh giá đã liên hệ, có ghi chú. */
export const Contacted: Story = {
  args: {
    feedback: {
      ...careFeedbackRow,
      handlingStatus: "CONTACTED",
      handlingNote: "Đã gọi xin lỗi khách",
    },
    onClose: () => {},
  },
};
