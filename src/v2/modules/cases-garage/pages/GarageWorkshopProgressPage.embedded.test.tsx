import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { GarageWorkshopProgressEmbedded } from "./GarageWorkshopProgressPage.embedded";
import { useGarageWorkshopScreen } from "./GarageWorkshopProgressPage.screen";

vi.mock("@/v2/shared/hooks/useViewport", () => ({ useViewport: vi.fn() }));
vi.mock("./GarageWorkshopProgressPage.screen", () => ({
  useGarageWorkshopScreen: vi.fn(),
}));
vi.mock("./GarageWorkshopProgressPage.content", () => ({
  GarageWorkshopBoardContent: ({ isDesktop }: { isDesktop: boolean }) => (
    <div data-testid="board" data-desktop={String(isDesktop)} />
  ),
}));
vi.mock("./GarageWorkshopProgressPage.dialogs", () => ({
  GarageWorkshopDialogs: () => <div data-testid="dialogs" />,
}));

const setSearch = vi.fn();
const openAdd = vi.fn();
const refetch = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(useViewport).mockReturnValue({ isMobile: false } as never);
  vi.mocked(useGarageWorkshopScreen).mockReturnValue({
    vm: {
      search: "51A",
      setSearch,
      classification: null,
      setClassification: vi.fn(),
      refetch,
    },
    tr: { canAdd: true, openAdd },
    sc: {},
    scope: "current",
    setScope: vi.fn(),
  } as never);
});

describe("GarageWorkshopProgressEmbedded", () => {
  it("không có header riêng, có thanh lọc, nút thao tác, board và dialogs", () => {
    render(<GarageWorkshopProgressEmbedded branchId="B1" />);
    expect(screen.getByTestId("garage-workshop-embedded")).toBeTruthy();
    expect(screen.getByTestId("board").dataset.desktop).toBe("true");
    expect(screen.getByTestId("dialogs")).toBeTruthy();
    expect(screen.queryByRole("heading")).toBeNull();
    expect(useGarageWorkshopScreen).toHaveBeenCalledWith("B1");
  });

  it("nút Thêm xe và Làm mới gọi đúng hành động", () => {
    render(<GarageWorkshopProgressEmbedded />);
    fireEvent.click(screen.getByText("Thêm xe vào bảng"));
    fireEvent.click(screen.getByText("Làm mới"));
    expect(openAdd).toHaveBeenCalledTimes(1);
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("mobile: board nhận isDesktop=false", () => {
    vi.mocked(useViewport).mockReturnValue({ isMobile: true } as never);
    render(<GarageWorkshopProgressEmbedded />);
    expect(screen.getByTestId("board").dataset.desktop).toBe("false");
  });
});
