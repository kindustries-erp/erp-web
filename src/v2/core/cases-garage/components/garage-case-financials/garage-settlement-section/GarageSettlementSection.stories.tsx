import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseFinancials.locale";
import { buildGarageCaseDocumentRows } from "../garageCaseDocument.helper";
import { GarageCaseSide } from "../garageCaseFinancials.type";
import {
  linkedInvoice,
  settlement,
} from "../mocks/garageCaseFinancials.fixture";
import { GarageSettlementSection } from "./GarageSettlementSection";

const meta: Meta<typeof GarageSettlementSection> = {
  title: "Core/CasesGarage/GarageSettlementSection",
  component: GarageSettlementSection,
  args: {
    title: "1. Phải thu & cấn trừ",
    summaryRows: [
      { key: "total", label: "Tổng phải thu", value: "10.000.000 ₫" },
    ],
    total: 10_000_000,
    onOpenDocument: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof GarageSettlementSection>;

export const WithDocuments: Story = {
  args: {
    rows: buildGarageCaseDocumentRows(
      GarageCaseSide.RECEIVABLE,
      [settlement({ payerType: "BH" })],
      [linkedInvoice()],
      (key) => key,
    ),
  },
};
export const Empty: Story = { args: { rows: [] } };
