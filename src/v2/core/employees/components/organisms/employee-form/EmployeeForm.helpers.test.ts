import { describe, expect, it } from "vitest";
import { choiceLabel, withCurrentChoice } from "./EmployeeForm.helpers";

const options = [
  { value: "SERVICE", label: "Dịch vụ" },
  { value: "IT", label: "Công nghệ thông tin" },
];

describe("withCurrentChoice", () => {
  it("giá trị trống hoặc đã có trong danh mục → giữ nguyên danh sách", () => {
    expect(withCurrentChoice(options, "", null, "(cũ)")).toBe(options);
    expect(withCurrentChoice(options, "IT", null, "(cũ)")).toBe(options);
  });

  it("giá trị ngoài danh mục đã tải → thêm lựa chọn đánh dấu (cũ)", () => {
    expect(withCurrentChoice(options, "Xưởng", "Xưởng", "(cũ)")).toEqual([
      ...options,
      { value: "Xưởng", label: "Xưởng (cũ)" },
    ]);
  });

  it("danh mục chưa tải → dùng nhãn bản ghi, không đánh dấu", () => {
    expect(withCurrentChoice([], "SERVICE", "Dịch vụ", "(cũ)")).toEqual([
      { value: "SERVICE", label: "Dịch vụ" },
    ]);
  });
});

describe("choiceLabel", () => {
  it("ưu tiên danh mục, rồi nhãn bản ghi, cuối cùng là mã", () => {
    expect(choiceLabel(options, "SERVICE")).toBe("Dịch vụ");
    expect(choiceLabel([], "SERVICE", "Dịch vụ")).toBe("Dịch vụ");
    expect(choiceLabel([], "OLD")).toBe("OLD");
  });
});
