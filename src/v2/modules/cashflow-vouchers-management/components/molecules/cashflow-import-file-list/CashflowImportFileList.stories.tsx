import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflowManagement.locale";
import { CashflowImportFileList } from "./CashflowImportFileList";

const meta: Meta<typeof CashflowImportFileList> = {
  title: "V2/Modules/CashflowManagement/ImportFileList",
  component: CashflowImportFileList,
  args: {
    files: [
      new File(["abc"], "20261130_SAO_KE_BIDV.xlsx"),
      new File(["abcdef"], "TCB.csv"),
    ],
    onPreview: () => {},
    onRemove: () => {},
  },
};
export default meta;
type Story = StoryObj<typeof CashflowImportFileList>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
