import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseVouchers.locale";
import {
  createGarageVoucherDraft,
  type GarageCaseVoucherContext,
} from "../garageCaseVoucherDraft.helper";
import { GarageCaseVoucherForm } from "./GarageCaseVoucherForm";
import type { GarageCaseVoucherFormProps } from "./GarageCaseVoucherForm.type";

const context: GarageCaseVoucherContext = {
  caseCode: "SC-202612-001",
  licensePlate: "30A-12345",
  customerName: "Anh Minh",
  outstanding: 2_000_000,
};

function Stateful(props: Partial<GarageCaseVoucherFormProps>) {
  const [draft, setDraft] = useState(
    createGarageVoucherDraft(context, "RECEIPT", "2026-12-01"),
  );
  return (
    <GarageCaseVoucherForm
      context={context}
      draft={draft}
      onChange={setDraft}
      {...props}
    />
  );
}

const meta: Meta<typeof Stateful> = {
  title: "Core/CasesGarage/GarageCaseVoucherForm",
  component: Stateful,
};

export default meta;

type Story = StoryObj<typeof Stateful>;

export const Receipt: Story = {};
export const WithErrors: Story = {
  args: {
    errors: { amount: "positive" },
    submitError: "Phiếu dịch vụ đã khóa sổ, không tạo được phiếu thu chi",
  },
};
export const Saving: Story = { args: { disabled: true } };
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
