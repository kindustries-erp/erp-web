import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSettlement.locale";
import {
  bankStatement,
  caseSettlement,
  otherVoucher,
  unnettedLine,
} from "../mocks/garageCaseSettlement.fixture";
import { GarageReconciliationTable } from "./GarageReconciliationTable";

const meta: Meta<typeof GarageReconciliationTable> = {
  title: "Core/CasesGarage/GarageReconciliationTable",
  component: GarageReconciliationTable,
  args: {
    data: caseSettlement({
      otherVouchers: [
        otherVoucher(),
        otherVoucher({ id: "e", code: "PT-0020", status: "EXPECTED" }),
        otherVoucher({ id: "c", code: "PT-0021", status: "CANCELLED" }),
      ],
    }),
    onAction: () => undefined,
    onRelease: () => undefined,
    openDocument: () => () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof GarageReconciliationTable>;

export const Default: Story = {};
export const NotNetted: Story = {
  args: { data: caseSettlement({ lines: [unnettedLine()] }) },
};
/** Phiếu cũ không theo dõi công nợ: chia theo bên trả, số phải thu chỉ để đối chiếu. */
export const Reference: Story = {
  args: {
    data: caseSettlement({
      lines: [],
      reference: {
        customer: 500_000,
        insurer: 0,
        issuesInvoice: true,
        invoices: [{ id: "i", code: "1380", amount: 500_000 }],
      },
      otherVouchers: [
        otherVoucher({
          voucherType: "RECEIPT",
          payerType: "KH",
          isCash: false,
          statement: bankStatement("BNK-0619"),
        }),
      ],
    }),
  },
};
export const Empty: Story = { args: { data: caseSettlement({ lines: [] }) } };
