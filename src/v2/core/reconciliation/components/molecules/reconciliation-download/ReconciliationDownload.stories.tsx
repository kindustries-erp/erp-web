import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationDownload } from "./ReconciliationDownload";

const meta: Meta<typeof ReconciliationDownload> = {
  title: "V2/Core/Reconciliation/ReconciliationDownload",
  component: ReconciliationDownload,
  args: {
    title: "Đối soát garage ví dụ",
    activeKey: "work",
    activeLabel: "Đối soát",
    rowCount: 12,
    columnCount: 20,
    getSheets: () => [],
    getFormulaSheets: () => [],
    k: (key) => key,
  },
};
export default meta;

export const Default: StoryObj<typeof ReconciliationDownload> = {};
