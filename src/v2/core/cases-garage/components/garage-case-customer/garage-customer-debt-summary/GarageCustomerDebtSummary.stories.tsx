import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseCustomer.locale";
import { customerExtraData } from "../mocks/garageCaseCustomer.fixture";
import { GarageCustomerDebtSummary } from "./GarageCustomerDebtSummary";

const meta: Meta<typeof GarageCustomerDebtSummary> = {
  title: "Core/CasesGarage/GarageCustomerDebtSummary",
  component: GarageCustomerDebtSummary,
};

export default meta;

type Story = StoryObj<typeof GarageCustomerDebtSummary>;

export const WithDebt: Story = { args: customerExtraData() };
export const NoCustomerCode: Story = {
  args: customerExtraData({ code: null, caseCount: 1 }),
};
