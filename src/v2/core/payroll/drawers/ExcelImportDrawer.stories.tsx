import type { Meta, StoryObj } from "@storybook/react";
import { PayrollStoryData } from "../test/payroll.story";
import { ExcelImportDrawer } from "./ExcelImportDrawer";

const meta: Meta<typeof ExcelImportDrawer> = {
  title: "V2/Core/Payroll/ExcelImportDrawer",
  component: ExcelImportDrawer,
  decorators: [
    (Story) => (
      <PayrollStoryData>
        <Story />
      </PayrollStoryData>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof ExcelImportDrawer>;

export const Default: Story = {
  args: {
    id: "story-import",
    title: "Nạp file",
    subtitle: "Đào Trí, tháng 01/2027",
    hint: "Ô trống giữ số đang có.",
    templateName: "mau",
    loadTemplate: () => Promise.resolve(new Blob()),
    importFile: () => Promise.reject(new Error("story")),
    onDone: () => undefined,
    onClose: () => undefined,
  },
};
