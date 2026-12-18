import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useGarageCasesHeader } from "./useGarageCasesHeader";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: vi.fn(),
}));
vi.mock("../drawers/GarageExportDrawer", () => ({
  GarageExportDrawer: () => <div data-testid="export-drawer" />,
}));
vi.mock("../drawers/GarageCaseReconciliationDrawer", () => ({
  GarageCaseReconciliationDrawer: () => null,
}));

const Guide = () => null;

function Harness({ guide }: { guide?: boolean }) {
  const header = useGarageCasesHeader({
    WorkflowGuide: guide ? Guide : undefined,
    getTableParams: () => ({}) as never,
  });
  return (
    <>
      {header.actions}
      {header.overlays}
    </>
  );
}

describe("useGarageCasesHeader", () => {
  beforeEach(() => vi.mocked(useV2HasPermission).mockReturnValue(true));

  it("nút chính là Xuất Excel, bấm mở drawer xuất", () => {
    render(<Harness guide />);
    const main = screen.getByTestId("cases-garage-overview-actions");
    expect(main.textContent).toContain("Xuất Excel");
    expect(
      screen.getByTestId("cases-garage-overview-actions-menu"),
    ).toBeTruthy();
    fireEvent.click(main);
    expect(screen.getByTestId("export-drawer")).toBeTruthy();
  });

  it("không quyền đối chiếu và không có sơ đồ thì không có nút menu", () => {
    vi.mocked(useV2HasPermission).mockReturnValue(false);
    render(<Harness />);
    expect(screen.getByTestId("cases-garage-overview-actions")).toBeTruthy();
    expect(
      screen.queryByTestId("cases-garage-overview-actions-menu"),
    ).toBeNull();
  });
});
