import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSettlement.locale";
import { reconcileGarageCase } from "../garageReconciliation.helper";
import {
  caseSettlement,
  otherVoucher,
} from "../mocks/garageCaseSettlement.fixture";
import { GarageReconciliationRowActions } from "./GarageReconciliationRowActions";

const data = caseSettlement({ otherVouchers: [otherVoucher()] });
const [receivable, payable] = reconcileGarageCase(data).sections;

const meta: Meta<typeof GarageReconciliationRowActions> = {
  title: "Core/CasesGarage/GarageReconciliationRowActions",
  component: GarageReconciliationRowActions,
  args: {
    permissions: data.permissions,
    onAction: () => undefined,
    onRelease: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof GarageReconciliationRowActions>;

export const Receivable: Story = { args: { row: receivable.rows[0] } };
export const Payable: Story = { args: { row: payable.rows[0] } };
