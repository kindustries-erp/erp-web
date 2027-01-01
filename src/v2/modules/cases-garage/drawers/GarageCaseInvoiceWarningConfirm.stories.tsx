import type { Meta, StoryObj } from "@storybook/react";
import "../garageCasesPage.locale";
import { GarageCaseInvoiceWarningConfirm } from "./GarageCaseInvoiceWarningConfirm";

const meta: Meta<typeof GarageCaseInvoiceWarningConfirm> = {
  title: "Modules/CasesGarage/GarageCaseInvoiceWarningConfirm",
  component: GarageCaseInvoiceWarningConfirm,
};

export default meta;

type Story = StoryObj<typeof GarageCaseInvoiceWarningConfirm>;

export const Open: Story = {
  args: { open: true, onConfirm: () => {}, onCancel: () => {} },
};
