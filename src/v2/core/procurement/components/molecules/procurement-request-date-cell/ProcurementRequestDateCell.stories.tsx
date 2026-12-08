import type { Meta, StoryObj } from "@storybook/react";
import type { ProcurementRequestRow } from "../../../procurement.types";
import { ProcurementRequestDateCell } from "./ProcurementRequestDateCell";

const row = (sentAt?: string) =>
  ({
    requestDate: "2026-12-08",
    approval: sentAt ? { submit: { at: sentAt } } : undefined,
  }) as ProcurementRequestRow;

const meta: Meta<typeof ProcurementRequestDateCell> = {
  title: "Core/Procurement/ProcurementRequestDateCell",
  component: ProcurementRequestDateCell,
  args: { t: (_, fallback) => fallback },
};

export default meta;
type Story = StoryObj<typeof ProcurementRequestDateCell>;

/** Nháp chưa gửi: chỉ có ngày. */
export const Draft: Story = { args: { row: row() } };

/** Gửi cùng ngày: ngày kèm giờ. */
export const SentSameDay: Story = {
  args: { row: row("2026-12-08T04:13:00.000Z") },
};

/** Gửi khác ngày: thêm dòng "Gửi: …". */
export const SentLater: Story = {
  args: { row: row("2026-12-10T04:13:00.000Z") },
};
