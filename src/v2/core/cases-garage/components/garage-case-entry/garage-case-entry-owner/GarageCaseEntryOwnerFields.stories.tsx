import type { Meta, StoryObj } from "@storybook/react";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { CATEGORIES } from "../../garage-cases-table/mocks/garageCaseColumns.fixture";
import { GarageCaseEntryOwnerFields } from "./GarageCaseEntryOwnerFields";

const meta: Meta<typeof GarageCaseEntryOwnerFields> = {
  title: "Core/CasesGarage/GarageCaseEntryOwnerFields",
  component: GarageCaseEntryOwnerFields,
  args: {
    record: caseDetail({ advisorName: "Trần Bình" }),
    categories: CATEGORIES,
  },
};

export default meta;

type Story = StoryObj<typeof GarageCaseEntryOwnerFields>;

export const View: Story = {};

export const QuickEdit: Story = {
  args: { onEditClassification: () => undefined },
};
