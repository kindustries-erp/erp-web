import type { Meta, StoryObj } from "@storybook/react";
import { scopedReconciliationText } from "@/v2/core/reconciliation";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  buildFinanceRecon,
  indexFinanceRecon,
} from "../../../domain/financeReconModel.rule";
import { financeReconRows } from "../../../domain/financeReconSheet.rule";
import { FINANCE_RECON_TEXT_SCOPE } from "../../../financeReconciliation.locale";
import { financeReconFixture as view } from "../../../testing/financeRecon.fixture";
import { FinanceReconRowCard } from "./FinanceReconRowCard";

const model = buildFinanceRecon(view, indexFinanceRecon(view), []);

const Card = ({ sheet }: { sheet: "statement" | "invoice" }) => {
  const { t } = useV2Translation();
  const k = scopedReconciliationText(t, FINANCE_RECON_TEXT_SCOPE);
  const [record] = financeReconRows({ model, extra: new Set(), k }, sheet);
  return <FinanceReconRowCard record={record} model={model} k={k} />;
};

const meta: Meta<typeof Card> = {
  title: "V2/Modules/CashflowManagement/FinanceReconRowCard",
  component: Card,
  args: { sheet: "statement" },
};
export default meta;
type Story = StoryObj<typeof Card>;

export const Statement: Story = {};
export const Invoice: Story = { args: { sheet: "invoice" } };
