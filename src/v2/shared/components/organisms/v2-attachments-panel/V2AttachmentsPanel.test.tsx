import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { V2OwnerFilesApi } from "@/v2/shared/files";
import { V2AttachmentsPanel } from "./V2AttachmentsPanel";
import { V2AttachmentsVariant } from "./V2AttachmentsPanel.type";
import {
  formatFileSize,
  policyToUploadProps,
} from "./V2AttachmentsPanel.helper";

const item = {
  id: "1",
  ownerType: "INVOICE",
  ownerId: "x",
  category: "HOA_DON",
  isOriginal: false,
  fileName: "a.pdf",
  fileSize: 2048,
  mimeType: "application/pdf",
  origin: "V2" as const,
  createdBy: null,
  createdAt: "",
  isDeleted: false,
  deletedAt: null,
  deletedBy: null,
};

const makeApi = (): V2OwnerFilesApi => ({
  basePath: "/t",
  list: vi.fn().mockResolvedValue({
    items: [item],
    policy: {
      maxFileBytes: 1024,
      maxFilesPerRequest: 2,
      allowedExtensions: ["pdf"],
      allowedMimeTypes: [],
    },
    categories: ["HOA_DON", "KHAC"],
  }),
  upload: vi.fn().mockResolvedValue([]),
  remove: vi.fn().mockResolvedValue(undefined),
  downloadUrl: vi.fn().mockResolvedValue({ url: "https://x", expiresIn: 300 }),
});

const renderPanel = (
  api: V2OwnerFilesApi,
  canEdit: boolean,
  variant?: V2AttachmentsVariant,
  maxFiles?: number,
) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <V2AttachmentsPanel
        api={api}
        canEdit={canEdit}
        variant={variant}
        maxFiles={maxFiles}
      />
    </QueryClientProvider>,
  );

describe("helpers", () => {
  it("formatFileSize", () => {
    expect(formatFileSize(0)).toBe("—");
    expect(formatFileSize(500)).toBe("500 B");
    expect(formatFileSize(2048)).toBe("2.0 KB");
    expect(formatFileSize(3 * 1024 * 1024)).toBe("3.0 MB");
  });
  it("policyToUploadProps lấy giới hạn từ server", () => {
    expect(policyToUploadProps(null)).toEqual({});
    expect(
      policyToUploadProps({
        maxFileBytes: 5,
        maxFilesPerRequest: 2,
        allowedExtensions: ["pdf"],
        allowedMimeTypes: [],
      }),
    ).toEqual({ accept: [".pdf"], maxSizeBytes: 5, maxFiles: 2 });
  });
});

describe("V2AttachmentsPanel", () => {
  it("chỉ đọc: hiện file, không có nút xóa", async () => {
    renderPanel(makeApi(), false);
    expect(await screen.findByText("a.pdf")).toBeTruthy();
    expect(screen.queryByLabelText("Xóa")).toBeNull();
  });

  it("xóa phải qua modal xác nhận", async () => {
    const api = makeApi();
    renderPanel(api, true);
    fireEvent.click(await screen.findByLabelText("Xóa"));
    expect(api.remove).not.toHaveBeenCalled();
    const confirm = (await screen.findAllByText("Xóa")).pop() as HTMLElement;
    fireEvent.click(confirm);
    await waitFor(() => expect(api.remove).toHaveBeenCalledWith("1"));
  });
});

describe("V2AttachmentsPanel maxFiles", () => {
  it("còn chỗ thì hiện ô tải lên kèm gợi ý giới hạn", async () => {
    renderPanel(makeApi(), true, undefined, 3);
    expect(await screen.findByText(/tối đa 3 tệp/)).toBeInTheDocument();
    expect(screen.queryByTestId("v2-attachments-full")).toBeNull();
  });

  it("đủ số tệp thì ẩn ô tải lên, vẫn xóa được", async () => {
    renderPanel(makeApi(), true, undefined, 1);
    expect(await screen.findByTestId("v2-attachments-full")).toHaveTextContent(
      "Đã đủ 1 tệp đính kèm",
    );
    expect(document.querySelector('input[type="file"]')).toBeNull();
    expect(screen.getByLabelText("Xóa")).toBeInTheDocument();
  });
});

describe("V2AttachmentsPanel xem trước", () => {
  it("mở drawer chi tiết khi bấm xem và xóa file đang xem thì đóng drawer", async () => {
    const api = makeApi();
    renderPanel(api, true);
    expect(
      await screen.findByRole("combobox", { name: "Loại tài liệu" }),
    ).toBeInTheDocument();
    fireEvent.click(await screen.findByLabelText("Xem chi tiết"));
    expect(
      (await screen.findAllByText("Chi tiết tài liệu")).length,
    ).toBeGreaterThan(0);
    fireEvent.click(screen.getByLabelText("Xóa"));
    const confirm = (await screen.findAllByText("Xóa")).pop() as HTMLElement;
    fireEvent.click(confirm);
    await waitFor(() =>
      expect(screen.queryAllByText("Chi tiết tài liệu")).toHaveLength(0),
    );
  });

  it("variant PREVIEW: tự động xem trước tệp đầu tiên và mở chi tiết khi bấm Xem chi tiết", async () => {
    const secondItem = { ...item, id: "2", fileName: "b.pdf" };
    const api: V2OwnerFilesApi = {
      ...makeApi(),
      list: vi.fn().mockResolvedValue({
        items: [item, secondItem],
        policy: {
          maxFileBytes: 1024,
          maxFilesPerRequest: 2,
          allowedExtensions: ["pdf"],
          allowedMimeTypes: [],
        },
        categories: ["HOA_DON", "KHAC"],
      }),
      downloadUrl: vi.fn().mockImplementation(async (id: string) => ({
        url: `https://example.com/${id}.pdf`,
        expiresIn: 300,
      })),
    };

    renderPanel(api, false, V2AttachmentsVariant.PREVIEW);
    expect(await screen.findByTitle("a.pdf")).toBeInTheDocument();

    fireEvent.click(await screen.findByText("b.pdf"));
    expect(await screen.findByTitle("b.pdf")).toBeInTheDocument();

    const detailButtons = await screen.findAllByRole("button", {
      name: "Xem chi tiết",
    });
    fireEvent.click(detailButtons[0]);
    expect(
      (await screen.findAllByText("Chi tiết tài liệu")).length,
    ).toBeGreaterThan(0);
  });

  it("variant PREVIEW: có tệp gốc thì gắn nhãn và mở sẵn tệp đó", async () => {
    const api = makeApi();
    const { policy, categories } = await api.list();
    api.list = vi.fn().mockResolvedValue({
      items: [
        item,
        { ...item, id: "2", fileName: "goc.pdf", isOriginal: true },
      ],
      policy,
      categories,
    });
    renderPanel(api, false, V2AttachmentsVariant.PREVIEW);
    expect(await screen.findByText(/PDF gốc · Hóa đơn/)).toBeInTheDocument();
    await waitFor(() =>
      expect(document.querySelector('iframe[title="goc.pdf"]')).not.toBeNull(),
    );
  });
});
