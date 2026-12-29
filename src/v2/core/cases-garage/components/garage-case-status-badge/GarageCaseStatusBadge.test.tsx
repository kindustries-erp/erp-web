import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { V2BadgeVariant } from "@/v2/shared/components/atoms/v2-badge";
import { GarageCaseStatusBadge } from "./GarageCaseStatusBadge";
import { resolveCaseStatusVariant } from "./GarageCaseStatusBadge.helper";

describe("resolveCaseStatusVariant", () => {
  it.each([
    ["Kết thúc", V2BadgeVariant.SUCCESS],
    ["Đã giao xe", V2BadgeVariant.SUCCESS],
    ["Đã hủy", V2BadgeVariant.DESTRUCTIVE],
    ["Khách từ chối", V2BadgeVariant.DESTRUCTIVE],
    ["Đang sửa", V2BadgeVariant.WARNING],
    ["Tiếp nhận", V2BadgeVariant.WARNING],
    ["Báo giá", V2BadgeVariant.SECONDARY],
    ["Trạng thái lạ", V2BadgeVariant.SECONDARY],
  ])("%s → %s", (label, variant) => {
    expect(resolveCaseStatusVariant(label)).toBe(variant);
  });
});

describe("GarageCaseStatusBadge", () => {
  it("hiện tên đã cắt khoảng trắng, có title để xem đủ chữ", () => {
    render(<GarageCaseStatusBadge status="  Đang chờ phụ tùng " />);
    expect(screen.getByTitle("Đang chờ phụ tùng")).toHaveTextContent(
      "Đang chờ phụ tùng",
    );
  });

  it.each([null, undefined, "   "])("trạng thái %s thì không hiện", (s) => {
    const { container } = render(<GarageCaseStatusBadge status={s} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("compact: rộng theo chữ thay vì rộng cố định", () => {
    render(<GarageCaseStatusBadge status="Báo giá" compact />);
    const badge = screen.getByTitle("Báo giá");
    expect(badge.className).toContain("w-auto");
    expect(badge.className).not.toContain("w-[88px]");
  });
});
