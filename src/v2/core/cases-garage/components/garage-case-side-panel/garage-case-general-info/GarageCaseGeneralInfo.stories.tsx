import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSidePanel.locale";
import { caseItem } from "../../garage-cases-table/mocks/garageCaseColumns.fixture";
import { GarageCaseGeneralInfo } from "./GarageCaseGeneralInfo";

const meta: Meta<typeof GarageCaseGeneralInfo> = {
  title: "Core/CasesGarage/GarageCaseGeneralInfo",
  component: GarageCaseGeneralInfo,
};

export default meta;

type Story = StoryObj<typeof GarageCaseGeneralInfo>;

export const Default: Story = {
  args: {
    record: caseItem({
      voucherCustomerName: "Anh B",
      customerSourceName: "Khách vãng lai",
      customerSourceCode: "VL",
      internalNotes: "Hẹn giao xe chiều thứ sáu.",
    }),
  },
};
