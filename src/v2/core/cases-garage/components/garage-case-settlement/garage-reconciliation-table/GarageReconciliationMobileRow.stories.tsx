import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSettlement.locale";
import { reconcileGarageCase } from "../garageReconciliation.helper";
import {
  caseSettlement,
  otherVoucher,
} from "../mocks/garageCaseSettlement.fixture";
import { GarageReconciliationMobileRow } from "./GarageReconciliationMobileRow";

const data = caseSettlement({ otherVouchers: [otherVoucher()] });
const [receivable, payable] = reconcileGarageCase(data).sections;
const columns = [
  { id: "voucher", header: "Phiếu" },
  { id: "statement", header: "Sao kê" },
  { id: "invoice", header: "Hóa đơn" },
  { id: "status", header: "Tình trạng" },
];

const meta: Meta<typeof GarageReconciliationMobileRow> = {
  title: "Core/CasesGarage/GarageReconciliationMobileRow",
  component: GarageReconciliationMobileRow,
  args: {
    columns,
    permissions: data.permissions,
    onAction: () => undefined,
    onRelease: () => undefined,
    openDocument: () => () => undefined,
  },
  parameters: { viewport: { defaultViewport: "mobile1" } },
};

export default meta;

type Story = StoryObj<typeof GarageReconciliationMobileRow>;

export const Receivable: Story = { args: { row: receivable.rows[0] } };
export const Payable: Story = { args: { row: payable.rows[0] } };
