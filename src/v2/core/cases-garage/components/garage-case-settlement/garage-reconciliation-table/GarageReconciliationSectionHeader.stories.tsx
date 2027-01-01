import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSettlement.locale";
import { reconcileGarageCase } from "../garageReconciliation.helper";
import {
  caseSettlement,
  otherVoucher,
} from "../mocks/garageCaseSettlement.fixture";
import { GarageReconciliationSectionHeader } from "./GarageReconciliationSectionHeader";

const data = caseSettlement({ otherVouchers: [otherVoucher()] });
const [receivable, payable, , otherPayment] =
  reconcileGarageCase(data).sections;

const meta: Meta<typeof GarageReconciliationSectionHeader> = {
  title: "Core/CasesGarage/GarageReconciliationSectionHeader",
  component: GarageReconciliationSectionHeader,
  args: { mainDue: payable.due },
};

export default meta;

type Story = StoryObj<typeof GarageReconciliationSectionHeader>;

export const Receivable: Story = { args: { section: receivable } };
export const Payable: Story = { args: { section: payable } };
export const OtherPayment: Story = { args: { section: otherPayment } };
