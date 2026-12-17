import type { Meta, StoryObj } from "@storybook/react";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { careConnectionInvalid } from "../../../test/customerCare.fixtures";
import { CareConnectionCard } from "./CareConnectionCard";

const meta: Meta<typeof CareConnectionCard> = {
  title: "Core/CustomerCareGarage/CareConnectionCard",
  component: CareConnectionCard,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof CareConnectionCard>;

/** Kết nối OA bình thường. */
export const Connected: Story = {
  render: () => (
    <CareStoryProvider>
      <div className="w-96">
        <CareConnectionCard />
      </div>
    </CareStoryProvider>
  ),
};

/** Token hỏng: hiện lỗi gần nhất. */
export const TokenInvalid: Story = {
  render: () => (
    <CareStoryProvider connection={careConnectionInvalid}>
      <div className="w-96">
        <CareConnectionCard />
      </div>
    </CareStoryProvider>
  ),
};
