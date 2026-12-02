import type { Meta, StoryObj } from "@storybook/react";
import "../../../garageCases.locale";
import { caseDetail } from "../mocks/garageQuote.fixture";
import { GarageQuoteInfoGrid } from "./GarageQuoteInfoGrid";

const meta: Meta<typeof GarageQuoteInfoGrid> = {
  title: "Core/CasesGarage/GarageQuoteInfoGrid",
  component: GarageQuoteInfoGrid,
};

export default meta;

type Story = StoryObj<typeof GarageQuoteInfoGrid>;

export const Default: Story = { args: { record: caseDetail() } };
