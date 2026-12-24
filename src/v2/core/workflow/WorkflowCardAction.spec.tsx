import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { WorkflowCardAction } from "./WorkflowCardAction";
import { panExtent, wholeFitZoom, widthFitZoom } from "./WorkflowCanvasFit";

describe("WorkflowCardAction", () => {
  it("là liên kết thật; bấm thường gọi onActivate và không tải lại trang", () => {
    const onActivate = vi.fn();
    render(
      <WorkflowCardAction
        title="Đơn bán hàng"
        action={{ href: "/erp-sales-orders", onActivate }}
      />,
    );
    const link = screen.getByRole("link", { name: "Đơn bán hàng" });
    expect(link).toHaveAttribute("href", "/erp-sales-orders");
    // fireEvent trả false khi sự kiện đã bị preventDefault.
    expect(fireEvent.click(link)).toBe(false);
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it("Ctrl/Cmd + bấm để trình duyệt tự mở tab mới", () => {
    const onActivate = vi.fn();
    render(
      <WorkflowCardAction title="Kho" action={{ href: "#", onActivate }} />,
    );
    const link = screen.getByRole("link");
    expect(fireEvent.click(link, { ctrlKey: true })).toBe(true);
    expect(fireEvent.click(link, { metaKey: true })).toBe(true);
    expect(onActivate).not.toHaveBeenCalled();
  });

  it("thẻ khóa không phải liên kết và đọc được lý do", () => {
    const onActivate = vi.fn();
    render(
      <WorkflowCardAction
        title="Hóa đơn"
        action={{
          href: "/erp-invoices",
          onActivate,
          locked: true,
          lockedReason: "Chưa có quyền",
        }}
      />,
    );
    expect(screen.queryByRole("link")).toBeNull();
    fireEvent.click(
      screen.getByRole("img", { name: "Hóa đơn. Chưa có quyền" }),
    );
    expect(onActivate).not.toHaveBeenCalled();
  });
});

describe("wholeFitZoom", () => {
  const frame = { width: 1800, height: 900 };
  it("sơ đồ cao hơn khung thì thu nhỏ cho vừa chiều dọc", () => {
    expect(wholeFitZoom(frame, { width: 1500, height: 1200 })).toBe(0.75);
  });
  it("không phóng quá cỡ gốc; chiều dọc chỉ thu tới 75%, chiều ngang tới mức tối thiểu", () => {
    expect(wholeFitZoom(frame, { width: 900, height: 400 })).toBe(1);
    expect(wholeFitZoom(frame, { width: 1500, height: 3000 }, 0.6)).toBe(0.75);
    expect(wholeFitZoom(frame, { width: 3600, height: 3000 }, 0.6)).toBe(0.6);
  });
});

describe("widthFitZoom", () => {
  it("vừa theo chiều ngang, giới hạn để chữ không quá nhỏ hoặc quá to", () => {
    expect(widthFitZoom(1350, 1500)).toBe(0.9);
    expect(widthFitZoom(600, 1500)).toBe(0.7);
    expect(widthFitZoom(3000, 1500)).toBe(1.1);
  });

  it("sơ đồ tự đặt mức nhỏ nhất thì thu được tới mức đó", () => {
    expect(widthFitZoom(900, 1500, 0.6)).toBe(0.6);
    expect(widthFitZoom(975, 1500, 0.6)).toBe(0.65);
  });
});

describe("panExtent", () => {
  const bounds = { x: -20, y: -10, width: 1000, height: 600 };
  it("sơ đồ lớn hơn khung thì vùng kéo đúng bằng sơ đồ", () => {
    expect(panExtent(bounds, { width: 800, height: 400 }, 1, true)).toEqual([
      [-20, -10],
      [980, 590],
    ]);
  });
  it("sơ đồ nhỏ hơn khung thì nới tới mép khung, neo mép trái và mép trên", () => {
    expect(panExtent(bounds, { width: 1500, height: 900 }, 0.75, true)).toEqual(
      [
        [-20, -10],
        [1980, 1190],
      ],
    );
  });
  it("bản canh giữa chỉ nới chiều dọc", () => {
    expect(panExtent(bounds, { width: 1500, height: 900 }, 1)).toEqual([
      [-20, -10],
      [980, 890],
    ]);
  });
});
