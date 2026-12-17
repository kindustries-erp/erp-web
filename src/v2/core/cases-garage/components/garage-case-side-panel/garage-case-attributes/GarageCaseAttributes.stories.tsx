import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSidePanel.locale";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { CATEGORIES } from "../../garage-cases-table/mocks/garageCaseColumns.fixture";
import { attributeDefs } from "../mocks/garageCaseSidePanel.fixture";
import { GarageCaseAttributes } from "./GarageCaseAttributes";

const meta: Meta<typeof GarageCaseAttributes> = {
  title: "Core/CasesGarage/GarageCaseAttributes",
  component: GarageCaseAttributes,
};

export default meta;

type Story = StoryObj<typeof GarageCaseAttributes>;

export const Default: Story = {
  args: {
    record: caseDetail({
      excludeFromReports: true,
      excludeFromDebt: true,
      customAttributes: { area: "south", urgent: "true", due: "2026-11-05" },
    }),
    options: { categories: CATEGORIES, attributeDefs: attributeDefs() },
  },
};

export const LoadFailed: Story = {
  args: { record: caseDetail(), failed: true },
};
