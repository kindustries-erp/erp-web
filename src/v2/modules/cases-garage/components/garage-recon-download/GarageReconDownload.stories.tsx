import type { Meta, StoryObj } from "@storybook/react";
import { GarageReconDownload } from "./GarageReconDownload";

const meta: Meta<typeof GarageReconDownload> = {
  title: "Modules/CasesGarage/GarageReconDownload",
  component: GarageReconDownload,
  args: {
    title: "Đối soát garage ví dụ",
    activeKey: "work",
    activeLabel: "Đối soát",
    rowCount: 12,
    columnCount: 20,
    getSheets: () => [],
    k: (key) => key,
  },
};
export default meta;

export const Default: StoryObj<typeof GarageReconDownload> = {};
