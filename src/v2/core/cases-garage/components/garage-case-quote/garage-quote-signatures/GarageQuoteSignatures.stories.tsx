import type { Meta, StoryObj } from "@storybook/react";
import "../../../garageCases.locale";
import { GarageQuoteSignatures } from "./GarageQuoteSignatures";

const meta: Meta<typeof GarageQuoteSignatures> = {
  title: "Core/CasesGarage/GarageQuoteSignatures",
  component: GarageQuoteSignatures,
};

export default meta;

type Story = StoryObj<typeof GarageQuoteSignatures>;

export const Default: Story = {};
