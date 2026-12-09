import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { emptyRequestForm } from "../../../form/procurementRequest.form";
import type { ProcurementApi } from "../../../procurement.types";
import type {
  ProcurementDrawerAttachments,
  ProcurementDrawerProps,
} from "../../../procurement.drawer.type";
import { ProcurementRequestDrawer } from "./ProcurementRequestDrawer";
import { useProcurementRequestSave } from "./ProcurementRequestDrawer.save.hook";

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    {children}
  </QueryClientProvider>
);

const file = new File(["x"], "a.png", { type: "image/png" });

const makeAttachments = (upload: ReturnType<typeof vi.fn>) => {
  const api = vi.fn((id: string) => ({
    basePath: `/x/${id}/attachments`,
    upload,
    list: vi.fn().mockResolvedValue({ items: [], categories: [] }),
  }));
  return {
    api,
    attachments: {
      api,
      maxFiles: 5,
    } as unknown as ProcurementDrawerAttachments,
  };
};

const makeApi = () =>
  ({
    create: vi.fn().mockResolvedValue({ id: "n1" }),
    updateHeader: vi.fn().mockResolvedValue({}),
    replaceLines: vi.fn().mockResolvedValue({}),
    saveAndSubmit: vi.fn().mockResolvedValue({ id: "s1" }),
    transition: vi.fn().mockResolvedValue({}),
  }) as unknown as ProcurementApi<unknown>;

const saveHook = (
  api: ProcurementApi<unknown>,
  attachments: ProcurementDrawerAttachments,
  creating = true,
) =>
  renderHook(
    () =>
      useProcurementRequestSave({
        api,
        queryKey: "pr",
        documentId: creating ? null : "r9",
        creating,
        form: emptyRequestForm("2026-11-11", true),
        branchOptional: true,
        linesOptional: true,
        attachments,
        pendingFiles: [file],
        onClose: vi.fn(),
        onUpdated: vi.fn(),
        onSaved: vi.fn(),
      }),
    { wrapper },
  );

describe("useProcurementRequestSave: dòng tùy chọn + tệp chờ", () => {
  it("tạo + gửi duyệt: tạo nháp, tải tệp, rồi mới gửi duyệt", async () => {
    const api = makeApi();
    const upload = vi.fn().mockResolvedValue([]);
    const { attachments, api: filesApi } = makeAttachments(upload);
    const { result } = saveHook(api, attachments);
    result.current.mutate({ submit: true, approverId: "u1" });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(filesApi).toHaveBeenCalledWith("n1");
    expect(upload).toHaveBeenCalledWith([file], undefined);
    expect(api.transition).toHaveBeenCalledWith(
      "n1",
      "submit",
      undefined,
      "u1",
    );
    expect(api.saveAndSubmit).not.toHaveBeenCalled();
    expect(result.current.data?.submitted).toBe(true);
  });

  it("tải tệp lỗi: giữ nháp, không gửi duyệt, mutation không lỗi", async () => {
    const api = makeApi();
    const upload = vi.fn().mockRejectedValue(new Error("400"));
    const { attachments } = makeAttachments(upload);
    const { result } = saveHook(api, attachments);
    result.current.mutate({ submit: true });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(api.transition).not.toHaveBeenCalled();
    expect(result.current.data).toEqual({
      id: "n1",
      uploaded: false,
      submitted: false,
    });
  });

  it("gửi duyệt lỗi sau khi tải tệp: vẫn trả id nháp để mở lại", async () => {
    const api = makeApi();
    vi.mocked(api.transition).mockRejectedValue(new Error("409"));
    const { attachments } = makeAttachments(vi.fn().mockResolvedValue([]));
    const { result } = saveHook(api, attachments);
    result.current.mutate({ submit: true });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({
      id: "n1",
      uploaded: true,
      submitted: false,
    });
  });

  it("cập nhật đề nghị đã có: không tải tệp chờ", async () => {
    const api = makeApi();
    const upload = vi.fn();
    const { attachments } = makeAttachments(upload);
    const { result } = saveHook(api, attachments, false);
    result.current.mutate(undefined);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(api.replaceLines).toHaveBeenCalledWith("r9", []);
    expect(upload).not.toHaveBeenCalled();
  });
});

describe("ProcurementRequestDrawer bố cục", () => {
  it("tạo mới có đính kèm: hiện nhóm Tệp đính kèm và dòng hàng trống", () => {
    const { attachments } = makeAttachments(vi.fn());
    const props = {
      open: true,
      documentId: null,
      mode: "edit",
      canUpdate: true,
      linesOptional: true,
      attachments,
      onClose: vi.fn(),
      queryKey: "pr",
      api: makeApi(),
    } as unknown as ProcurementDrawerProps;
    const { container } = render(<ProcurementRequestDrawer {...props} />, {
      wrapper,
    });
    expect(screen.getAllByText(/^Tệp đính kèm/).length).toBeGreaterThan(0);
    expect(
      screen.getByText("Chưa có dòng hàng nào trong chứng từ"),
    ).toBeInTheDocument();
    for (const key of ["info", "lines", "attachments"])
      expect(
        container.ownerDocument.querySelector(`[data-section-key="${key}"]`),
      ).not.toBeNull();
  });

  it("không truyền đính kèm: không có nhóm Tệp đính kèm", () => {
    const props = {
      open: true,
      documentId: null,
      mode: "edit",
      canUpdate: true,
      onClose: vi.fn(),
      queryKey: "pr",
      api: makeApi(),
    } as unknown as ProcurementDrawerProps;
    render(<ProcurementRequestDrawer {...props} />, { wrapper });
    expect(screen.queryByText("Tệp đính kèm")).not.toBeInTheDocument();
  });
});

describe("ProcurementRequestDrawer validate đầu đề", () => {
  it("gửi khi thiếu Nội dung thì báo lỗi, nhập xong lỗi tự hết; ẩn Chi nhánh", async () => {
    const api = makeApi();
    const props = {
      open: true,
      documentId: null,
      mode: "edit",
      canUpdate: true,
      submitFromDrawer: true,
      headerRequired: true,
      hideBranch: true,
      branchOptional: true,
      linesOptional: true,
      onClose: vi.fn(),
      queryKey: "pr",
      api,
    } as unknown as ProcurementDrawerProps;
    render(<ProcurementRequestDrawer {...props} />, { wrapper });
    expect(screen.queryByText("Chi nhánh")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Gửi duyệt" }));
    expect(screen.getByText("Trường này bắt buộc")).toBeInTheDocument();
    expect(api.saveAndSubmit).not.toHaveBeenCalled();
    const label = screen.getByText("Nội dung");
    const box = label
      .closest("label")!
      .parentElement!.querySelector("input,textarea")!;
    fireEvent.change(box, { target: { value: "Mua lốp" } });
    await waitFor(() =>
      expect(screen.queryByText("Trường này bắt buộc")).not.toBeInTheDocument(),
    );
  });
});
