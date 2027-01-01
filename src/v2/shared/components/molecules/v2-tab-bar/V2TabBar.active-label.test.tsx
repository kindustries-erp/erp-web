import { render, screen } from "@testing-library/react";
import { List, Package } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { V2TabBar } from "./V2TabBar";
import { V2TabBarVariant, type V2TabItemData } from "./V2TabBar.type";

const tabs: V2TabItemData[] = [
  { key: "lines", label: "Theo dòng", icon: List },
  { key: "items", label: "Theo mặt hàng", icon: Package },
  { key: "plain", label: "Không biểu tượng" },
];

const renderBar = (activeLabelOnly?: boolean, active = "lines") =>
  render(
    <V2TabBar
      variant={V2TabBarVariant.SUB}
      activeLabelOnly={activeLabelOnly}
      tabs={tabs}
      activeTabKey={active}
      onTabChange={vi.fn()}
    />,
  );

describe("V2TabBar variant=sub activeLabelOnly", () => {
  it("mặc định mọi tab đều hiện chữ", () => {
    renderBar();
    expect(screen.getByText("Theo mặt hàng")).not.toHaveClass("sr-only");
  });

  it("tab không chọn chỉ còn biểu tượng nhưng vẫn đọc được tên", () => {
    renderBar(true);
    expect(screen.getByText("Theo dòng")).not.toHaveClass("sr-only");
    expect(screen.getByText("Theo mặt hàng")).toHaveClass("sr-only");
    expect(
      screen.getByRole("tab", { name: "Theo mặt hàng" }).querySelector("svg"),
    ).toHaveClass("opacity-100");
  });

  it("đổi tab thì chữ chuyển theo; tab thiếu biểu tượng luôn có chữ", () => {
    renderBar(true, "items");
    expect(screen.getByText("Theo mặt hàng")).not.toHaveClass("sr-only");
    expect(screen.getByText("Theo dòng")).toHaveClass("sr-only");
    expect(screen.getByText("Không biểu tượng")).not.toHaveClass("sr-only");
  });
});
