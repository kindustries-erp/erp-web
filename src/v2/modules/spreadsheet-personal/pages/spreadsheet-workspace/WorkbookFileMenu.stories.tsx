import type { Meta, StoryObj } from "@storybook/react";
import { WorkbookFileMenu } from "./WorkbookFileMenu";
import { WorkbookTitleGroup } from "./WorkbookTitleGroup";

const meta: Meta<typeof WorkbookFileMenu> = {
  title: "Modules/SpreadsheetPersonal/WorkbookFileMenu",
  component: WorkbookFileMenu,
};

export default meta;
type Story = StoryObj<typeof WorkbookFileMenu>;

const noop = () => {};

export const Default: Story = {
  args: {
    isSaving: false,
    isExporting: false,
    onNew: noop,
    onOpenDrawer: noop,
    onImportFile: noop,
    onExportExcel: noop,
    onSave: noop,
  },
};

export const Saving: Story = { args: { ...Default.args, isSaving: true } };

/** Dòng tiêu đề của khối lệnh: tên bảng tính + trạng thái lưu, ghép với menu Tệp. */
export const WithTitleGroup: Story = {
  render: (args) => (
    <div className="flex h-11 items-center gap-2">
      <WorkbookTitleGroup
        title="Dự toán chi phí Q1"
        isDirty
        onTitleChange={noop}
      />
      <WorkbookFileMenu {...args} />
    </div>
  ),
  args: Default.args,
};
