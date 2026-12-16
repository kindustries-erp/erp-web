import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { receptionDetail } from "../../../test/vehicleReception.fixtures";
import type { ReceptionListItem } from "../../../domain/types/vehicleReception.types";
import { buildReceptionColumns } from "./ReceptionTable.columns";

const t = (key: string, fallback?: string) => fallback ?? key;

describe("buildReceptionColumns", () => {
  beforeEach(() => {
    useV2LocaleStore.setState({ locale: "vi" });
    vi.spyOn(viewportHook, "useViewport").mockReturnValue({
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it("tăng +10px kích thước 4 cột số phiếu, biển số, khách hàng, điện thoại", () => {
    const cols = buildReceptionColumns(t, { openDetail: vi.fn() });
    const sizeOf = (key: string) => cols.find((c) => c.key === key)?.size;

    expect(sizeOf("receptionNo")).toBe(160);
    expect(sizeOf("licensePlate")).toBe(130);
    expect(sizeOf("customerName")).toBe(210);
    expect(sizeOf("customerPhone")).toBe(130);
  });

  it("cột số phiếu có nút xem chi tiết, hover style trên text và nút sao chép", async () => {
    const openDetail = vi.fn();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const row = receptionDetail() as ReceptionListItem;
    const cols = buildReceptionColumns(t, { openDetail });
    const col = cols.find((c) => c.key === "receptionNo")!;

    render(<>{col.cell?.(row, 0)}</>);

    const textBtn = screen.getByRole("button", { name: row.receptionNo });
    expect(textBtn).toHaveClass("group-hover/text:text-success");
    expect(screen.getByText(row.receptionNo)).toHaveClass(
      "group-hover/text:underline",
    );

    fireEvent.click(textBtn);
    expect(openDetail).toHaveBeenCalledWith(row);

    const detailBtn = screen.getByRole("button", { name: "Xem chi tiết" });
    fireEvent.click(detailBtn);
    expect(openDetail).toHaveBeenCalledTimes(2);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Sao chép" }));
    });
    expect(writeText).toHaveBeenCalledWith(row.receptionNo);
  });

  it("bật sao chép cho biển số, khách hàng, điện thoại khi có dữ liệu", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const row = receptionDetail({
      customerPhone: "84901234567",
    }) as ReceptionListItem;
    const cols = buildReceptionColumns(t, { openDetail: vi.fn() });

    for (const [key, expected] of [
      ["licensePlate", "51H-123.45"],
      ["customerName", "Nguyễn Văn An"],
      ["customerPhone", "+84 901 234 567"],
    ] as const) {
      const col = cols.find((c) => c.key === key)!;
      const { unmount } = render(<>{col.cell?.(row, 0)}</>);
      expect(screen.getByText(expected)).toBeInTheDocument();
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Sao chép" }));
      });
      expect(writeText).toHaveBeenLastCalledWith(expected);
      unmount();
    }
  });

  it("cột phiếu dịch vụ: đã gắn thì bấm mở phiếu, chưa gắn thì không có nút", () => {
    const openCase = vi.fn();
    const col = buildReceptionColumns(t, {
      openDetail: vi.fn(),
      openCase,
    }).find((c) => c.key === "caseCode")!;
    const linked = receptionDetail({ caseId: "k1", caseCode: "VV-1" });
    const { unmount } = render(<>{col.cell?.(linked, 0)}</>);
    fireEvent.click(screen.getByRole("button", { name: "VV-1" }));
    expect(openCase).toHaveBeenCalledWith("k1");
    unmount();
    render(
      <>{col.cell?.(receptionDetail({ caseId: null, caseCode: null }), 0)}</>,
    );
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("ẩn nút sao chép khi giá trị rỗng hoặc null", () => {
    const row = receptionDetail({
      licensePlate: "",
      customerName: "",
      customerPhone: null,
    }) as ReceptionListItem;
    const cols = buildReceptionColumns(t, { openDetail: vi.fn() });

    for (const key of ["licensePlate", "customerName", "customerPhone"]) {
      const col = cols.find((c) => c.key === key)!;
      const { unmount } = render(<>{col.cell?.(row, 0)}</>);
      expect(screen.queryByRole("button", { name: "Sao chép" })).toBeNull();
      unmount();
    }
  });
});
