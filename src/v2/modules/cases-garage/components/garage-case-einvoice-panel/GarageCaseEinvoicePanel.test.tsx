import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from "@testing-library/react";
import { GarageCaseEinvoiceRole } from "@/v2/core/cases-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  useCaseEinvoiceDraftMutations,
  useCaseEinvoiceDraftsQuery,
} from "../../api/queries/useCaseEinvoiceDrafts";
import { GarageCaseEinvoicePanel } from "./GarageCaseEinvoicePanel";
import { showEinvoicePdf } from "./garageCaseEinvoicePdf";
import { useEinvoiceModalSize } from "./useEinvoiceModalSize";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: vi.fn(),
}));
vi.mock("../../api/queries/useCaseEinvoiceDrafts", () => ({
  useCaseEinvoiceDraftsQuery: vi.fn(),
  useCaseEinvoiceDraftMutations: vi.fn(),
}));
vi.mock("./garageCaseEinvoicePdf", () => ({
  openPendingPdfTab: vi.fn(() => null),
  showEinvoicePdf: vi.fn(),
}));

const can = vi.mocked(useV2HasPermission);
const list = vi.mocked(useCaseEinvoiceDraftsQuery);
const mutations = vi.mocked(useCaseEinvoiceDraftMutations);
type Pending = ReturnType<typeof useCaseEinvoiceDraftMutations>["pending"];
const IDLE: Pending = {
  create: undefined,
  preview: undefined,
  pdf: undefined,
  refresh: undefined,
  replace: undefined,
};
const actions = {
  create: vi.fn(),
  preview: vi.fn(),
  pdf: vi.fn(),
  refresh: vi.fn(),
  replace: vi.fn(),
  isBusy: false,
  pending: { ...IDLE },
};
type Callbacks = NonNullable<
  Parameters<typeof useCaseEinvoiceDraftMutations>[1]
>;
let callbacks: Callbacks = {};

const summary = {
  buyerName: "Bảo hiểm DBV",
  buyerTaxCode: "0102737963-038",
  buyerAddress: "Bạch Đằng 2",
  lineCount: 3,
  deductionAmount: 500_000,
  amountBeforeTax: 1_300_000,
  taxAmount: 104_000,
  totalAmountWithTax: 1_404_000,
};
const customerProposal = {
  buyerRole: "CUSTOMER",
  caseAmount: 540_000,
  error: null as string | null,
  summary: {
    ...summary,
    buyerName: "Chị Sương",
    buyerTaxCode: null,
    lineCount: 1,
    deductionAmount: 0,
    amountBeforeTax: 500_000,
    taxAmount: 40_000,
    totalAmountWithTax: 540_000,
  } as object | null,
};

const draft = {
  id: "d1",
  buyerRole: "INSURER",
  status: "SENT",
  transactionUuid: "GR-PDV-1-BH1-abc123",
  totalAmountWithTax: 3_942_000,
  invoiceNo: null,
  errorMessage: null,
  summary,
};
const setData = (
  items: unknown[],
  availableRoles: string[],
  blockedReason: string | null = null,
  proposals: unknown[] = [customerProposal],
) =>
  list.mockReturnValue({
    isSuccess: true,
    isPending: false,
    isError: false,
    data: {
      items,
      extraData: {
        availableRoles,
        blockedReason,
        proposals,
        portalUrl: "https://sinvoice",
      },
    },
  } as never);

beforeEach(() => {
  can.mockReturnValue(true);
  Object.values(actions).forEach(
    (fn) => typeof fn === "function" && fn.mockReset(),
  );
  mutations.mockImplementation((_id, cb) => {
    callbacks = cb ?? {};
    return actions;
  });
  useV2ToastStore.setState({ toasts: [] });
});

describe("GarageCaseEinvoicePanel", () => {
  it("bên chưa có nháp: xác nhận rồi mới tạo; bên đã có nháp: xem PDF, cập nhật", () => {
    setData([draft], ["CUSTOMER"]);
    render(<GarageCaseEinvoicePanel caseId="c1" />);

    const insurer = within(screen.getByTestId("einvoice-row-INSURER"));
    expect(insurer.getByText("Đã tạo nháp")).toBeTruthy();
    expect(insurer.queryByText("Tạo nháp")).toBeNull();
    expect(insurer.getByText("Bảo hiểm DBV")).toBeTruthy();
    expect(insurer.getByText(/MST 0102737963-038 · Bạch Đằng 2/)).toBeTruthy();
    expect(insurer.getByText(/1\.404\.000/)).toBeTruthy();
    expect(insurer.getByText(/3 dòng dịch vụ, đã giảm trừ/)).toBeTruthy();
    expect(insurer.getByText("Mở SInvoice")).toBeTruthy();
    fireEvent.click(insurer.getByText("Xem PDF"));
    expect(actions.pdf).toHaveBeenCalledWith("d1");
    fireEvent.click(insurer.getByText("Kiểm tra trạng thái"));
    expect(actions.refresh).toHaveBeenCalledWith("d1");

    const customer = within(screen.getByTestId("einvoice-row-CUSTOMER"));
    fireEvent.click(customer.getByText("Xem trước"));
    expect(actions.preview).toHaveBeenCalledWith("CUSTOMER");
    fireEvent.click(customer.getByText("Tạo nháp"));
    expect(actions.create).not.toHaveBeenCalled();
    expect(screen.getByText(/540\.000.*cho Chị Sương/)).toBeTruthy();
    fireEvent.click(
      screen.getAllByRole("button", { name: "Tạo nháp" }).slice(-1)[0],
    );
    expect(actions.create).toHaveBeenCalledWith("CUSTOMER");
  });

  it("Mở SInvoice: có editUrl thì mở thẳng nháp, chưa có thì mở danh sách", () => {
    const href = () =>
      screen.getByText("Mở SInvoice").closest("a")?.getAttribute("href");
    const portalUrl = "https://sinvoice/invoice-draft";
    const editUrl = "https://sinvoice/1037317291/invoice-draft-update";
    setData([{ ...draft, portalUrl, editUrl }], []);
    const { unmount } = render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect(href()).toBe(editUrl);
    unmount();
    setData([{ ...draft, portalUrl, editUrl: null }], []);
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect(href()).toBe(portalUrl);
  });

  it("cập nhật nháp: hướng dẫn xóa, chưa xóa thì báo lỗi trong hộp, xong thì đóng", () => {
    const portalUrl = "https://sinvoice/invoice-draft?taxCode.equals=01";
    const editUrl = "https://sinvoice/1/invoice-draft-update";
    const changed = { ...draft, hasChanges: true, portalUrl, editUrl };
    setData([changed], ["INSURER"], null, [
      {
        buyerRole: "INSURER",
        caseAmount: 1_512_000,
        error: null,
        summary: { ...summary, totalAmountWithTax: 1_512_000 },
      },
    ]);
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect(screen.getByText(/Phiếu đã thay đổi/)).toBeTruthy();
    fireEvent.click(screen.getByText("Cập nhật hóa đơn nháp"));
    expect(actions.replace).not.toHaveBeenCalled();

    const modal = within(screen.getByTestId("einvoice-replace-modal"));
    expect(modal.getByText(/3\.942\.000.*1\.512\.000/)).toBeTruthy();
    expect(modal.getByText(/GR-PDV-1-BH1-abc123/)).toBeTruthy();
    expect(
      modal
        .getByText("Mở nháp trên SInvoice")
        .closest("a")
        ?.getAttribute("href"),
    ).toBe(editUrl);

    fireEvent.click(screen.getByText("Đã xóa, tạo nháp mới"));
    const [id, options] = actions.replace.mock.calls[0];
    expect(id).toBe("d1");
    act(() => options.onError(new Error("Nháp cũ vẫn còn")));
    expect(modal.getByRole("alert")).toBeTruthy();
    act(() => options.onSuccess({ created: true, draft }));
    expect(screen.queryByTestId("einvoice-replace-modal")).toBeNull();
    expect(useV2ToastStore.getState().toasts.slice(-1)[0]?.title).toMatch(
      /nháp mới/,
    );
  });

  it("đã phát hành hoặc phiếu không đổi: không cảnh báo; phát hành thì không có nút cập nhật", () => {
    setData(
      [{ ...draft, status: "ISSUED", invoiceNo: "C26TWK1", hasChanges: null }],
      [],
    );
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect(screen.queryByText("Cập nhật hóa đơn nháp")).toBeNull();
    expect(screen.queryByText(/Phiếu đã thay đổi/)).toBeNull();
  });

  it("nháp lỗi: hiện lý do và nút Tạo lại", () => {
    setData(
      [
        {
          ...draft,
          buyerRole: "CUSTOMER",
          status: "FAILED",
          errorMessage: "Sai MST",
        },
      ],
      ["CUSTOMER"],
    );
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect(screen.getByRole("alert").textContent).toContain("Sai MST");
    expect(screen.getByText("Tạo lại")).toBeTruthy();
  });

  it("không quyền sửa: khóa Tạo nháp, vẫn xem trước được", () => {
    can.mockReturnValue(false);
    setData([], ["CUSTOMER"]);
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect((screen.getByText("Tạo nháp") as HTMLButtonElement).disabled).toBe(
      true,
    );
    expect((screen.getByText("Xem trước") as HTMLButtonElement).disabled).toBe(
      false,
    );
  });

  it("hideTitle: ẩn tiêu đề; chưa có nháp thì chưa hiện link SInvoice", () => {
    setData([], ["CUSTOMER"]);
    render(<GarageCaseEinvoicePanel caseId="c1" hideTitle />);
    expect(screen.queryByText("Hóa đơn nháp Viettel")).toBeNull();
    expect(screen.queryByText("Mở SInvoice")).toBeNull();
  });

  it("cỡ hộp: hai bên thì rộng, một bên hoặc chưa tải xong thì vừa", () => {
    const size = () =>
      renderHook(() => useEinvoiceModalSize("c1")).result.current;
    setData([draft], ["CUSTOMER"]);
    expect(size()).toBe("2xl");
    setData([], ["CUSTOMER"]);
    expect(size()).toBe("lg");
    list.mockReturnValue({ isPending: true } as never);
    expect(size()).toBe("lg");
  });

  it("đang tải: hiện khung chờ, không hiện câu báo trống", () => {
    list.mockReturnValue({ isPending: true, isSuccess: false } as never);
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect(screen.getByTestId("einvoice-loading")).toBeTruthy();
    expect(screen.queryByText(/không có phần tiền/)).toBeNull();
  });

  it("thiếu dữ liệu: hiện lý do và khóa cả Xem trước lẫn Tạo nháp", () => {
    setData([], ["CUSTOMER"], null, [
      { ...customerProposal, summary: null, error: "Thiếu địa chỉ" },
    ]);
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect(screen.getByRole("alert").textContent).toContain("Thiếu địa chỉ");
    for (const name of ["Xem trước", "Tạo nháp"])
      expect(
        (screen.getByRole("button", { name }) as HTMLButtonElement).disabled,
      ).toBe(true);
  });

  it("hóa đơn cao hơn phiếu vì cộng VAT: cảnh báo số chênh", () => {
    setData([], ["CUSTOMER"], null, [
      { ...customerProposal, caseAmount: 500_000 },
    ]);
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect(screen.getByText(/Cao hơn số phải thu.*40\.000/)).toBeTruthy();
  });

  it("đang xem trước: chỉ nút vừa bấm quay", () => {
    actions.pending = { ...IDLE, preview: GarageCaseEinvoiceRole.CUSTOMER };
    setData([], ["CUSTOMER"]);
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    const busy = (name: string) =>
      screen.getByRole("button", { name }).getAttribute("aria-busy");
    expect(busy("Xem trước")).toBe("true");
    expect(busy("Tạo nháp")).toBe("false");
    actions.pending = { ...IDLE };
  });

  it("không bên nào: báo không có phần tiền", () => {
    setData([], []);
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect(screen.getByText(/không có phần tiền/)).toBeTruthy();
  });

  it("phiếu bị chặn: hiện lý do backend trả thay cho câu mặc định", () => {
    setData([], [], "Hãy bật lên rồi mới xuất hóa đơn.");
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect(screen.getByText(/Hãy bật lên/)).toBeTruthy();
    expect(screen.queryByText(/không có phần tiền/)).toBeNull();
  });

  it("callback: tạo xong báo toast, PDF về thì hiện, lỗi báo toast", () => {
    setData([], ["CUSTOMER"]);
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    act(() => callbacks.onCreated?.({ created: false, draft: draft as never }));
    expect(useV2ToastStore.getState().toasts.slice(-1)[0]?.title).toMatch(
      /nháp cũ/,
    );
    act(() => callbacks.onPdf?.({ fileName: "a.pdf", base64: "JVBER" }));
    expect(showEinvoicePdf).toHaveBeenCalled();
    act(() => callbacks.onError?.(new Error("x")));
    expect(useV2ToastStore.getState().toasts.slice(-1)[0]?.variant).toBe(
      "destructive",
    );
  });
});
