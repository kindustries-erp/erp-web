import { act, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { useReceptionQuickPrintStore } from "../../hooks/useReceptionQuickPrintStore";
import { ReceptionQuickPrint } from "./ReceptionQuickPrint";

const printFn = vi.fn();
let afterPrint: (() => void) | undefined;
vi.mock("react-to-print", () => ({
  useReactToPrint: (opts: { onAfterPrint?: () => void }) => {
    afterPrint = opts.onAfterPrint;
    return printFn;
  },
}));
const detail = receptionDetail({ id: "r1" });
vi.mock("../../api", () => ({
  useReceptionDetailQuery: (id: string | null) => ({
    data: id ? detail : undefined,
    isError: false,
    error: null,
  }),
  useReceptionPhotoSrcs: () => ({ p1: "blob:1" }),
}));
vi.mock("@/v2/modules/company-profile-management", () => ({
  useV2CompanyProfile: () => ({
    data: { companyName: "Garage Demo", logo: null },
  }),
  resolveDocumentLogoUrl: () => undefined,
}));

describe("ReceptionQuickPrint", () => {
  beforeEach(() => {
    printFn.mockReset();
    useReceptionQuickPrintStore.getState().clear();
  });

  it("không có yêu cầu thì không dựng bản in", () => {
    render(<ReceptionQuickPrint />);
    expect(
      screen.queryByTestId("reception-print-sheet"),
    ).not.toBeInTheDocument();
  });

  it("bấm In ở dòng: dựng bản in ẩn, mở hộp thoại in, in xong thì xóa yêu cầu", async () => {
    render(<ReceptionQuickPrint />);
    act(() => useReceptionQuickPrintStore.getState().request("r1"));
    expect(screen.getByTestId("reception-print-sheet")).toBeInTheDocument();
    await waitFor(() => expect(printFn).toHaveBeenCalledTimes(1));
    act(() => afterPrint?.());
    expect(useReceptionQuickPrintStore.getState().id).toBeNull();
  });
});
