import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { WorkflowVersionBanner } from "./WorkflowVersionBanner";

describe("WorkflowVersionBanner", () => {
  it("hiện câu báo và gọi về bản hiện hành khi bấm nút", () => {
    const onBack = vi.fn();
    render(
      <WorkflowVersionBanner
        message="Đang xem bản cũ: Bản 19/10/2026"
        actionLabel="Về bản hiện hành"
        onBackToCurrent={onBack}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Đang xem bản cũ: Bản 19/10/2026",
    );
    fireEvent.click(screen.getByRole("button", { name: "Về bản hiện hành" }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
