import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  PERIOD,
  renderWithQuery,
  sampleRow,
  sampleSheet,
} from "../../../test/insurance.fixtures";

const http = vi.hoisted(() => ({
  get: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: http,
  V2_API_BASE_URL: "",
}));
import { InsuranceSheetPanel } from "./InsuranceSheetPanel";

const BASE = "/api/v2/social-insurance-finance";
const key = { period: PERIOD, branchId: "dt" };
const show = (canUpdate = true) =>
  renderWithQuery(<InsuranceSheetPanel {...key} canUpdate={canUpdate} />);
const open = async (name: RegExp) =>
  fireEvent.click((await screen.findAllByText(name))[0]);

describe("InsuranceSheetPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    http.get.mockResolvedValue({ data: sampleSheet() });
    http.put.mockResolvedValue({ data: {} });
    http.delete.mockResolvedValue({ data: {} });
  });

  it("hiện kết quả so và tổng của bảng", async () => {
    show();
    expect((await screen.findAllByText("Lệch số tiền"))[0]).toBeVisible();
    expect(screen.getAllByText("C12 thừa người")[0]).toBeVisible();
    expect(screen.getByText(/^5\.800\.000/)).toBeInTheDocument();
    // Mỗi tổng một ô: cột tên không được cộng lây cột tiền
    expect(screen.getAllByText(/^1\.575\.000 đ/)).toHaveLength(1);
  });

  it("khai mã số: sai độ dài thì chặn, đúng thì lưu", async () => {
    show();
    await open(/Nguyễn Văn An/);
    const input = await screen.findByRole("textbox", { name: "Mã số BHXH" });
    const save = screen.getByRole("button", { name: "Lưu mã số" });
    fireEvent.change(input, { target: { value: "123" } });
    expect(save).toBeDisabled();
    fireEvent.change(input, { target: { value: "0123456780" } });
    fireEvent.click(save);
    await waitFor(() =>
      expect(http.put).toHaveBeenCalledWith(`${BASE}/codes`, {
        ...key,
        employeeId: "nv1",
        code: "0123456780",
      }),
    );
  });

  it("người chỉ có trên C12: không khai mã số, vẫn ghi chú được", async () => {
    show();
    await open(/Trần Thị Bình/);
    const note = await screen.findByRole("textbox", { name: "Ghi chú" });
    expect(screen.queryByRole("textbox", { name: "Mã số BHXH" })).toBeNull();
    fireEvent.change(note, { target: { value: "Đã nghỉ tháng trước" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await waitFor(() =>
      expect(http.put).toHaveBeenCalledWith(`${BASE}/notes`, {
        ...key,
        key: "c12:0123456789",
        note: "Đã nghỉ tháng trước",
      }),
    );
  });

  it("gỡ C12 phải xác nhận", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: "Gỡ C12" }));
    expect(http.delete).not.toHaveBeenCalled();
    const modal = await screen.findByRole("dialog");
    fireEvent.click(within(modal).getByRole("button", { name: "Gỡ C12" }));
    await waitFor(() =>
      expect(http.delete).toHaveBeenCalledWith(`${BASE}/c12`, { params: key }),
    );
  });

  it("chỉ xem: không nạp, không ô nhập; chưa nạp C12 thì không có cột so", async () => {
    http.get.mockResolvedValue({
      data: sampleSheet({
        statement: null,
        rows: [sampleRow({ status: null, c12Amount: null, difference: null })],
      }),
    });
    show(false);
    expect(await screen.findByText(/Chưa nạp C12/)).toBeVisible();
    expect(screen.queryByText("Số tiền C12")).toBeNull();
    expect(screen.queryByRole("button", { name: /(Nạp|Gỡ) C12/ })).toBeNull();
    await open(/Nguyễn Văn An/);
    await screen.findByText("So ERP với C12");
    expect(screen.queryByRole("textbox", { name: /Mã số|Ghi chú/ })).toBeNull();
  });
});
