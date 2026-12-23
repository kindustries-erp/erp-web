import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../../home.locale";
import { HomeProcessStepper } from "./HomeProcessStepper";
import {
  PROCESS_ACTIONS_FIXTURE,
  PROCESS_STEPS_FIXTURE,
} from "./HomeProcessStepper.fixture.data";

const setup = () => {
  const onActivate = vi.fn();
  const onViewGuide = vi.fn();
  render(
    <HomeProcessStepper
      steps={PROCESS_STEPS_FIXTURE}
      actions={{
        ...PROCESS_ACTIONS_FIXTURE,
        "journal-entries-finance:pending": {
          ...PROCESS_ACTIONS_FIXTURE["journal-entries-finance:pending"],
          onActivate,
        },
      }}
      onViewGuide={onViewGuide}
    />,
  );
  return { onActivate, onViewGuide };
};

describe("HomeProcessStepper", () => {
  it("hiện các bước đúng thứ tự, có số bước và mô tả", () => {
    setup();
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(within(items[0]).getByText("Bước 1")).toBeInTheDocument();
    expect(within(items[0]).getByText("Chứng từ")).toBeInTheDocument();
    expect(
      within(items[1]).getByText("Dựng bút toán rồi duyệt."),
    ).toBeInTheDocument();
    expect(within(items[2]).getByText("Bước 3")).toBeInTheDocument();
  });

  it("bấm thẻ mở trang kèm tab", () => {
    const { onActivate } = setup();
    const link = screen.getByRole("link", { name: "Nhật ký chung (v2)" });
    expect(link).toHaveAttribute(
      "href",
      "/journal-entries-finance?tab=pending",
    );
    fireEvent.click(link);
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it("thẻ khóa không có liên kết, bấm thì xem hướng dẫn", () => {
    const { onViewGuide } = setup();
    expect(screen.queryByRole("link", { name: "Chi phí vận hành" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Chi phí vận hành" }));
    expect(onViewGuide).toHaveBeenCalledWith("opex");
  });

  it("bước chưa hỗ trợ hiện nhãn, không có thẻ", () => {
    setup();
    const closing = screen.getByTestId("process-step-closing");
    expect(within(closing).getByText("Chưa hỗ trợ")).toBeInTheDocument();
    expect(within(closing).queryByRole("link")).toBeNull();
  });
});
