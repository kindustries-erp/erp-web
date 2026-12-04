import type { Meta, StoryObj } from "@storybook/react";
import { withSeededQueries } from "../../test/debtsGarage.story";
import { DebtVoucherCreateModal } from "./DebtVoucherCreateModal";

/** Bấm "Lưu phiếu" sẽ gọi API thật; story chỉ để xem form điền sẵn. */
const meta: Meta<typeof DebtVoucherCreateModal> = {
  title: "Modules/DebtsGarage/DebtVoucherCreateModal",
  component: DebtVoucherCreateModal,
  decorators: [withSeededQueries(() => undefined)],
  args: {
    caseId: "00000000-0000-4000-8000-000000000001",
    context: {
      caseCode: "GR-PDV2611-0001",
      licensePlate: "30A12345",
      customerName: "Khách mẫu A",
      outstanding: 6_000_000,
    },
    onClose: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof DebtVoucherCreateModal>;

export const Default: Story = {};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
