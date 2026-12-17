import type { Meta, StoryObj } from "@storybook/react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { SpreadsheetCommandBar } from "./SpreadsheetCommandBar";

const meta: Meta<typeof SpreadsheetCommandBar> = {
  title: "Core/Spreadsheet/SpreadsheetCommandBar",
  component: SpreadsheetCommandBar,
};

export default meta;
type Story = StoryObj<typeof SpreadsheetCommandBar>;

export const Default: Story = {
  args: {
    start: <V2Text weight="semibold">Bảng tính chưa đặt tên</V2Text>,
    toolbar: <V2Text color="muted">Toolbar định dạng</V2Text>,
    end: <V2Button size="xs">Lưu</V2Button>,
    formula: <V2Text className="px-2 leading-[44px]">A1 · fx</V2Text>,
  },
};
