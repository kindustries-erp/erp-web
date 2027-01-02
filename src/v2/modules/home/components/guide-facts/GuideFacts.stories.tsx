import type { Meta, StoryObj } from "@storybook/react";
import { GuideFacts } from "./GuideFacts";

const meta: Meta<typeof GuideFacts> = {
  title: "V2/Home/GuideFacts",
  component: GuideFacts,
  args: {
    example: {
      head: ["Việc", "Khách còn nợ"],
      rows: [
        ["Xuất hóa đơn 125", "11.000.000đ"],
        ["Khách chuyển 8.000.000đ", "3.000.000đ"],
      ],
    },
    cases: ["Khách trả một phần: cấn đúng số đã nhận."],
  },
};
export default meta;

type Story = StoryObj<typeof GuideFacts>;

export const Vietnamese: Story = {};
export const English: Story = {
  args: {
    example: {
      head: ["Action", "Customer owes"],
      rows: [["Issue invoice 125", "11,000,000đ"]],
    },
    cases: ["Partial payment: match only what was received."],
  },
};
export const CasesOnly: Story = { args: { example: undefined } };
