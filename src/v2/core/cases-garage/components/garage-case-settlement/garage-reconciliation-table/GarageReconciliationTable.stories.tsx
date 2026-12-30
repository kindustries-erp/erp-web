import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSettlement.locale";
import {
  bankStatement,
  caseSettlement,
  otherVoucher,
  settlementLine,
  settlementVoucher,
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
/** Khách trả một phần: phần còn lại là dòng riêng có số tiền. Một phiếu chi trả hai hạng mục. */
export const PartialAndShared: Story = {
  args: {
    data: caseSettlement({
      lines: [
        settlementLine({
          settledAmount: 1_500_000,
          outstanding: 2_000_000,
          vouchers: [
            settlementVoucher({
              amount: 1_500_000,
              voucherAmount: 1_500_000,
              statement: bankStatement("BNK-0711"),
              needsStatement: false,
            }),
          ],
        }),
        ...[
          { debtId: "d-paint", partyName: "Thuê thợ sơn", amount: 300_000 },
          { debtId: "d-color", partyName: "Mua sơn", amount: 250_000 },
        ].map(({ debtId, partyName, amount }) =>
          settlementLine({
            debtId,
            partyName,
            direction: "PAYABLE",
            partyType: "SUPPLIER",
            originalAmount: amount,
            settledAmount: amount,
            outstanding: 0,
            missingInvoice: amount,
            waitingInvoices: [],
            vouchers: [
              settlementVoucher({
                id: "v-488",
                code: "PC-0488",
                amount,
                voucherAmount: 550_000,
                otherDebts: 1,
              }),
            ],
            todo: ["STATEMENT", "INVOICE"],
          }),
        ),
      ],
      otherVouchers: [otherVoucher()],
    }),
  },
};
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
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
