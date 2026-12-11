import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ update: vi.fn() }));
vi.mock("../../api/cashflowManagementApi", () => ({
  cashflowManagementApi: api,
}));

import "../../cashflowManagement.locale";
import { CashflowLabelEditor } from "./CashflowManagementDrawer.labels";
import {
  cashflowBranchFixture,
  cashflowDetailFixture,
  seededCashflowClient,
} from "./cashflowManagementDrawer.fixtures";

const onDone = vi.fn();
const onDirtyChange = vi.fn();

const renderEditor = () =>
  render(
    <QueryClientProvider client={seededCashflowClient()}>
      <CashflowLabelEditor
        record={cashflowDetailFixture}
        branchOptions={cashflowBranchFixture}
        onDirtyChange={onDirtyChange}
        onDone={onDone}
      />
    </QueryClientProvider>,
  );

const note = () => screen.getByRole("textbox", { name: /Ghi chú|Note/ });
const button = (name: RegExp) => screen.getByRole("button", { name });

describe("CashflowLabelEditor", () => {
  beforeEach(() => {
    onDone.mockClear();
    onDirtyChange.mockClear();
    api.update.mockReset().mockResolvedValue({});
  });

  it("chưa đổi gì thì khóa Lưu, Hủy đóng luôn", async () => {
    renderEditor();
    expect(button(/^(Lưu|Save)$/)).toBeDisabled();
    await userEvent.click(button(/^(Hủy|Cancel)$/));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("lưu chỉ gửi trường đã đổi rồi thoát chế độ sửa", async () => {
    renderEditor();
    await userEvent.clear(note());
    await userEvent.type(note(), "mới");
    expect(onDirtyChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(button(/^(Lưu|Save)$/));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(api.update).toHaveBeenCalledWith("v1", { note: "mới" });
  });

  it("lưu lỗi thì giữ nguyên form", async () => {
    api.update.mockRejectedValue(new Error("x"));
    renderEditor();
    await userEvent.type(note(), " thêm");
    await userEvent.click(button(/^(Lưu|Save)$/));
    await waitFor(() => expect(api.update).toHaveBeenCalled());
    expect(onDone).not.toHaveBeenCalled();
    expect(note()).toHaveValue("ghi chú cũ thêm");
  });

  it("Hủy khi đã đổi thì hỏi trước khi bỏ", async () => {
    renderEditor();
    await userEvent.type(note(), " thêm");
    await userEvent.click(button(/^(Hủy|Cancel)$/));
    expect(onDone).not.toHaveBeenCalled();
    await userEvent.click(button(/Bỏ thay đổi|Discard/));
    expect(onDone).toHaveBeenCalled();
  });
});
