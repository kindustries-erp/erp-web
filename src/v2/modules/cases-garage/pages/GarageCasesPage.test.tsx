import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useV2SelectionSummaryStore } from "@/v2/shared/stores/useV2SelectionSummaryStore";
import { caseItem } from "@/v2/core/cases-garage/components/garage-cases-table/mocks/garageCaseColumns.fixture";
import { answerCase } from "@/v2/core/cases-garage/components/garage-case-question-chat/garageCaseQuestion.fixtures";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import { casesApi } from "../api/casesApi";
import { caseQuestionApi } from "../api/caseQuestionApi";
import { caseSyncApi } from "../api/caseSyncApi";
import { buildCaseDefaultFilter } from "../domain/caseDefaultFilter";
import { GarageCasesPage, type GarageCasesPageProps } from "./GarageCasesPage";
import "../garageCasesPage.locale";

vi.mock("../api/caseSyncApi", () => ({
  caseSyncApi: {
    status: vi.fn(),
    startAll: vi.fn(),
    syncCase: vi.fn(),
  },
}));

vi.mock("../api/casesApi", () => ({
  casesApi: {
    list: vi.fn(),
    configOptions: vi.fn(),
    columnOptions: vi.fn(),
    updateConfig: vi.fn(),
    detail: vi.fn().mockResolvedValue(null),
  },
}));
vi.mock("../api/caseQuestionApi", () => ({
  caseQuestionApi: { ask: vi.fn() },
}));
const debtAsk = vi.hoisted(() => vi.fn());
vi.mock("@/v2/modules/debts-garage", () => ({
  debtDiagnosisApi: { ask: debtAsk },
  voucherDrawerStateFromBankLine: vi.fn(),
}));
vi.mock("../api/casesDashboardApi", () => ({
  casesDashboardApi: {
    stats: vi.fn().mockResolvedValue({}),
  },
}));
const permission = vi.hoisted(() => ({
  allowed: true,
  /** Tài nguyên bị từ chối riêng, ví dụ `garage_workshop`. */
  denied: [] as string[],
  /** Hành động bị từ chối riêng, ví dụ `create`. */
  deniedActions: [] as string[],
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: (p: { collection: string; action?: string }) =>
    permission.allowed &&
    !permission.denied.includes(p.collection) &&
    !(p.action && permission.deniedActions.includes(p.action)),
}));
// Không mock thì truy vấn số liệu tab gọi HTTP thật, treo và khóa nút Làm mới.
vi.mock("./useGarageCasesTabStats", () => ({
  useGarageCasesTabStats: () => undefined,
}));
vi.mock("./GarageWorkshopProgressPage.embedded", () => ({
  GarageWorkshopProgressEmbedded: ({ branchId }: { branchId?: string }) => (
    <div data-testid="workshop-tab" data-branch={branchId ?? ""} />
  ),
}));
vi.mock("../drawers/GarageExportDrawer", () => ({
  GarageExportDrawer: ({
    defaultKind,
    tableParams,
  }: {
    defaultKind?: string;
    tableParams?: object;
  }) => (
    <button
      data-testid="export-drawer"
      data-kind={defaultKind ?? ""}
      value={JSON.stringify(tableParams ?? {})}
    />
  ),
}));
vi.mock("./CasesDashboardGaragePage", () => ({
  CasesDashboardGaragePage: ({ embedded }: { embedded?: boolean }) => (
    <div data-testid="dashboard" data-embedded={String(embedded)} />
  ),
}));

vi.mock("../drawers/CasesGarageDetailDrawer", () => ({
  CasesGarageDetailDrawer: ({
    caseId,
    onClose,
  }: {
    caseId: string;
    onClose: () => void;
  }) => <button data-testid="case-drawer" onClick={onClose} value={caseId} />,
}));

const renderAt = (
  url: string,
  WorkflowGuide?: GarageCasesPageProps["WorkflowGuide"],
) => {
  window.history.replaceState(null, "", url);
  return render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageCasesPage WorkflowGuide={WorkflowGuide} />
    </QueryClientProvider>,
  );
};

describe("trang phiếu dịch vụ garage V2", () => {
  beforeEach(() => {
    window.localStorage.clear();
    permission.allowed = true;
    permission.denied = [];
    permission.deniedActions = [];
    vi.mocked(caseSyncApi.status)
      .mockReset()
      .mockResolvedValue({ status: "idle", enabledAccounts: [] } as never);
    vi.mocked(casesApi.configOptions).mockResolvedValue({
      categories: [],
      attributeDefs: [],
    });
    vi.mocked(casesApi.list)
      .mockReset()
      .mockResolvedValue({
        items: [caseItem()],
        pagination: {
          page: 1,
          pageSize: 20,
          total: 1,
          totalPages: 1,
          next: null,
          previous: null,
        },
        summaries: {},
      });
  });

  it.each([
    ["có quyền xem công nợ thì kiểm tra công nợ dưới thẻ", [], 1],
    ["không có quyền thì chỉ hiện thẻ phiếu", ["garage_debts"], 0],
  ])("chat phiếu dịch vụ: %s", async (_name, denied, calls) => {
    permission.denied = denied;
    debtAsk.mockReset().mockResolvedValue({ type: "NOT_FOUND" });
    vi.mocked(caseQuestionApi.ask).mockResolvedValue({
      type: "CASE",
      case: answerCase({ status: "COMPLETED", outstandingAmount: 5 }),
    });
    renderAt("/cases-garage");
    fireEvent.click(
      await screen.findByRole("button", { name: "Hỏi về phiếu dịch vụ" }),
    );
    const input = screen.getByPlaceholderText(/Biển số, số phiếu/);
    fireEvent.change(input, { target: { value: "2612-0065" } });
    fireEvent.submit(input.closest("form")!);
    await screen.findByTestId("garage-case-question-card");
    await waitFor(() => expect(debtAsk).toHaveBeenCalledTimes(calls));
    fireEvent.click(screen.getByRole("button", { name: "Mở phiếu" }));
    expect(
      (await screen.findByTestId("case-drawer")).getAttribute("value"),
    ).toBe("c1");
  });

  it("mặc định mở Tổng quan, có nút Làm mới (ẩn ở tab khác) và bấm Làm mới invalidate dashboard", async () => {
    window.history.replaceState(null, "", "/cases-garage");
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const spy = vi.spyOn(qc, "invalidateQueries");
    render(
      <QueryClientProvider client={qc}>
        <GarageCasesPage />
      </QueryClientProvider>,
    );
    expect(screen.getByTestId("dashboard").dataset.embedded).toBe("true");
    expect(casesApi.list).not.toHaveBeenCalled();

    const reloadBtn = screen.getByTestId("cases-garage-overview-reload");
    expect(reloadBtn).toHaveAttribute("aria-label", "Làm mới");
    expect(reloadBtn.textContent).toBe("");
    await waitFor(() => expect(reloadBtn).not.toBeDisabled());
    fireEvent.click(reloadBtn);
    expect(spy).toHaveBeenCalledWith({ queryKey: ["cases-dashboard-garage"] });

    fireEvent.click(screen.getByText("Phiếu dịch vụ"));
    expect(screen.queryByTestId("cases-garage-overview-reload")).toBeNull();
  });

  it("?tab=workshop mở Tiến độ xưởng nhúng và truyền chi nhánh của shell", () => {
    window.history.replaceState(null, "", "/cases-garage?tab=workshop");
    render(
      <QueryClientProvider client={new QueryClient()}>
        <GarageCasesPage branchId="B1" />
      </QueryClientProvider>,
    );
    expect(screen.getByTestId("workshop-tab").dataset.branch).toBe("B1");
    expect(casesApi.list).not.toHaveBeenCalled();
  });

  it("thiếu quyền garage_workshop thì không có tab Tiến độ xưởng", () => {
    permission.denied = ["garage_workshop"];
    renderAt("/cases-garage");
    expect(screen.queryByText("Tiến độ xưởng")).toBeNull();
    expect(screen.getByText("Phiếu dịch vụ")).toBeTruthy();
  });

  it("chip Tổng quan đứng đầu, rồi theo đường đi của xe; phiếu OJ không có chip riêng", () => {
    renderAt("/cases-garage");
    const names = screen.getAllByRole("tab").map((el) => el.textContent ?? "");
    const at = (label: string) =>
      names.findIndex((name) => name.includes(label));
    expect(at("Tổng quan")).toBe(0);
    expect(at("Phiếu dịch vụ")).toBeGreaterThan(0);
    expect(at("Tiến độ xưởng")).toBeGreaterThan(at("Phiếu dịch vụ"));
    expect(names.some((name) => name.includes("OJ"))).toBe(false);
    // URL chưa có tab thì vẫn mở Tổng quan.
    expect(screen.getByTestId("dashboard")).toBeInTheDocument();
  });

  it("bộ chọn nguồn đổi giữa phiếu Garage và phiếu OJ, chip Phiếu dịch vụ vẫn sáng", async () => {
    renderAt("/cases-garage?tab=cases");
    await waitFor(() => expect(casesApi.list).toHaveBeenCalled());
    const pick = (name: string) =>
      within(
        screen.getAllByRole("tablist", { name: "Nguồn phiếu" })[0],
      ).getByRole("tab", { name });
    fireEvent.click(pick("OJ"));
    await waitFor(() =>
      expect(vi.mocked(casesApi.list).mock.lastCall![0]).toMatchObject({
        caseSource: "KGARA_OJ",
      }),
    );
    expect(window.location.search).toContain("tab=oj");
    const chip = screen
      .getAllByRole("tab")
      .find((el) => el.textContent?.includes("Phiếu dịch vụ"));
    expect(chip).toHaveAttribute("aria-selected", "true");
  });

  it("?tab=cases tải danh sách theo query trên URL, kèm khóa tổng của cột", async () => {
    renderAt(
      "/cases-garage?tab=cases&cases.page=2&cases.q=PDV&cases.sort=-caseDate",
    );
    await waitFor(() => expect(casesApi.list).toHaveBeenCalled());
    const params = vi.mocked(casesApi.list).mock.calls[0][0]!;
    expect(params).toMatchObject({ page: 2, search: "PDV", sort: "-caseDate" });
    expect(params.summary_keys?.split(",").sort()).toEqual(
      [
        "revenue",
        "cost",
        "profit",
        "totalAmountWithTax",
        "outstandingAmount",
        "costProgress",
        "remainingPayable",
        "customerReceivableAmount",
        "insurerReceivableAmount",
        "customerOutstandingAmount",
        "insurerOutstandingAmount",
        "partsAmount",
        "serviceAmount",
        "discountAmount",
        "preTaxAmount",
        "vatAmount",
      ].sort(),
    );
    expect(screen.queryByTestId("dashboard")).toBeNull();
    expect(
      screen.getByPlaceholderText(
        "Tìm số chứng từ, biển số, số khung, khách hàng, SĐT, số tiền…",
      ),
    ).toBeInTheDocument();
  });

  it("?tab=cases gửi caseSource=REGULAR (không lẫn phiếu Phiếu dịch vụ OJ)", async () => {
    renderAt("/cases-garage?tab=cases");
    await waitFor(() => expect(casesApi.list).toHaveBeenCalled());
    expect(vi.mocked(casesApi.list).mock.calls[0][0]).toMatchObject({
      caseSource: "REGULAR",
    });
  });

  it("?tab=cases mặc định lọc Kỳ là tháng này, ghim sẵn Kỳ và Trạng thái; đổi nhóm trạng thái vẫn giữ", async () => {
    renderAt("/cases-garage?tab=cases");
    await waitFor(() => expect(casesApi.list).toHaveBeenCalled());
    const { dateRanges } = buildCaseDefaultFilter();
    const defaults = {
      date_ranges: JSON.stringify(dateRanges),
      column_operators: undefined,
    };
    expect(vi.mocked(casesApi.list).mock.calls[0][0]).toMatchObject(defaults);
    expect(screen.getByTestId("pinned-filter-periodDate")).toHaveTextContent(
      /Tháng \d{2}\/\d{4}/,
    );
    expect(screen.getByTestId("pinned-filter-statusName")).toHaveAttribute(
      "data-active",
      "false",
    );

    act(() =>
      updateV2SearchParams((search) => search.set("cases.status", "completed")),
    );
    await waitFor(() =>
      expect(vi.mocked(casesApi.list).mock.lastCall![0]).toMatchObject({
        ...defaults,
        column_filters: '{"statusTab":["completed"]}',
      }),
    );
  });

  it("URL đã có query của bảng, hoặc tab OJ, thì không áp bộ lọc mặc định", async () => {
    const { unmount } = renderAt("/cases-garage?tab=cases&cases.q=PDV");
    await waitFor(() => expect(casesApi.list).toHaveBeenCalled());
    unmount();
    renderAt("/cases-garage?tab=oj");
    await waitFor(() =>
      expect(vi.mocked(casesApi.list).mock.lastCall![0]).toMatchObject({
        caseSource: "KGARA_OJ",
      }),
    );
    for (const [params] of vi.mocked(casesApi.list).mock.calls) {
      expect(params!.date_ranges).toBeUndefined();
      expect(params!.column_operators).toBeUndefined();
    }
  });

  it("?tab=oj chỉ tải phiếu TK2, không có Thêm phiếu, chưa bật TK2 thì không có nút đồng bộ", async () => {
    renderAt("/cases-garage?tab=oj&oj.q=GN");
    await waitFor(() => expect(casesApi.list).toHaveBeenCalled());
    expect(vi.mocked(casesApi.list).mock.calls[0][0]).toMatchObject({
      caseSource: "KGARA_OJ",
      search: "GN",
    });
    await waitFor(() => expect(caseSyncApi.status).toHaveBeenCalled());
    expect(screen.queryByText("Thêm phiếu dịch vụ")).toBeNull();
    expect(screen.queryByText("Đồng bộ phiếu OJ từ KGara")).toBeNull();
  });

  it("TK2 đang bật: tab Phiếu dịch vụ OJ có nút Đồng bộ phiếu OJ từ KGara", async () => {
    vi.mocked(caseSyncApi.status).mockResolvedValue({
      status: "idle",
      enabledAccounts: ["OJ"],
    } as never);
    renderAt("/cases-garage?tab=oj");
    expect(
      await screen.findByText("Đồng bộ phiếu OJ từ KGara"),
    ).toBeInTheDocument();
  });

  it("chọn nhiều phiếu đẩy tổng hợp subtotal lên store", async () => {
    useV2SelectionSummaryStore.setState({ owner: null, payload: null });
    renderAt("/cases-garage?tab=cases");
    await screen.findAllByText("PDV2611-0001");
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBeGreaterThanOrEqual(2);
    fireEvent.click(checkboxes[1]);
    await waitFor(() => {
      const payload = useV2SelectionSummaryStore.getState().payload;
      expect(payload?.count).toBe(1);
      expect(payload?.primaryKey).toBe("totalAmountWithTax");
    });
  });

  it("bấm số chứng từ ghi ?open= và giữ tab", async () => {
    renderAt("/cases-garage?tab=cases");
    const item = caseItem();
    await screen.findAllByText(item.caseCode);
    // Danh mục phân loại tải xong thì cột được dựng lại, nên lấy lại nút ở mỗi lần thử.
    await waitFor(() => {
      fireEvent.click(screen.getAllByText(item.caseCode)[0]);
      const search = new URLSearchParams(window.location.search);
      expect(search.get("open")).toBe(item.id);
      expect(search.get("tab")).toBe("cases");
    });
  });

  it("?open= mở drawer, đóng thì bỏ tham số", () => {
    renderAt(
      "/cases-garage?tab=overview&open=13761f5c-c721-47c7-8194-dc8f782a80b4&openMode=edit",
    );
    const drawer = screen.getByTestId("case-drawer") as HTMLButtonElement;
    expect(drawer.value).toBe("13761f5c-c721-47c7-8194-dc8f782a80b4");
    fireEvent.click(drawer);
    expect(screen.queryByTestId("case-drawer")).toBeNull();
    expect(window.location.search).toBe("?tab=overview");
  });

  it("?cases.status= lọc theo nhóm trạng thái", async () => {
    renderAt("/cases-garage?tab=cases&cases.status=completed");
    await waitFor(() => expect(casesApi.list).toHaveBeenCalled());
    expect(vi.mocked(casesApi.list).mock.calls[0][0]!.column_filters).toBe(
      '{"statusTab":["completed"]}',
    );
  });

  it("nút Sơ đồ quy trình ở tab Tổng quan nằm trong dropdown và mở/đóng được", () => {
    const Guide = ({ onClose }: { onClose: () => void }) => (
      <button data-testid="guide" onClick={onClose} />
    );
    renderAt("/cases-garage", Guide);
    expect(screen.queryByTestId("guide")).toBeNull();
    fireEvent.click(screen.getByTestId("cases-garage-overview-actions-menu"));
    fireEvent.click(screen.getByText(/Sơ đồ quy trình|Workflow guide/));
    fireEvent.click(screen.getByTestId("guide"));
    expect(screen.queryByTestId("guide")).toBeNull();
  });

  it("tab Tổng quan có nút chính Xuất Excel và không còn nút Đồng bộ", () => {
    renderAt("/cases-garage");
    expect(
      screen.queryByRole("button", { name: /^(Đồng bộ|Sync)$/ }),
    ).toBeNull();
    expect(
      screen.getByTestId("cases-garage-overview-actions").textContent,
    ).toMatch(/Xuất Excel|Export Excel/);
  });

  it("Xuất Excel trên ?tab=cases nằm trong dropdown nút hành động và nhận đúng bộ lọc", async () => {
    renderAt(
      "/cases-garage?tab=cases&cases.q=PDV&cases.sort=-caseDate&cases.status=completed",
    );
    await screen.findAllByText(caseItem().caseCode);
    expect(
      screen.queryByRole("button", { name: /^(Xuất Excel|Export Excel)$/ }),
    ).toBeNull();
    const casesToolbar = document.querySelector(
      '[data-toolbar-slot="cases"]',
    ) as HTMLElement;
    fireEvent.click(
      within(casesToolbar).getByRole("button", {
        name: /^(Thao tác khác|More actions)$/,
      }),
    );
    fireEvent.click(screen.getByText(/^(Xuất Excel|Export Excel)$/));
    const drawer = screen.getByTestId("export-drawer") as HTMLButtonElement;
    expect(JSON.parse(drawer.value)).toMatchObject({
      search: "PDV",
      sort: "-caseDate",
      column_filters: '{"statusTab":["completed"]}',
    });
  });
});
