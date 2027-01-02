import type { Meta, StoryObj } from "@storybook/react";
import { EmployeeDetailContext } from "./EmployeeDetailContext";
import { EmployeeLink } from "./EmployeeLink";

const meta: Meta<typeof EmployeeLink> = {
  title: "Core/Employees/EmployeeLink",
  component: EmployeeLink,
  tags: ["autodocs"],
  args: { employeeId: "nv-1", text: "Nguyễn Văn An · NV001" },
  decorators: [
    (Story) => (
      <EmployeeDetailContext.Provider value={() => undefined}>
        <Story />
      </EmployeeDetailContext.Provider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof EmployeeLink>;

export const Link: Story = {};
export const NotAnEmployee: Story = { args: { employeeId: null } };
