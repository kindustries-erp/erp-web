import { describe, expect, it, vi } from "vitest";
import type { EmployeeImportPreviewDto } from "../api/dtos/employeeImport.dto";
import type { EmployeeImportDrawerState } from "./EmployeeImportDrawer.type";
import {
  buildEmployeeImportActions,
  submitLabel,
} from "./employeeImportDrawerActions";

const t = (_key: string, fallback?: string) => fallback ?? _key;

const preview: EmployeeImportPreviewDto = {
  dryRun: true,
  totalRows: 4,
  validCount: 4,
  errorCount: 0,
  warningCount: 0,
  summary: {},
  errors: [],
  warnings: [],
  rows: [],
};

const makeState = (
  patch: Partial<EmployeeImportDrawerState> = {},
): EmployeeImportDrawerState =>
  ({
    file: new File(["x"], "nv.xlsx"),
    preview,
    checking: false,
    submitting: false,
    downloading: false,
    canSubmit: true,
    edits: { dirty: false },
    downloadTemplate: vi.fn(),
    chooseAnother: vi.fn(),
    requestSubmit: vi.fn(),
    ...patch,
  }) as unknown as EmployeeImportDrawerState;

describe("submitLabel", () => {
  it("chưa có preview thì là Xác nhận import", () => {
    expect(submitLabel(t, makeState({ preview: null }))).toBe(
      "Xác nhận import",
    );
  });

  it("đang kiểm tra hoặc còn bản sửa chưa gửi", () => {
    expect(submitLabel(t, makeState({ checking: true }))).toBe(
      "Đang kiểm tra…",
    );
    expect(
      submitLabel(
        t,
        makeState({
          edits: { dirty: true } as EmployeeImportDrawerState["edits"],
        }),
      ),
    ).toBe("Đang kiểm tra…");
  });

  it("còn lỗi thì báo số lỗi", () => {
    expect(
      submitLabel(t, makeState({ preview: { ...preview, errorCount: 3 } })),
    ).toBe("Còn 3 lỗi cần xử lý");
  });

  it("hợp lệ thì báo số người import", () => {
    expect(submitLabel(t, makeState())).toBe("Import 4 nhân viên");
  });
});

describe("buildEmployeeImportActions", () => {
  it("có file: tải mẫu, chọn file khác, nút chính bật", () => {
    const state = makeState();
    const actions = buildEmployeeImportActions(t, state);
    expect(actions.map((a) => a.label)).toEqual([
      "Tải file mẫu",
      "Chọn file khác",
      "Import 4 nhân viên",
    ]);
    expect(actions[2]).toMatchObject({ primary: true, disabled: false });
    actions[2].onClick?.();
    expect(state.requestSubmit).toHaveBeenCalled();
  });

  it("chưa chọn file thì không có nút Chọn file khác", () => {
    const actions = buildEmployeeImportActions(t, makeState({ file: null }));
    expect(actions.map((a) => a.label)).not.toContain("Chọn file khác");
  });

  it("khóa nút khi đang ghi hoặc không thể import", () => {
    const busy = buildEmployeeImportActions(t, makeState({ submitting: true }));
    expect(busy[1].disabled).toBe(true);
    expect(busy[2]).toMatchObject({ disabled: true, loading: true });
    const blocked = buildEmployeeImportActions(
      t,
      makeState({ canSubmit: false }),
    );
    expect(blocked[2].disabled).toBe(true);
  });
});
