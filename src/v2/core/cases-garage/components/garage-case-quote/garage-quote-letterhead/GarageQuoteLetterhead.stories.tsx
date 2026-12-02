import type { Meta, StoryObj } from "@storybook/react";
import "../../../garageCases.locale";
import { GarageQuoteLetterhead } from "./GarageQuoteLetterhead";

const meta: Meta<typeof GarageQuoteLetterhead> = {
  title: "Core/CasesGarage/GarageQuoteLetterhead",
  component: GarageQuoteLetterhead,
};

export default meta;

type Story = StoryObj<typeof GarageQuoteLetterhead>;

export const Full: Story = {
  args: {
    companyName: "Công ty mẫu",
    taxCode: "0300000000",
    address: "1 Đường Mẫu",
    phone: "0900000000",
    email: "lienhe@example.test",
  },
};
export const NameOnly: Story = { args: { companyName: "Công ty mẫu" } };
