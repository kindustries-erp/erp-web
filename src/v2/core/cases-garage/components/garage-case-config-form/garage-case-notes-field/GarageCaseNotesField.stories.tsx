import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseConfigForm.locale";
import { GarageCaseNotesField } from "./GarageCaseNotesField";

const meta: Meta<typeof GarageCaseNotesField> = {
  title: "Core/CasesGarage/GarageCaseNotesField",
  component: GarageCaseNotesField,
};

export default meta;

type Story = StoryObj<typeof GarageCaseNotesField>;

export const Default: Story = {
  args: { value: "Hẹn giao xe chiều thứ sáu.", onChange: () => undefined },
};
