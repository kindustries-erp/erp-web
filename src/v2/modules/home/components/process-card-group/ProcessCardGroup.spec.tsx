import { render, screen } from "@testing-library/react";
import { ShoppingBag } from "lucide-react";
import { describe, expect, it } from "vitest";
import type { HomeViewCard } from "../../data/homeWorkflowView";
import { ProcessCardGroup } from "./ProcessCardGroup";

const card = {
  id: "rules",
  label: "Quy tắc hạch toán",
  purpose: "Chọn tài khoản",
  stageLabel: "Thiết lập",
} as HomeViewCard;

const renderGroup = (cards: HomeViewCard[]) =>
  render(
    <ProcessCardGroup
      testId="setup"
      title="Thiết lập"
      icon={null}
      cards={cards}
      actions={{ rules: { href: "/posting-rules", icon: ShoppingBag } }}
      onViewGuide={() => {}}
    />,
  );

describe("ProcessCardGroup", () => {
  it("hiện tiêu đề và thẻ mở trang", () => {
    renderGroup([card]);
    expect(screen.getByRole("region", { name: "Thiết lập" })).toBeVisible();
    expect(screen.getByText("Quy tắc hạch toán")).toBeVisible();
  });

  it("không có thẻ thì không hiện nhóm", () => {
    renderGroup([]);
    expect(screen.queryByTestId("setup")).toBeNull();
  });
});
