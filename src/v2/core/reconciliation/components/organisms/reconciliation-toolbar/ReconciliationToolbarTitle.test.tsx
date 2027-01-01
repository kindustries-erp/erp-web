import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReconciliationToolbarTitle } from "./ReconciliationToolbarTitle";

describe("ReconciliationToolbarTitle", () => {
  it("hiện tên kỳ, giữ đủ phụ đề ở chú thích khi chữ bị cắt", () => {
    render(
      <ReconciliationToolbarTitle
        title="Đối soát tháng 10/2026"
        subtitle="Số liệu lúc 20:51"
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Đối soát tháng 10/2026" }),
    ).toBeInTheDocument();
    expect(screen.getByTitle("Số liệu lúc 20:51")).toBeInTheDocument();
  });
});
