import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSettlement.locale";
import {
  insurerLine,
  settlementResult,
} from "../mocks/garageCaseSettlement.fixture";
import { GarageSettlementReleaseModal } from "./GarageSettlementReleaseModal";

const meta: Meta<typeof GarageSettlementReleaseModal> = {
  title: "Core/CasesGarage/GarageSettlementReleaseModal",
  component: GarageSettlementReleaseModal,
  args: {
    line: insurerLine(),
    target: { kind: "invoice", allocationId: "a-102", code: "C26T-102" },
    result: settlementResult({
      effects: [
        {
          type: "INVOICE_RELEASED",
          invoiceCode: "C26T-102",
          amount: 10_000_000,
        },
      ],
      outstandingBefore: 0,
      outstandingAfter: 0,
    }),
    loading: false,
    saving: false,
    onConfirm: () => undefined,
    onClose: () => undefined,
  },
};

export default meta;

type Story = StoryObj<typeof GarageSettlementReleaseModal>;

export const Default: Story = {};
export const Loading: Story = { args: { loading: true } };
