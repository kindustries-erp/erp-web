import type { Meta, StoryObj } from "@storybook/react";
import { CalendarPendingFilesField } from "./CalendarPendingFilesField";

const meta: Meta<typeof CalendarPendingFilesField> = {
  title: "Modules/CalendarEvents/Molecules/CalendarPendingFilesField",
  component: CalendarPendingFilesField,
};
export default meta;

type Story = StoryObj<typeof CalendarPendingFilesField>;

export const Empty: Story = {
  args: {
    files: [],
    onAdd: () => undefined,
    onRemove: () => undefined,
  },
};

export const WithFiles: Story = {
  args: {
    files: [
      new File(["demo"], "quyet-dinh.docx", {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
    ],
    onAdd: () => undefined,
    onRemove: () => undefined,
  },
};
