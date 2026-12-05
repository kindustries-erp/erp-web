import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { V2ErpResource } from "@/v2/shared/types";
import { createUserKeys } from "../api/userKeys";
import type { UserApi } from "../api/userApi.type";
import type { UserModuleConfig } from "../users.config.type";
import "../users.locale";
import { UserDrawer } from "./UserDrawer";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  activate: vi.fn(),
  deactivate: vi.fn(),
  resetPassword: vi.fn(),
  timeline: vi.fn(),
}));

const config: UserModuleConfig = {
  api: api as unknown as UserApi,
  keys: createUserKeys(["test-users"]),
  tableId: "test-users-table",
  permissionCollection: V2ErpResource.ADMIN_USERS,
  requiredFields: [],
  viewVisibility: {},
};

const renderDrawer = (
  recordId: string | null,
  initialTab?: "info" | "security" | "history",
  canUpdate = true,
) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <UserDrawer
        open
        mode="view"
        initialTab={initialTab}
        recordId={recordId}
        canUpdate={canUpdate}
        onClose={vi.fn()}
        config={config}
      />
    </QueryClientProvider>,
  );
};

describe("UserDrawer: tab Lịch sử", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue({
      id: "u1",
      email: "a@b.vn",
      status: "ACTIVE",
      employeeId: null,
      employee: null,
    });
    api.timeline.mockResolvedValue([
      {
        id: "l1",
        actionType: "RESET_PASSWORD",
        actorEmail: "admin@liouni.com",
        message: null,
        status: "SUCCESS",
        createdAt: "2026-11-15T10:00:00Z",
      },
    ]);
  });

  it("chỉ gọi timeline khi mở tab Lịch sử và hiện dòng audit", async () => {
    renderDrawer("u1");
    await waitFor(() => expect(api.get).toHaveBeenCalledWith("u1"));
    expect(api.timeline).not.toHaveBeenCalled();

    fireEvent.click(await screen.findByText("Lịch sử"));
    await waitFor(() => expect(api.timeline).toHaveBeenCalledWith("u1"));
    expect(await screen.findByText("Đặt lại mật khẩu")).toBeTruthy();
  });

  it("view mode hiển thị thông tin, không có ô nhập; sửa thì có ô nhập", async () => {
    renderDrawer("u1");
    // Email xuất hiện ở phụ đề và ở dòng thông tin
    expect((await screen.findAllByText("a@b.vn")).length).toBeGreaterThan(1);
    expect(screen.queryAllByRole("textbox")).toHaveLength(0);
    expect(screen.queryAllByRole("combobox")).toHaveLength(0);

    fireEvent.click(screen.getByText("Chỉnh sửa"));
    await waitFor(() =>
      expect(screen.getAllByRole("textbox").length).toBeGreaterThan(0),
    );
  });

  it("tạo mới không có tab Lịch sử", async () => {
    renderDrawer(null);
    await waitFor(() => expect(screen.queryByText("Lịch sử")).toBeNull());
    expect(api.timeline).not.toHaveBeenCalled();
  });

  it("tab Bảo mật yêu cầu bật edit mode mới được tạo/đặt lại mật khẩu", async () => {
    api.resetPassword.mockResolvedValueOnce(undefined);
    renderDrawer("u1", "security");

    // View mode: không có nút Tạo ngẫu nhiên / Đặt lại mật khẩu
    expect(await screen.findByText("••••••••")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tạo ngẫu nhiên" })).toBeNull();

    // Bật edit mode bằng nút Chỉnh sửa
    fireEvent.click(screen.getByText("Chỉnh sửa"));

    const submitBtn = await screen.findByRole("button", {
      name: "Đặt lại mật khẩu",
    });
    expect(submitBtn).toBeDisabled();

    const generateBtn = await screen.findByRole("button", {
      name: "Tạo ngẫu nhiên",
    });
    fireEvent.click(generateBtn);
    expect(submitBtn).not.toBeDisabled();

    fireEvent.click(submitBtn);
    await waitFor(() =>
      expect(api.resetPassword).toHaveBeenCalledWith(
        "u1",
        expect.stringMatching(/^\S{12}$/),
      ),
    );
  });

  it("ẩn nút Thao tác khi không có quyền sửa và không được impersonate", async () => {
    useAuthStore.setState({ profile: null });
    renderDrawer("u1", "info", false);
    await waitFor(() => expect(api.get).toHaveBeenCalledWith("u1"));
    expect(screen.queryByRole("button", { name: "Thao tác" })).toBeNull();
  });

  it("hiện nút Thao tác với Đặt lại mật khẩu và Đăng nhập dưới quyền khi đủ quyền", async () => {
    const impersonateAction = vi.fn().mockResolvedValue(undefined);
    useAuthStore.setState({
      profile: { id: "me", email: "admin-1@liouni.com", status: "ACTIVE" },
      impersonateAction,
    });
    renderDrawer("u1", "info", true);
    await waitFor(() => expect(api.get).toHaveBeenCalledWith("u1"));

    const trigger = await screen.findByRole("button", { name: "Thao tác" });
    fireEvent.click(trigger);

    expect(await screen.findByText("Đăng nhập dưới quyền")).toBeInTheDocument();
    expect(screen.getByText("Đặt lại mật khẩu")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Đăng nhập dưới quyền"));
    expect(
      await screen.findByText("Đăng nhập dưới quyền tài khoản này?"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập" }));
    await waitFor(() => expect(impersonateAction).toHaveBeenCalledWith("u1"));
  });
});
