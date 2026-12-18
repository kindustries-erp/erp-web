import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2SyncProgressToolbar } from "./V2SyncProgressToolbar";

vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (_key: string, fallback?: string | Record<string, unknown>) => {
      if (typeof fallback !== "object") return fallback ?? _key;
      return String(fallback.defaultValue).replace(
        /\{\{(\w+)\}\}/g,
        (_m, k: string) => String(fallback[k]),
      );
    },
  }),
}));

function setup(follow = true) {
  const onFilterChange = vi.fn();
  const onFollowChange = vi.fn();
  render(
    <V2SyncProgressToolbar
      filter="all"
      onFilterChange={onFilterChange}
      total={5}
      issueCount={2}
      follow={follow}
      onFollowChange={onFollowChange}
      copyText="log"
    />,
  );
  return { onFilterChange, onFollowChange };
}

describe("V2SyncProgressToolbar", () => {
  it("hiện số dòng theo bộ lọc và đổi bộ lọc khi bấm", () => {
    const { onFilterChange } = setup();
    expect(screen.getByRole("button", { name: "Tất cả (5)" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "Cảnh báo & lỗi (2)" }));
    expect(onFilterChange).toHaveBeenCalledWith("issues");
  });

  it("bấm tạm dừng tự cuộn thì tắt follow", () => {
    const { onFollowChange } = setup(true);
    fireEvent.click(screen.getByRole("button", { name: "Tạm dừng tự cuộn" }));
    expect(onFollowChange).toHaveBeenCalledWith(false);
    expect(screen.queryByText("Đã tạm dừng")).toBeNull();
  });

  it("khi đã tạm dừng thì hiện nhãn và cho bật lại", () => {
    const { onFollowChange } = setup(false);
    expect(screen.getByText("Đã tạm dừng")).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Tự cuộn theo dòng mới" }),
    );
    expect(onFollowChange).toHaveBeenCalledWith(true);
  });
});
