import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { FlowIssue } from "@/v2/shared/api/flowResult";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { V2FlowIssues } from "./V2FlowIssues";

const issue = (patch: Partial<FlowIssue>): FlowIssue => ({
  code: "X",
  severity: "error",
  message: "Vượt số dư",
  ref: null,
  rowNumber: null,
  ...patch,
});

describe("V2FlowIssues", () => {
  beforeEach(() => useV2LocaleStore.setState({ locale: "vi" }));

  it("không có mục nào thì không hiện gì", () => {
    const { container } = render(<V2FlowIssues issues={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("tách lỗi và cảnh báo, lỗi đứng trước dù API trả sau", () => {
    const { container } = render(
      <V2FlowIssues
        issues={[
          issue({ severity: "warning", message: "Khác đối tượng" }),
          issue({}),
          issue({ message: "Thiếu số tiền" }),
        ]}
      />,
    );
    const alert = screen.getByRole("alert");
    const status = screen.getByRole("status");
    expect(alert).toHaveTextContent("2 lỗi cần xử lý");
    expect(within(alert).getAllByRole("listitem")).toHaveLength(2);
    expect(status).toHaveTextContent("1 cảnh báo");
    expect(status).toHaveTextContent("Khác đối tượng");
    expect(container.firstChild?.firstChild).toBe(alert);
  });

  it("ghi số dòng và mã chứng từ trước câu lỗi, không lặp mã đã có trong câu", () => {
    const ref = { type: "INVOICE", id: "1", code: "HD-1" };
    render(
      <V2FlowIssues
        issues={[
          issue({ ref, rowNumber: 4 }),
          issue({ ref, message: "HD-1 đã hủy" }),
          issue({ ref: { ...ref, code: null } }),
        ]}
      />,
    );
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(
      ["Dòng 4 · HD-1: Vượt số dư", "HD-1 đã hủy", "Vượt số dư"],
    );
  });

  it("có bản tiếng Anh", () => {
    useV2LocaleStore.setState({ locale: "en" });
    render(<V2FlowIssues issues={[issue({ rowNumber: 2 })]} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Errors to fix: 1");
    expect(screen.getByRole("listitem")).toHaveTextContent("Row 2:");
  });
});
