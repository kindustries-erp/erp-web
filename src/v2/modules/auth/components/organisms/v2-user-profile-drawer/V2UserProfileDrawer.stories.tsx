import type { Meta, StoryObj } from "@storybook/react";
import { V2UserProfileDrawer } from "./V2UserProfileDrawer";
import type { V2ProfileData } from "@/v2/modules/auth/api/v2AuthApi";

const mockProfile: V2ProfileData = {
  id: "u1",
  email: "admin@liouni.com",
  status: "ACTIVE",
  employeeId: "e1",
  roleName: "Quản trị hệ thống",
  employee: {
    id: "e1",
    employeeCode: "NV001",
    fullName: "Nguyễn Văn An",
    email: "admin@liouni.com",
    phone: "0901 234 567",
    department: "Kỹ thuật & Vận hành",
    notes: "Tài khoản quản trị viên chính",
    status: "ACTIVE",
    userId: "u1",
  },
};

const meta: Meta<typeof V2UserProfileDrawer> = {
  title: "Modules/Auth/V2UserProfileDrawer",
  component: V2UserProfileDrawer,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof V2UserProfileDrawer>;

export const Default: Story = {
  args: {
    open: true,
    onClose: () => undefined,
    initialProfile: mockProfile,
  },
};

export const UnlinkedUser: Story = {
  args: {
    open: true,
    onClose: () => undefined,
    initialProfile: {
      ...mockProfile,
      employeeId: null,
      employee: null,
    },
  },
};
