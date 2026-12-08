import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ProcurementApi } from "../../../procurement.types";
import type {
  ProcurementDrawerAttachments,
  ProcurementDrawerProps,
} from "../../../procurement.drawer.type";
import { ProcurementRequestDrawer } from "./ProcurementRequestDrawer";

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

describe("ProcurementRequestDrawer tệp bắt buộc", () => {
  it("gửi duyệt không tệp thì báo lỗi, thêm tệp là hết; lưu nháp không đòi", async () => {
    const api = makeApi();
    const { attachments } = makeAttachments(vi.fn());
    const props = {
      open: true,
      documentId: null,
      mode: "edit",
      canUpdate: true,
      submitFromDrawer: true,
      branchOptional: true,
      linesOptional: true,
      attachments,
      attachmentsRequired: true,
      onClose: vi.fn(),
      queryKey: "pr",
      api,
    } as unknown as ProcurementDrawerProps;
    render(<ProcurementRequestDrawer {...props} />, { wrapper });
    const message = "Đính kèm ít nhất 1 tệp trước khi gửi duyệt";
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Gửi duyệt" }));
    expect(screen.getAllByText(message).length).toBeGreaterThan(0);
    expect(api.create).not.toHaveBeenCalled();
    const input = document.querySelector('input[type="file"]')!;
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() =>
      expect(screen.queryByRole("alert", { name: message })).toBeNull(),
    );
    expect(
      document.querySelector('[data-section-key="attachments"] [role="alert"]'),
    ).toBeNull();
  });

  it("lưu nháp không tệp vẫn tạo được", async () => {
    const api = makeApi();
    const { attachments } = makeAttachments(vi.fn());
    const props = {
      open: true,
      documentId: null,
      mode: "edit",
      canUpdate: true,
      submitFromDrawer: true,
      branchOptional: true,
      linesOptional: true,
      attachments,
      attachmentsRequired: true,
      onClose: vi.fn(),
      queryKey: "pr",
      api,
    } as unknown as ProcurementDrawerProps;
    render(<ProcurementRequestDrawer {...props} />, { wrapper });
    fireEvent.click(screen.getByRole("button", { name: "Lưu nháp" }));
    await waitFor(() => expect(api.create).toHaveBeenCalled());
  });
});
