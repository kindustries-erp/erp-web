import type { Meta, StoryObj } from "@storybook/react";
import { EmployeesManagementActions } from "./EmployeesManagementActions";
import type { EmployeesManagementPageState } from "./EmployeesManagementPage.hook";

const t = (_key: string, fallback?: string) => fallback ?? _key;

/** Chỉ các field nút cần; phần còn lại của state không dùng ở đây */
const state = (canCreate: boolean, canUpdate: boolean) =>
  ({
    t,
    canCreate,
    canUpdate,
    open: () => undefined,
    setImportOpen: () => undefined,
  }) as unknown as EmployeesManagementPageState;

const meta: Meta<typeof EmployeesManagementActions> = {
  title: "Modules/EmployeesManagement/EmployeesManagementActions",
  component: EmployeesManagementActions,
  tags: ["autodocs"],
  args: { state: state(true, true) },
};

export default meta;
type Story = StoryObj<typeof EmployeesManagementActions>;

export const DuQuyen: Story = {};
export const ChiQuyenTao: Story = { args: { state: state(true, false) } };
