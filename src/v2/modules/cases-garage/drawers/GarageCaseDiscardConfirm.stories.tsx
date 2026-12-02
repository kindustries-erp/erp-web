import type { Meta, StoryObj } from "@storybook/react";
import "../garageCasesPage.locale";
import { GarageCaseDiscardConfirm } from "./GarageCaseDiscardConfirm";

const meta: Meta<typeof GarageCaseDiscardConfirm> = {
  title: "Modules/CasesGarage/GarageCaseDiscardConfirm",
  component: GarageCaseDiscardConfirm,
};

export default meta;

type Story = StoryObj<typeof GarageCaseDiscardConfirm>;

export const Open: Story = {
  args: { open: true, onConfirm: () => {}, onCancel: () => {} },
};
