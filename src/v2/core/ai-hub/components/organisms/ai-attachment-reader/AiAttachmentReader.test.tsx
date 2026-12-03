import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AiAttachmentReaderPanel } from "./AiAttachmentReaderPanel";
import { AiLinesMergeModal } from "./AiLinesMergeModal";
import { AiNewItemsModal } from "./AiNewItemsModal";

vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false }),
}));
vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (_k: string, arg?: string | Record<string, unknown>) =>
      typeof arg === "string"
        ? arg
        : String(arg?.defaultValue ?? "").replace(
            /{{(\w+)}}/g,
            (_m, name: string) => String(arg?.[name] ?? ""),
          ),
    locale: "vi",
  }),
}));

const reader = (patch = {}) => ({
  readingIds: [] as string[],
  isReading: false,
  errors: {} as Record<string, string>,
  notice: null as string | null,
  read: vi.fn(),
  ...patch,
});

const localFile = (id: string, name: string, save = false) => ({
  id,
  file: new File(["x"], name, { type: "application/pdf" }),
  save,
});

describe("AiAttachmentReaderPanel", () => {
  it("có quyền: đọc từng tệp, đọc tất cả, bật lưu và bỏ tệp", () => {
    const r = reader();
    const onToggleSave = vi.fn();
    const onRemove = vi.fn();
    render(
      <AiAttachmentReaderPanel
        canRead
        canSave
        files={[localFile("l1", "hd.pdf")]}
        savedSources={[{ id: "s1", name: "baogia.png", load: vi.fn() }]}
        reader={r}
        onAdd={vi.fn()}
        onRemove={onRemove}
        onToggleSave={onToggleSave}
      />,
    );

    expect(screen.getAllByTestId("ai-attachment-file")).toHaveLength(2);
    fireEvent.click(screen.getAllByRole("button", { name: /Đọc bằng AI/ })[0]);
    expect(r.read).toHaveBeenCalledWith([
      expect.objectContaining({ id: "l1", name: "hd.pdf" }),
    ]);

    fireEvent.click(screen.getByRole("button", { name: /Đọc tất cả/ }));
    expect(r.read).toHaveBeenLastCalledWith([
      expect.objectContaining({ id: "l1" }),
      expect.objectContaining({ id: "s1" }),
    ]);

    fireEvent.click(screen.getByRole("switch"));
    expect(onToggleSave).toHaveBeenCalledWith("l1", true);
    fireEvent.click(screen.getByRole("button", { name: "Bỏ tệp" }));
    expect(onRemove).toHaveBeenCalledWith("l1");
  });

  it("không được đọc AI: ẩn ô chọn tệp và nút đọc, vẫn hiện phần đính kèm đã lưu", () => {
    render(
      <AiAttachmentReaderPanel
        canRead={false}
        canSave={false}
        files={[]}
        savedSources={[{ id: "s1", name: "baogia.png", load: vi.fn() }]}
        reader={reader()}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onToggleSave={vi.fn()}
      >
        <div>saved-panel</div>
      </AiAttachmentReaderPanel>,
    );
    expect(screen.queryByRole("button", { name: /Đọc/ })).toBeNull();
    expect(screen.queryByTestId("ai-attachment-file")).toBeNull();
    expect(screen.getByText("saved-panel")).toBeTruthy();
  });

  it("hiện lỗi đọc theo tệp", () => {
    render(
      <AiAttachmentReaderPanel
        canRead
        canSave={false}
        files={[localFile("l1", "hd.pdf")]}
        reader={reader({ errors: { l1: "Lỗi đọc" } })}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onToggleSave={vi.fn()}
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe("Lỗi đọc");
  });
});

describe("AiLinesMergeModal", () => {
  it("chọn thêm vào cuối hoặc thay toàn bộ", () => {
    const onChoose = vi.fn();
    render(<AiLinesMergeModal open onChoose={onChoose} onCancel={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Thay toàn bộ" }));
    fireEvent.click(screen.getByRole("button", { name: "Thêm vào cuối" }));
    expect(onChoose.mock.calls).toEqual([["replace"], ["append"]]);
  });
});

describe("AiNewItemsModal", () => {
  const drafts = [
    {
      key: "a",
      selected: true,
      itemName: "Keo",
      itemCode: "",
      itemType: "VT",
      unit: null,
    },
    {
      key: "b",
      selected: false,
      itemName: "Sơn",
      itemCode: "",
      itemType: "VT",
      unit: null,
    },
  ];

  it("liệt kê món mới, đếm món chọn, sửa tên, tạo và bỏ qua", () => {
    const onUpdate = vi.fn();
    const onConfirm = vi.fn();
    const onSkip = vi.fn();
    render(
      <AiNewItemsModal
        open
        drafts={drafts}
        itemTypeOptions={[{ value: "VT", label: "Vật tư" }]}
        creating={false}
        error={null}
        onUpdate={onUpdate}
        onConfirm={onConfirm}
        onSkip={onSkip}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByText("Có 2 mặt hàng chưa có trong kho")).toBeTruthy();
    expect(screen.getAllByTestId("ai-new-item")).toHaveLength(2);

    fireEvent.change(screen.getAllByLabelText("Tên hàng")[0], {
      target: { value: "Keo 502" },
    });
    expect(onUpdate).toHaveBeenCalledWith("a", { itemName: "Keo 502" });

    fireEvent.click(screen.getByRole("button", { name: "Tạo 1 mã hàng" }));
    expect(onConfirm).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Không tạo" }));
    expect(onSkip).toHaveBeenCalled();
  });
});
