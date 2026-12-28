import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseVouchers.locale";
import { createGarageVoucherDraft } from "../garageCaseVoucherDraft.helper";
import {
  GarageCaseVoucherDrawerForm,
  GarageVoucherPartySection,
} from "./GarageCaseVoucherDrawerForm";

const context = { caseCode: "SC-202612-001", licensePlate: "30A-12345" };
const slot = (text: string) => (
  <div className="rounded border border-border p-2 text-xs">{text}</div>
);

function TwoColumns({ voucherType }: { voucherType: "RECEIPT" | "PAYMENT" }) {
  const [draft, setDraft] = useState(
    createGarageVoucherDraft(context, voucherType, "2026-12-01"),
  );
  const form = { context, draft, onChange: setDraft };
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <GarageCaseVoucherDrawerForm
        {...form}
        allowExpected
        caseSlot={slot("Phiếu dịch vụ và khoản nợ")}
        attachmentSlot={slot("Tệp đính kèm")}
      />
      <GarageVoucherPartySection
        {...form}
        partnerSlot={slot("Đối tượng")}
        transferSlot={slot("Tài khoản và mã QR")}
      />
    </div>
  );
}

const meta: Meta<typeof TwoColumns> = {
  title: "Core/CasesGarage/GarageCaseVoucherDrawerForm",
  component: TwoColumns,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof TwoColumns>;

export const Receipt: Story = { args: { voucherType: "RECEIPT" } };
export const Payment: Story = { args: { voucherType: "PAYMENT" } };
