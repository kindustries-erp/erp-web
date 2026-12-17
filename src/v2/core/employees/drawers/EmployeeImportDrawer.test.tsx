import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "../employees.locale";
import type { EmployeeApi } from "../api/employeeApi.type";
import type { EmployeeImportPreviewDto } from "../api/dtos/employeeImport.dto";
import { createEmployeeKeys } from "../api/employeeKeys";
import { EmployeeImportDrawer } from "./EmployeeImportDrawer";
import { fillTemplate } from "./EmployeeImportDrawer.hook";

const t = (_key: string, fallback?: string) => fallback ?? _key;
const keys = createEmployeeKeys(["test-employees"]);

const preview = (
  over: Partial<EmployeeImportPreviewDto> = {},
): EmployeeImportPreviewDto => ({
  dryRun: true,
  totalRows: 2,
  validCount: 2,
  errorCount: 0,
  warningCount: 1,
  summary: { toCreate: 1, toUpdate: 1 },
  errors: [],
  warnings: [
    {
      row: 3,
      column: "Số CCCD",
      code: "CUSTOM",
      message: "CCCD sai, đã để trống",
      severity: "warning",
    },
  ],
  rows: [
    {
      rowNumber: 2,
      employeeCode: null,
      fullName: "Nguyễn Văn A",
      nationalIdMasked: "********0001",
      branchCode: "ĐT",
      jobTitle: "KTV",
      startDate: null,
      statusText: "Đang làm",
    },
  ],
  ...over,
});

function setup(previewRes: EmployeeImportPreviewDto) {
  const api = {
    importPreview: vi.fn().mockResolvedValue(previewRes),
    importCommit: vi.fn().mockResolvedValue({
      ...previewRes,
      dryRun: false,
      result: { created: 1, updated: 1 },
    }),
    downloadImportTemplate: vi.fn().mockResolvedValue(new Blob(["x"])),
    listBanks: vi.fn().mockResolvedValue([
      {
        id: "bk",
        code: "VCB",
        shortName: "Vietcombank",
        name: "NH Ngoại thương",
      },
    ]),
    listBranches: vi
      .fn()
      .mockResolvedValue([{ id: "b1", code: "ĐT", name: "Đào Trí" }]),
    catalog: vi.fn().mockResolvedValue({
      departments: [{ code: "SERVICE", label: "Dịch vụ" }],
      employmentTypes: [{ code: "APPRENTICE", label: "Học việc" }],
    }),
  } as unknown as EmployeeApi;
  const onClose = vi.fn();
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  const invalidate = vi.spyOn(queryClient, "invalidateQueries");
  render(
    <QueryClientProvider client={queryClient}>
      <EmployeeImportDrawer
        open
        api={api}
        keys={keys}
        t={t}
        onClose={onClose}
      />
    </QueryClientProvider>,
  );
  const pick = () =>
    fireEvent.change(screen.getByTestId("v2-file-input"), {
      target: { files: [new File(["x"], "nhan-su.xlsx")] },
    });
  return { api, onClose, invalidate, pick };
}

const submitButton = (name: string | RegExp = "Xác nhận import") =>
  screen.getByRole("button", { name });

const WITH_ERROR = () =>
  preview({
    errorCount: 1,
    validCount: 1,
    warningCount: 0,
    warnings: [],
    errors: [
      {
        row: 4,
        column: "Số CCCD",
        key: "nationalId",
        code: "DUPLICATE",
        message: "Dòng 4 trùng với dòng 2",
        severity: "error",
      },
    ],
    issueRows: [
      {
        rowNumber: 4,
        values: { fullName: "Người Hai", nationalId: "001090000007" },
      },
    ],
  });

describe("EmployeeImportDrawer", () => {
  beforeEach(() => vi.clearAllMocks());

  it("fillTemplate thay biến {{x}}", () => {
    expect(fillTemplate("Import {{count}} ({{count}})", { count: 3 })).toBe(
      "Import 3 (3)",
    );
  });

  it("chưa chọn file thì chưa cho xác nhận", () => {
    setup(preview());
    expect(submitButton()).toBeDisabled();
  });

  it("chọn file → khu Cần xử lý có thẻ lỗi theo người; nút chính báo còn lỗi", async () => {
    const { api, pick } = setup(WITH_ERROR());
    pick();
    await screen.findByTestId("employee-import-summary");
    expect(api.importPreview).toHaveBeenCalledTimes(1);
    const card = screen.getByTestId("import-error-row-4");
    expect(card).toHaveTextContent("Dòng 4 · Người Hai");
    expect(card).toHaveTextContent("Số CCCD: Dòng 4 trùng với dòng 2");
    expect(submitButton("Còn 1 lỗi cần xử lý")).toBeDisabled();
    expect(api.importCommit).not.toHaveBeenCalled();
  });

  it("không lỗi: xác nhận qua hộp confirm rồi ghi, làm mới danh sách và đóng", async () => {
    const { api, onClose, invalidate, pick } = setup(preview());
    pick();
    await screen.findByTestId("employee-import-summary");
    expect(submitButton("Import 2 nhân viên")).toBeEnabled();
    fireEvent.click(submitButton("Import 2 nhân viên"));
    expect(
      await screen.findByText("Import 2 nhân viên (tạo mới 1, cập nhật 1)?"),
    ).toBeInTheDocument();
    expect(api.importCommit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Xác nhận" }));
    await waitFor(() => expect(api.importCommit).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(invalidate).toHaveBeenCalledWith({ queryKey: keys.all });
  });

  it("đóng drawer khi đã có kết quả kiểm tra phải xác nhận", async () => {
    const { onClose, pick } = setup(preview());
    pick();
    await screen.findByTestId("employee-import-summary");
    fireEvent.keyDown(document.activeElement ?? document.body, {
      key: "Escape",
    });
    expect(
      await screen.findByText("Xác nhận đóng biểu mẫu"),
    ).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Đóng không lưu" }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it("chưa có kết quả kiểm tra thì đóng ngay", () => {
    const { onClose } = setup(preview());
    fireEvent.click(screen.getAllByRole("button", { name: "Đóng" })[0]);
    expect(screen.queryByText("Xác nhận đóng biểu mẫu")).toBeNull();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("sửa CCCD trong thẻ lỗi → tự kiểm tra lại kèm overrides → nút thành Import → ghi kèm bản sửa", async () => {
    const { api, pick } = setup(WITH_ERROR());
    pick();
    await screen.findByTestId("employee-import-summary");
    vi.mocked(api.importPreview).mockResolvedValueOnce(preview());
    const input = screen.getByDisplayValue("001090000007");
    fireEvent.change(input, { target: { value: "001090000008" } });
    fireEvent.blur(input);
    expect(submitButton("Đang kiểm tra…")).toBeDisabled();
    await waitFor(
      () =>
        expect(api.importPreview).toHaveBeenLastCalledWith(expect.any(File), {
          cells: { 4: { nationalId: "001090000008" } },
          skipRows: [],
        }),
      { timeout: 3000 },
    );
    await waitFor(() =>
      expect(submitButton("Import 2 nhân viên")).toBeEnabled(),
    );
    expect(screen.queryByRole("button", { name: /Kiểm tra lại/ })).toBeNull();
    fireEvent.click(submitButton("Import 2 nhân viên"));
    fireEvent.click(await screen.findByRole("button", { name: "Xác nhận" }));
    await waitFor(() =>
      expect(api.importCommit).toHaveBeenCalledWith(expect.any(File), {
        cells: { 4: { nationalId: "001090000008" } },
        skipRows: [],
      }),
    );
  });

  it("bỏ qua dòng lỗi → tự kiểm tra, khu Đã bỏ qua có tên và Hoàn tác", async () => {
    const { api, pick } = setup(WITH_ERROR());
    pick();
    await screen.findByTestId("employee-import-summary");
    vi.mocked(api.importPreview).mockResolvedValue(
      preview({
        validCount: 1,
        warningCount: 0,
        warnings: [],
        skippedRows: [4],
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Bỏ qua dòng này" }));
    const skipped = await screen.findByTestId("import-skipped-list");
    expect(skipped).toHaveTextContent("Dòng 4 · Người Hai");
    await waitFor(
      () =>
        expect(api.importPreview).toHaveBeenLastCalledWith(expect.any(File), {
          cells: {},
          skipRows: [4],
        }),
      { timeout: 3000 },
    );
    await waitFor(() =>
      expect(submitButton("Import 1 nhân viên")).toBeEnabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Hoàn tác" }));
    expect(screen.queryByTestId("import-skipped-list")).toBeNull();
  });
});
