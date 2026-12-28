import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import type { NetoffSource } from "../../../domain/types/netoff.types";
import { NetoffSourceSummary } from "./NetoffSourceSummary";

const source: NetoffSource = {
  id: "v1",
  code: "BNK-1",
  direction: "IN",
  amount: 100000,
  used: 40000,
  remaining: 60000,
  blockedReason: null,
  journalPosted: false,
};

describe("NetoffSourceSummary", () => {
  it("mặc định hiện ba số tiền", () => {
    render(<NetoffSourceSummary source={source} />);
    expect(screen.getByText(/60\.000/)).toBeInTheDocument();
  });

  it("ẩn số tiền thì vẫn giữ cảnh báo", () => {
    const { container, rerender } = render(
      <NetoffSourceSummary source={source} hideAmounts />,
    );
    expect(container).toBeEmptyDOMElement();
    rerender(
      <NetoffSourceSummary
        source={{ ...source, blockedReason: "Đã khóa sổ" }}
        hideAmounts
      />,
    );
    expect(screen.getByText("Đã khóa sổ")).toBeInTheDocument();
    expect(screen.queryByText(/60\.000/)).toBeNull();
  });
});
