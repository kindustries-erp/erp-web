import { describe, expect, it, vi } from "vitest";
import type { JournalStatus } from "../domain/journalEntry";
import { journalDrawerActions } from "./JournalEntryDrawer.actions";

type Args = Parameters<typeof journalDrawerActions>;

const actions = (status: JournalStatus, pair?: JournalStatus) =>
  journalDrawerActions(
    {
      t: (_key: string, fallback?: string) => fallback ?? "",
      viewing: true,
      entry: {
        id: "e1",
        status,
        siblings: pair ? [{ id: "e0", status: pair }] : [],
      },
    } as unknown as Args[0],
    {
      canApprove: true,
      canReject: true,
      canDelete: true,
      onClose: vi.fn(),
    } as unknown as Args[1],
  );
const labels = (...args: Parameters<typeof actions>) =>
  actions(...args).map((action) => action.label);

describe("journalDrawerActions", () => {
  it("có bút toán cặp đang chờ thì nút ghi rõ cả cặp", () => {
    expect(labels("PENDING", "PENDING")).toEqual([
      "Đóng",
      "Xóa cả cặp",
      "Từ chối cả cặp",
      "Duyệt cả cặp",
    ]);
    expect(labels("POSTED", "POSTED")).toEqual(["Đóng", "Hủy cả cặp"]);
  });

  it("không có cặp thì giữ nút như thường", () => {
    expect(labels("PENDING")).toEqual(["Đóng", "Xóa", "Từ chối", "Duyệt"]);
  });

  it("cặp đã ghi sổ: khóa Xóa và Từ chối, vẫn duyệt được", () => {
    const [, remove, reject, approve] = actions("PENDING", "POSTED");
    expect(remove).toMatchObject({ disabled: true });
    expect(reject).toMatchObject({ disabled: true });
    expect(approve).not.toHaveProperty("disabled");
  });
});
