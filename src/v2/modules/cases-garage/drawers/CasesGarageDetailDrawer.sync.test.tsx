import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { caseItem } from "@/v2/core/cases-garage/components/garage-cases-table/mocks/garageCaseColumns.fixture";
import type { GarageCaseDetail } from "@/v2/core/cases-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { casesApi } from "../api/casesApi";
import { caseSyncApi } from "../api/caseSyncApi";
import { GarageCaseDrawerTab } from "../hooks/useGarageCaseOpenParam";
import { CasesGarageDetailDrawer as GarageCaseDetailDrawer } from "./CasesGarageDetailDrawer";
import "../garageCasesPage.locale";

const pending = () => new Promise<never>(() => undefined);

// Mặc định KGara đã ngừng; bật lại trong test để giữ phần kiểm code đồng bộ còn giữ lại.
const kgara = vi.hoisted(() => ({ uiEnabled: true }));
vi.mock("@/v2/shared/constants", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/v2/shared/constants")>()),
  get KGARA_SYNC_UI_ENABLED() {
    return kgara.uiEnabled;
  },
}));

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: vi.fn(),
}));
vi.mock("../api/casesApi", () => ({
  casesApi: {
    detail: vi.fn(),
    customerCases: vi.fn(),
    columnOptions: vi.fn(),
    configOptions: vi.fn(),
    updateConfig: vi.fn(),
  },
}));
vi.mock("../api/caseFinancialsApi", () => ({
  caseFinancialsApi: {
    settlements: vi.fn(),
    linkedInvoices: vi.fn(),
    grossProfit: vi.fn(),
    summary: vi.fn(),
    traceabilityGraph: vi.fn(),
  },
}));
vi.mock("../api/caseSyncApi", () => ({
  caseSyncApi: { syncCase: vi.fn(), status: vi.fn() },
}));

const SYNC = /Đồng bộ chi tiết từ KGara|Sync details from KGara/;

const renderDrawer = (record: Partial<GarageCaseDetail> = {}) => {
  vi.mocked(casesApi.detail).mockResolvedValue({
    ...caseItem({
      id: "case-1",
      origin: "KGARA_SYNC",
      externalId: "EXT-1",
    }),
    customAttributes: {},
    quoteDetail: null,
    ...record,
  });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <GarageCaseDetailDrawer
        caseId="case-1"
        openTab={GarageCaseDrawerTab.DETAIL}
        onClose={vi.fn()}
      />
    </QueryClientProvider>,
  );
};

const syncButton = () => screen.findByRole("button", { name: SYNC });

describe("GarageCaseDetailDrawer: đồng bộ một phiếu", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    kgara.uiEnabled = true;
    vi.mocked(useV2HasPermission).mockReturnValue(true);
    // Các khối khác không liên quan: để ở trạng thái đang tải.
    vi.mocked(casesApi.customerCases).mockImplementation(pending);
    vi.mocked(casesApi.configOptions).mockImplementation(pending);
  });

  it("gọi API đúng phiếu rồi tải lại dữ liệu phiếu", async () => {
    vi.mocked(caseSyncApi.syncCase).mockResolvedValue({} as never);
    renderDrawer();

    const button = await syncButton();
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);

    await waitFor(() =>
      expect(caseSyncApi.syncCase).toHaveBeenCalledWith("case-1"),
    );
    await waitFor(() => expect(casesApi.detail).toHaveBeenCalledTimes(2));
  });

  it("phiếu tạo trên ERP thì ẩn nút", async () => {
    renderDrawer({ origin: "NATIVE", externalId: null });
    await screen.findAllByText(/PDV/);
    expect(screen.queryByRole("button", { name: SYNC })).toBeNull();
  });

  it("không có quyền tạo thì không có nút", async () => {
    vi.mocked(useV2HasPermission).mockImplementation(
      (permission) =>
        !Array.isArray(permission) && permission?.action !== "create",
    );
    renderDrawer();
    // Chờ phiếu hiện lên rồi mới kết luận không có nút.
    await screen.findAllByText(/PDV/);
    expect(screen.queryByRole("button", { name: SYNC })).toBeNull();
  });

  it("KGara đã ngừng: phiếu KGara cũng không có nút đồng bộ", async () => {
    kgara.uiEnabled = false;
    renderDrawer();
    await screen.findAllByText(/PDV/);
    expect(screen.queryByRole("button", { name: SYNC })).toBeNull();
    expect(caseSyncApi.syncCase).not.toHaveBeenCalled();
  });

  it("KGara TK1 ngừng nhưng phiếu TK2 (OJ) vẫn có nút khi API bật OJ", async () => {
    kgara.uiEnabled = false;
    vi.mocked(caseSyncApi.status).mockResolvedValue({
      enabledAccounts: ["OJ"],
    } as never);
    vi.mocked(caseSyncApi.syncCase).mockResolvedValue({} as never);
    renderDrawer({ accountKey: "OJ" });
    const button = await syncButton();
    await waitFor(() => expect(button).toBeEnabled());
    fireEvent.click(button);
    await waitFor(() =>
      expect(caseSyncApi.syncCase).toHaveBeenCalledWith("case-1"),
    );
  });

  it("API chưa bật OJ thì phiếu TK2 cũng không có nút", async () => {
    kgara.uiEnabled = false;
    vi.mocked(caseSyncApi.status).mockResolvedValue({
      enabledAccounts: [],
    } as never);
    renderDrawer({ accountKey: "OJ" });
    await screen.findAllByText(/PDV/);
    await waitFor(() => expect(caseSyncApi.status).toHaveBeenCalled());
    expect(screen.queryByRole("button", { name: SYNC })).toBeNull();
  });
});
