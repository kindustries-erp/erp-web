import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { V2UserProfileDrawer } from "./V2UserProfileDrawer";
import * as api from "@/v2/modules/auth/api/v2AuthApi";

vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false, isDesktop: true, width: 1280 }),
}));

vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector: (s: Record<string, unknown>) => unknown) =>
    selector({
      impersonation: { active: false },
      stopImpersonationAction: vi.fn(),
      bootstrapAction: vi.fn().mockResolvedValue(undefined),
      logoutAction: vi.fn().mockResolvedValue(undefined),
    }),
}));

vi.mock("@/v2/modules/auth/api/v2AuthApi", () => ({
  fetchV2Profile: vi.fn(),
  updateV2Profile: vi.fn(),
  changeV2Password: vi.fn(),
}));

const sampleProfile: api.V2ProfileData = {
  id: "u1",
  email: "admin@liouni.com",
  status: "ACTIVE",
  employeeId: "e1",
  roleName: "Admin",
  employee: {
    id: "e1",
    employeeCode: "NV001",
    fullName: "Nguyễn Văn An",
    email: "admin@liouni.com",
    phone: "0901234567",
    department: "Kỹ thuật",
    notes: "Ghi chú mẫu",
    status: "ACTIVE",
    userId: "u1",
  },
};

describe("V2UserProfileDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.fetchV2Profile).mockResolvedValue(sampleProfile);
    vi.mocked(api.updateV2Profile).mockResolvedValue({
      id: "u1",
      email: "admin@liouni.com",
      fullName: "Nguyễn Văn Bình",
      phone: "0901234567",
      department: "Kỹ thuật",
      notes: "Ghi chú mẫu",
    });
  });

  it("view mode chỉ render thông tin (không có textbox, combobox, spinbutton)", async () => {
    render(
      <V2UserProfileDrawer
        open
        onClose={vi.fn()}
        initialProfile={sampleProfile}
      />,
    );

    expect(await screen.findByText("NV001")).toBeInTheDocument();
    expect(screen.getByText("Kỹ thuật")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
  });

  it("chuyển sang edit mode có ô nhập và lưu qua API V2", async () => {
    render(
      <V2UserProfileDrawer
        open
        onClose={vi.fn()}
        initialProfile={sampleProfile}
      />,
    );

    const editBtn = await screen.findByRole("button", { name: /Chỉnh sửa/i });
    fireEvent.click(editBtn);

    const inputs = screen.getAllByRole("textbox");
    expect(inputs.length).toBeGreaterThan(0);

    const emailInput = screen.getByDisplayValue("admin@liouni.com");
    expect(emailInput).toHaveAttribute("readonly");
    expect(emailInput.className).toContain("caret-transparent");

    fireEvent.change(inputs[0], { target: { value: "Nguyễn Văn Bình" } });
    fireEvent.click(screen.getByRole("button", { name: /Lưu thay đổi/i }));

    await waitFor(() => {
      expect(api.updateV2Profile).toHaveBeenCalledWith(
        expect.objectContaining({ fullName: "Nguyễn Văn Bình" }),
      );
    });
  });

  it("chuyển sang tab Bảo mật và đổi mật khẩu thành công qua API V2", async () => {
    vi.mocked(api.changeV2Password).mockResolvedValueOnce(undefined);
    render(
      <V2UserProfileDrawer
        open
        onClose={vi.fn()}
        initialProfile={sampleProfile}
      />,
    );

    const securityTab = await screen.findByRole("tab", { name: /Bảo mật/i });
    fireEvent.click(securityTab);

    expect(
      screen.queryByRole("button", { name: /Chỉnh sửa/i }),
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Nhập mật khẩu hiện tại/i), {
      target: { value: "oldpass123" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập mật khẩu mới/i), {
      target: { value: "newpass123" },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập lại mật khẩu mới/i), {
      target: { value: "newpass123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Đổi mật khẩu/i }));

    await waitFor(() => {
      expect(api.changeV2Password).toHaveBeenCalledWith({
        oldPassword: "oldpass123",
        newPassword: "newpass123",
      });
    });

    expect(
      await screen.findByText(/Đổi mật khẩu thành công/i),
    ).toBeInTheDocument();
  });
});
