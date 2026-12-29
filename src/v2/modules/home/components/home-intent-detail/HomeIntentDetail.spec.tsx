import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../../home.locale";
import { INTENTS_FIXTURE } from "../home-intent-list/HomeIntentList.fixture.data";
import { HomeIntentDetail } from "./HomeIntentDetail";

describe("HomeIntentDetail", () => {
  it("hiện các bước, phần chưa làm được; nút mở trang gọi onOpen, trang khóa thì tắt", () => {
    const onOpen = vi.fn();
    const base = INTENTS_FIXTURE[0];
    render(
      <HomeIntentDetail
        intent={{
          ...base,
          targets: [{ ...base.targets[0], onOpen }, base.targets[1]],
        }}
      />,
    );
    expect(screen.getByText(base.steps[0])).toBeInTheDocument();
    expect(screen.getByText("Phần chưa làm được")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Mua hàng Garage/ });
    expect(link).toHaveAttribute("href", "/garage-procurement?tab=requests");
    fireEvent.click(link);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("button", { name: "Chi phí vận hành" }),
    ).toBeDisabled();
  });
});
