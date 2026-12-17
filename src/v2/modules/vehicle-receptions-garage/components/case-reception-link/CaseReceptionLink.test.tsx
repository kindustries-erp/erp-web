import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReceptionStatus } from "@/v2/core/vehicle-receptions";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { vehicleReceptionsGarageApi as api } from "../../api/vehicleReceptionsGarageApi";
import { CaseReceptionLink } from "./CaseReceptionLink";

const active = receptionDetail({
  id: "r1",
  receptionNo: "TN-1",
  status: ReceptionStatus.RECEIVED,
});
const cancelled = receptionDetail({
  id: "r0",
  receptionNo: "TN-0",
  status: ReceptionStatus.CANCELLED,
});

const renderLink = (editing = false) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <CaseReceptionLink caseId="k1" editing={editing} />
    </QueryClientProvider>,
  );

describe("CaseReceptionLink", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState(null, "", "/cases-garage?tab=cases&open=k1");
  });

  it("hiện phiếu chưa hủy kèm trạng thái; bấm thì đóng phiếu dịch vụ và mở phiếu tiếp nhận", async () => {
    vi.spyOn(api, "listByCase").mockResolvedValue([cancelled, active]);
    renderLink();
    fireEvent.click(await screen.findByRole("button", { name: "TN-1" }));
    expect(screen.getByTestId("reception-status-RECEIVED")).toBeInTheDocument();
    const params = new URLSearchParams(window.location.search);
    expect(params.get("reception")).toBe("r1");
    expect(params.has("open")).toBe(false);
    expect(params.get("tab")).toBe("cases");
  });

  it("đang sửa phiếu dịch vụ: chỉ hiện số, không cho chuyển", async () => {
    vi.spyOn(api, "listByCase").mockResolvedValue([active]);
    renderLink(true);
    expect(await screen.findByText("TN-1")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "TN-1" })).toBeNull();
  });

  it("ở trang khác thì chuyển sang trang Hoạt động garage", async () => {
    window.history.replaceState(null, "", "/cashflow-garage");
    vi.spyOn(api, "listByCase").mockResolvedValue([active]);
    renderLink();
    fireEvent.click(await screen.findByRole("button", { name: "TN-1" }));
    expect(window.location.pathname).toBe("/cases-garage");
    expect(window.location.search).toContain("reception=r1");
  });

  it("đang tải thì hiện khung chờ, không hiện gạch", () => {
    vi.spyOn(api, "listByCase").mockReturnValue(new Promise(() => {}));
    renderLink();
    expect(
      screen.getByTestId("case-reception-link-loading"),
    ).toBeInTheDocument();
    expect(screen.queryByText("—")).toBeNull();
  });

  it("chưa gắn thì hiện gạch, lỗi tải thì báo", async () => {
    const spy = vi.spyOn(api, "listByCase").mockResolvedValue([cancelled]);
    const { unmount } = renderLink();
    expect(await screen.findByText("—")).toBeInTheDocument();
    unmount();
    spy.mockRejectedValue(new Error("x"));
    renderLink();
    expect(
      await screen.findByText("Không tải được phiếu tiếp nhận"),
    ).toBeInTheDocument();
  });
});
