import type { Meta, StoryObj } from "@storybook/react";
import { V2ExcelPreviewView } from "./V2RichPreviewView";

const meta: Meta<typeof V2ExcelPreviewView> = {
  title: "Shared/Organisms/V2FilePreviewPanel/V2RichPreviewView",
  component: V2ExcelPreviewView,
};
export default meta;

type Story = StoryObj<typeof V2ExcelPreviewView>;

export const ExcelSheet: Story = {
  args: {
    sheets: [
      {
        name: "Tong hợp",
        rows: [
          ["STT", "Nội dung", "Giá trị"],
          ["1", "Hóa đơn VAT", "12.500.000"],
        ],
      },
    ],
  },
};
