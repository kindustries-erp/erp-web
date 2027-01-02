import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GuideFacts } from "./GuideFacts";

const example = { head: ["Việc", "Còn nợ"], rows: [["Xuất hóa đơn", "11đ"]] };

describe("GuideFacts", () => {
  it("hiện bảng ví dụ và các trường hợp hay gặp", () => {
    render(<GuideFacts example={example} cases={["Trả một phần"]} />);
    expect(screen.getByRole("columnheader", { name: "Còn nợ" })).toBeVisible();
    expect(screen.getByRole("cell", { name: "11đ" })).toBeVisible();
    expect(screen.getByText("Trả một phần")).toBeVisible();
  });

  it("không có ví dụ thì chỉ hiện trường hợp", () => {
    render(<GuideFacts cases={["Trả một phần"]} />);
    expect(screen.queryByRole("table")).toBeNull();
  });
});
