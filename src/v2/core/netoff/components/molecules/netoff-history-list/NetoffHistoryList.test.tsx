import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NetoffHistoryList } from "./NetoffHistoryList";

describe("NetoffHistoryList", () => {
  it("hiện cả phân bổ đã gỡ kèm người gỡ và lý do", () => {
    render(
      <NetoffHistoryList
        items={[
          {
            id: "a1",
            code: "HD-1",
            amount: 100,
            origin: "MANUAL",
            createdAt: "2026-12-10T08:30:00Z",
            createdBy: "An",
            reversedAt: "2026-12-11T02:00:00Z",
            reversedBy: "Bình",
            reverseReason: "nhầm",
            batchFileName: "doi-chieu.xlsx",
          },
        ]}
      />,
    );
    expect(screen.getByText("HD-1")).toBeInTheDocument();
    expect(screen.getByText(/^(Đã gỡ|Reversed)$/)).toBeInTheDocument();
    expect(screen.getByText(/Bình/)).toBeInTheDocument();
    expect(screen.getByText(/nhầm/)).toBeInTheDocument();
    expect(screen.getByText(/doi-chieu\.xlsx/)).toBeInTheDocument();
  });

  it("trống thì báo chưa có", () => {
    render(<NetoffHistoryList items={[]} />);
    expect(
      screen.getByText(/Chưa có lần cấn trừ nào|No netoff yet/),
    ).toBeInTheDocument();
  });
});
