import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { NetoffCandidateList } from "./NetoffCandidateList";

const candidate = {
  targetId: "i1",
  code: "HD-1",
  issueDate: null,
  partnerName: "NCC A",
  remaining: 100,
  reasons: [],
};

describe("NetoffCandidateList", () => {
  it("chọn chứng từ và đổi từ khóa; chứng từ đã chọn thì ẩn", async () => {
    const onAdd = vi.fn();
    const onSearchChange = vi.fn();
    const props = {
      candidates: [candidate],
      search: "",
      onAdd,
      onSearchChange,
    };
    const { rerender } = render(
      <NetoffCandidateList {...props} selectedIds={[]} />,
    );
    await userEvent.click(
      screen.getByRole("button", { name: /(Chọn|Select) HD-1/ }),
    );
    expect(onAdd).toHaveBeenCalledWith(candidate);
    const search = screen.getByRole("textbox");
    expect(search).toHaveAttribute(
      "placeholder",
      expect.stringMatching(/MST|tax code/),
    );
    await userEvent.type(search, "1");
    await waitFor(() => expect(onSearchChange).toHaveBeenCalledWith("1"));
    rerender(<NetoffCandidateList {...props} selectedIds={["i1"]} />);
    expect(
      screen.queryByRole("button", { name: /HD-1/ }),
    ).not.toBeInTheDocument();
  });
});
