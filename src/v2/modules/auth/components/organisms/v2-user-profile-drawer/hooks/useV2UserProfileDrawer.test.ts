import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { toViewData, useV2UserProfileDrawer } from "./useV2UserProfileDrawer";
import * as api from "@/v2/modules/auth/api/v2AuthApi";

const mockLoadProfile = vi.fn().mockResolvedValue(undefined);
const mockStopImpersonation = vi.fn();

vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector: (s: Record<string, unknown>) => unknown) =>
    selector({
      impersonation: { active: false },
      stopImpersonationAction: mockStopImpersonation,
      bootstrapAction: mockLoadProfile,
    }),
}));

vi.mock("@/v2/modules/auth/api/v2AuthApi", () => ({
  fetchV2Profile: vi.fn(),
  updateV2Profile: vi.fn(),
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
    fullName: "Nguyễn Văn A",
    email: "admin@liouni.com",
    phone: "0901234567",
    department: "Kỹ thuật",
    notes: "Ghi chú test",
    status: "ACTIVE",
    userId: "u1",
  },
};

describe("useV2UserProfileDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.fetchV2Profile).mockResolvedValue(sampleProfile);
    vi.mocked(api.updateV2Profile).mockResolvedValue({
      id: "u1",
      email: "admin@liouni.com",
      fullName: "Nguyễn Văn B",
      phone: "0901234567",
      department: "Kỹ thuật",
      notes: "Ghi chú mới",
    });
  });

  it("tải profile V2 khi mở drawer và map đúng viewData", async () => {
    const onClose = vi.fn();
    const { result } = renderHook(() => useV2UserProfileDrawer(true, onClose));

    await waitFor(() => {
      expect(result.current.viewData.employeeCode).toBe("NV001");
    });
    expect(result.current.viewData.department).toBe("Kỹ thuật");
    expect(result.current.viewData.roleName).toBe("Admin");
    expect(result.current.editing).toBe(false);
  });

  it("chuyển edit mode và lưu cập nhật qua PATCH /api/v2/auth-sessions/profile", async () => {
    const onClose = vi.fn();
    const { result } = renderHook(() => useV2UserProfileDrawer(true, onClose));

    await waitFor(() => {
      expect(result.current.viewData.fullName).toBe("Nguyễn Văn A");
    });

    act(() => {
      result.current.handleToggleEdit();
      result.current.setField("fullName", "Nguyễn Văn B");
    });
    expect(result.current.editing).toBe(true);

    await act(async () => {
      await result.current.handleSave();
    });

    expect(api.updateV2Profile).toHaveBeenCalledWith({
      fullName: "Nguyễn Văn B",
      phone: "0901234567",
      notes: "Ghi chú test",
    });
    expect(result.current.editing).toBe(false);
    expect(mockLoadProfile).toHaveBeenCalled();
  });
});

describe("toViewData", () => {
  it("phòng ban hiện nhãn danh mục, chức vụ lấy chức danh của nhân viên", () => {
    const view = toViewData({
      ...sampleProfile,
      employee: {
        ...sampleProfile.employee!,
        department: "BOARD",
        departmentLabel: "Ban Giám đốc",
        jobTitle: "Kế toán",
      },
    });
    expect(view.department).toBe("Ban Giám đốc");
    expect(view.position).toBe("Kế toán");
  });

  it("API cũ chưa có nhãn thì dùng mã; chưa có chức danh thì hiện gạch", () => {
    const view = toViewData(sampleProfile);
    expect(view.department).toBe("Kỹ thuật");
    expect(view.position).toBe("—");
  });
});
