import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseSettlement.locale";
import {
  createSettlementDraft,
  settlementSources,
} from "../garageSettlementDraft.helper";
import type { GarageSettlementLine } from "../garageCaseSettlement.type";
import {
  ALL_ALLOWED,
  insurerLine,
  settlementLine,
  settlementResult,
  settlementStatement,
  unnettedLine,
} from "../mocks/garageCaseSettlement.fixture";
import { GarageSettlementModal } from "./GarageSettlementModal";
import { GarageSettlementStatementPicker } from "./GarageSettlementStatementPicker";

const noop = () => undefined;
const forLine = (line: GarageSettlementLine) => ({
  line,
  draft: createSettlementDraft(line, ALL_ALLOWED, "2026-07-20"),
  sources: settlementSources(line, ALL_ALLOWED),
});

const meta: Meta<typeof GarageSettlementModal> = {
  title: "Core/CasesGarage/GarageSettlementModal",
  component: GarageSettlementModal,
  args: {
    ...forLine(settlementLine()),
    statements: (
      <GarageSettlementStatementPicker
        data={{
          items: [settlementStatement()],
          pagination: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
        }}
        query={{ search: "", page: 1, pageSize: 10 }}
        loading={false}
        failed={false}
        selected={settlementStatement()}
        onQueryChange={noop}
        onSelect={noop}
      />
    ),
    result: settlementResult(),
    loading: false,
    saving: false,
    onSourceChange: noop,
    onChange: noop,
    onSave: noop,
    onClose: noop,
  },
};

export default meta;

type Story = StoryObj<typeof GarageSettlementModal>;

export const Collect: Story = {};
export const Complete: Story = { args: forLine(insurerLine()) };
export const NettingOnly: Story = {
  args: {
    ...forLine(unnettedLine()),
    result: settlementResult({
      effects: [
        {
          type: "STATEMENT_NETTED",
          statementCode: "BNK-0720",
          invoiceCode: "C26T-102",
          amount: 10_000_000,
        },
      ],
      outstandingBefore: 0,
      outstandingAfter: 0,
    }),
  },
};
export const Invalid: Story = { args: { error: "Chọn dòng sao kê" } };
