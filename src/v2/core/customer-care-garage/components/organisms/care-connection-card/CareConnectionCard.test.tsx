import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { careConnectionInvalid } from "../../../test/customerCare.fixtures";
import { CareConnectionCard } from "./CareConnectionCard";

describe("CareConnectionCard", () => {
  it("kết nối bình thường: hiện chế độ gửi, không có dòng lỗi", () => {
    render(
      <CareStoryProvider>
        <CareConnectionCard />
      </CareStoryProvider>,
    );
    expect(screen.getByText("Chế độ gửi")).toBeInTheDocument();
    expect(screen.queryByText("Lỗi gần nhất")).not.toBeInTheDocument();
  });

  it("token hỏng: hiện lỗi gần nhất", () => {
    render(
      <CareStoryProvider connection={careConnectionInvalid}>
        <CareConnectionCard />
      </CareStoryProvider>,
    );
    expect(screen.getByText("Lỗi gần nhất")).toBeInTheDocument();
    expect(screen.getByText(/Refresh token đã hết hạn/)).toBeInTheDocument();
  });
});
