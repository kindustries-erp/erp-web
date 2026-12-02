import { describe, expect, it, vi } from "vitest";
import { emptyEmployeeForm } from "../domain/employee";
import { employeesV2Api, toEmployeePayload } from "./employeesApi";

const http = vi.hoisted(() => ({
  get: vi.fn(),
  postMultipart: vi.fn(),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: http.get },
}));
vi.mock("@/v2/shared/api/v2Multipart", () => ({
  postV2Multipart: http.postMultipart,
}));

const form = {
  ...emptyEmployeeForm(),
  fullName: "  An  ",
  birthDate: "1990-05-01",
};

describe("toEmployeePayload", () => {
  it("tạo: cắt khoảng trắng, bỏ trường rỗng, ngày thành ISO 00:00 giờ VN", () => {
    const payload = toEmployeePayload(form, true);
    expect(payload.fullName).toBe("An");
    expect(payload.birthDate).toBe("1990-04-30T17:00:00.000Z");
    expect(payload.email).toBeUndefined();
    expect(payload.branchIds).toBeUndefined();
    expect(payload.startDate).toBeUndefined();
  });
  it("không gửi mã nhân viên (hệ thống tự cấp, không cho sửa)", () => {
    const withCode = { ...form, employeeCode: "NV-007" };
    expect(toEmployeePayload(withCode, true)).not.toHaveProperty(
      "employeeCode",
    );
    expect(toEmployeePayload(withCode, false)).not.toHaveProperty(
      "employeeCode",
    );
  });
  it("sửa: trường nullable bị xóa gửi null để backend xóa giá trị", () => {
    const payload = toEmployeePayload(form, false);
    expect(payload.email).toBeNull();
    expect(payload.branchIds).toEqual([]);
    expect(payload.nationalId).toBeNull();
    expect(payload.leaveDate).toBeNull();
  });
});

describe("toEmployeePayload phòng ban, hình thức", () => {
  it("gửi mã; khi sửa để trống thì gửi null, khi tạo thì bỏ", () => {
    const picked = {
      ...form,
      department: "SERVICE",
      employmentType: "OFFICIAL",
    };
    expect(toEmployeePayload(picked, true)).toMatchObject({
      department: "SERVICE",
      employmentType: "OFFICIAL",
    });
    expect(toEmployeePayload(form, false)).toMatchObject({
      department: null,
      employmentType: null,
    });
    expect(toEmployeePayload(form, true).employmentType).toBeUndefined();
  });
});

describe("toEmployeePayload branchIds", () => {
  it("gửi danh sách chi nhánh khi có chọn (tạo và sửa)", () => {
    const f = { ...form, branchIds: ["b1", "b2"] };
    expect(toEmployeePayload(f, true).branchIds).toEqual(["b1", "b2"]);
    expect(toEmployeePayload(f, false).branchIds).toEqual(["b1", "b2"]);
  });
});

describe("toEmployeePayload tài khoản ngân hàng", () => {
  it("chuẩn hóa số tài khoản; sửa mà để trống thì gửi null để xóa", () => {
    const f = {
      ...form,
      bankId: "bk",
      bankAccountNumber: "0071 000.123",
      bankAccountName: "NGUYEN AN",
    };
    expect(toEmployeePayload(f, true)).toMatchObject({
      bankId: "bk",
      bankAccountNumber: "0071000123",
      bankAccountName: "NGUYEN AN",
    });
    const cleared = toEmployeePayload(form, false);
    expect(cleared.bankId).toBeNull();
    expect(cleared.bankAccountNumber).toBeNull();
    expect(toEmployeePayload(form, true).bankId).toBeUndefined();
  });
});

describe("employeesV2Api import", () => {
  const file = new File(["x"], "nhan-su.xlsx");

  it("xem trước gọi dryRun=true, ghi gọi dryRun=false, cùng field file", async () => {
    http.postMultipart.mockResolvedValue({ errorCount: 0 });
    await employeesV2Api.importPreview(file);
    await employeesV2Api.importCommit(file);
    expect(http.postMultipart.mock.calls.map((c) => c[0])).toEqual([
      "/api/v2/employees/import?dryRun=true",
      "/api/v2/employees/import?dryRun=false",
    ]);
    expect(http.postMultipart.mock.calls[0][1]).toBe(file);
  });

  it("tải file mẫu dạng blob", async () => {
    const blob = new Blob(["xlsx"]);
    http.get.mockResolvedValue({ data: blob });
    await expect(employeesV2Api.downloadImportTemplate()).resolves.toBe(blob);
    expect(http.get).toHaveBeenCalledWith("/api/v2/employees/import/template", {
      responseType: "blob",
    });
  });

  it("gửi bản sửa qua field overrides; bản sửa rỗng thì không gửi", async () => {
    http.postMultipart.mockReset();
    http.postMultipart.mockResolvedValue({ errorCount: 0 });
    await employeesV2Api.importPreview(file, {
      cells: { 131: { nationalId: "001090000009" } },
      skipRows: [49],
    });
    await employeesV2Api.importCommit(file, { cells: {}, skipRows: [] });
    const [first, second] = http.postMultipart.mock.calls;
    expect(JSON.parse(first[2].fields.overrides)).toEqual({
      cells: { 131: { nationalId: "001090000009" } },
      skipRows: [49],
    });
    expect(second[2].fields.overrides).toBeUndefined();
  });
});
