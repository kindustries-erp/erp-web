import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  V2PageTabsContext,
  V2TabPanel,
} from "@/v2/shared/components/molecules/v2-tab-panel";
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
    fireEvent.click(screen.getByRole("button", { name: "Làm mới" }));
    expect(openAdd).toHaveBeenCalledTimes(1);
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("dropdown chia nhóm Tra cứu / Thao tác mở được Xuất Excel, Sơ đồ quy trình, Đồng bộ", () => {
    const onOpenExport = vi.fn();
    const onOpenSync = vi.fn();
    const onOpenGuide = vi.fn();
    render(
      <GarageWorkshopProgressEmbedded
        canSync
        onOpenExport={onOpenExport}
        onOpenSync={onOpenSync}
        onOpenGuide={onOpenGuide}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Thao tác khác" }));
    expect(screen.getByText("Tra cứu")).toBeTruthy();
    expect(screen.getByText("Thao tác")).toBeTruthy();
    fireEvent.click(screen.getByText("Xuất Excel"));
    expect(onOpenExport).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Thao tác khác" }));
    fireEvent.click(screen.getByText("Sơ đồ quy trình"));
    expect(onOpenGuide).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Thao tác khác" }));
    fireEvent.click(screen.getByText("Đồng bộ"));
    expect(onOpenSync).toHaveBeenCalledTimes(1);
  });

  it("mobile: board nhận isDesktop=false", () => {
    vi.mocked(useViewport).mockReturnValue({ isMobile: true } as never);
    render(<GarageWorkshopProgressEmbedded />);
    expect(screen.getByTestId("board").dataset.desktop).toBe("false");
  });

  it("portal cụm lọc và nút thao tác lên slot header khi nằm trong V2TabPanel", () => {
    const slot = document.createElement("div");
    slot.dataset.toolbarSlot = "workshop";
    document.body.appendChild(slot);
    try {
      render(
        <V2PageTabsContext.Provider
          value={{ activeTab: "workshop", slots: { workshop: slot } }}
        >
          <V2TabPanel tabKey="workshop">
            <GarageWorkshopProgressEmbedded />
          </V2TabPanel>
        </V2PageTabsContext.Provider>,
      );
      expect(within(slot).getByText("Thêm xe vào bảng")).toBeTruthy();
      expect(
        within(slot).getByRole("button", { name: "Làm mới" }),
      ).toBeTruthy();
      expect(within(slot).getByDisplayValue("51A")).toBeTruthy();
    } finally {
      slot.remove();
    }
  });
});
