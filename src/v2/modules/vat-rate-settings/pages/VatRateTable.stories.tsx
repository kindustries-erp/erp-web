import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../vatRateSettings.locale";
import { VatRateTable, type VatRateTableProps } from "./VatRateTable";

const RATES = [
  { id: "b", rate: 10, effectiveFrom: "2027-01-01" },
  { id: "a", rate: 8, effectiveFrom: "2025-07-01" },
];

function Demo({
  rates,
  canEdit,
}: Pick<VatRateTableProps, "rates" | "canEdit">) {
  const { t } = useV2Translation();
  return (
    <div className="max-w-3xl">
      <VatRateTable
        rates={rates}
        canEdit={canEdit}
        tr={(key) => t(`v2.vatRateSettings.${key}`)}
        onEdit={() => undefined}
        onDelete={() => undefined}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Modules/VatRateSettings/VatRateTable",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Editable: Story = { args: { rates: RATES, canEdit: true } };

export const ReadOnly: Story = { args: { rates: RATES, canEdit: false } };

/** Mức cuối cùng không xóa được. */
export const LastRate: Story = {
  args: { rates: RATES.slice(1), canEdit: true },
};
