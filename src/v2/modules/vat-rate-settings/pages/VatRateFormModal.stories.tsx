import type { Meta, StoryObj } from "@storybook/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../vatRateSettings.locale";
import {
  VatRateFormModal,
  type VatRateFormModalProps,
} from "./VatRateFormModal";

const RATES = [
  { id: "b", rate: 10, effectiveFrom: "2027-01-01" },
  { id: "a", rate: 8, effectiveFrom: "2025-07-01" },
];

function Demo({ row, saving }: Pick<VatRateFormModalProps, "row" | "saving">) {
  const { t } = useV2Translation();
  return (
    <VatRateFormModal
      row={row}
      rates={RATES}
      saving={saving}
      tr={(key) => t(`v2.vatRateSettings.${key}`)}
      onSubmit={() => undefined}
      onClose={() => undefined}
    />
  );
}

const meta: Meta<typeof Demo> = {
  title: "Modules/VatRateSettings/VatRateFormModal",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Add: Story = { args: { saving: false } };

/** Ngày đã qua: có cảnh báo, vẫn lưu được. */
export const EditPastRate: Story = { args: { row: RATES[1], saving: false } };

export const Saving: Story = { args: { row: RATES[0], saving: true } };
