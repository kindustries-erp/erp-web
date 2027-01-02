import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { EmployeeLink } from "../components/molecules/employee-link";
import "../employees.locale";
import { EmployeeDetailProvider } from "./EmployeeDetailProvider";

const client = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

/** Chưa đăng nhập thì không có quyền xem Nhân viên, nên tên là chữ thường. */
const meta: Meta<typeof EmployeeDetailProvider> = {
  title: "Core/Employees/EmployeeDetailProvider",
  component: EmployeeDetailProvider,
  args: {
    children: <EmployeeLink employeeId="nv-1" text="Nguyễn Văn An · NV001" />,
  },
  decorators: [
    (Story) => (
      <QueryClientProvider client={client}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof EmployeeDetailProvider>;

export const WithoutPermission: Story = {};
