import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSettlement.locale";
import { reconcileGarageCase } from "../garageReconciliation.helper";
import {
  caseSettlement,
  otherVoucher,
} from "../mocks/garageCaseSettlement.fixture";
import { GarageReconciliationSectionCard } from "./GarageReconciliationSectionCard";

const data = caseSettlement({ otherVouchers: [otherVoucher()] });
const [receivable, payable, , otherPayment] =
  reconcileGarageCase(data).sections;

const meta: Meta<typeof GarageReconciliationSectionCard> = {
  title: "Core/CasesGarage/GarageReconciliationSectionCard",
  component: GarageReconciliationSectionCard,
  args: {
    mainDue: payable.due,
    permissions: data.permissions,
    onAction: () => undefined,
    onRelease: () => undefined,
    openDocument: () => () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof GarageReconciliationSectionCard>;

export const Receivable: Story = { args: { section: receivable } };
export const Payable: Story = { args: { section: payable } };
export const OtherPayment: Story = { args: { section: otherPayment } };
export const Mobile: Story = {
  args: { section: receivable },
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
