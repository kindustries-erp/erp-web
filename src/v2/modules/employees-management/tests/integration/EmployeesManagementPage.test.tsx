import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EmployeesManagementPage } from "../../pages/EmployeesManagementPage";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  get: vi.fn(),
  getNationalId: vi.fn(),
  catalog: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  setStatus: vi.fn(),
  remove: vi.fn(),
  listBranches: vi.fn(),
  listBanks: vi.fn(),
  importPreview: vi.fn(),
  importCommit: vi.fn(),
  downloadImportTemplate: vi.fn(),
}));

vi.mock("../../api/employeesManagementApi", () => ({
  employeesManagementApi: api,
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const renderPage = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <div className="h-[800px]">
        <EmployeesManagementPage />
      </div>
    </QueryClientProvider>,
  );
};

describe("EmployeesManagementPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.catalog.mockResolvedValue({ departments: [], employmentTypes: [] });
    api.list.mockResolvedValue({
      items: [],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0,
        totalPages: 0,
        next: null,
        previous: null,
      },
    });
    api.options.mockResolvedValue({ items: [], total: 0, next: null });
    api.listBranches.mockResolvedValue([]);
  });

  it("loads the list through the module API", async () => {
    renderPage();
    await waitFor(() => expect(api.list).toHaveBeenCalled());
  });

  it("nút chia đôi: bấm chính mở form thêm, mũi tên mở menu Thao tác có Import Excel", async () => {
    const user = userEvent.setup();
    renderPage();
    expect(
      await screen.findByRole("button", { name: "Thêm nhân viên" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Import Excel" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Thao tác khác" }));
    expect(await screen.findByText("Thao tác")).toBeInTheDocument();
    await user.click(await screen.findByText("Import Excel"));
    expect(
      await screen.findByText("Import nhân viên từ Excel"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("v2-file-input")).toBeInTheDocument();
    expect(api.importPreview).not.toHaveBeenCalled();
  });
});
