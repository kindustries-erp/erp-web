import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import "@/v2/core/cases-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  useCaseEinvoiceDraftMutations,
  useCaseEinvoiceDraftsQuery,
} from "../../api/queries/useCaseEinvoiceDrafts";
import { GarageCaseEinvoicePanel } from "./GarageCaseEinvoicePanel";
import { showEinvoicePdf } from "./garageCaseEinvoicePdf";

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
const actions = {
  create: vi.fn(),
  preview: vi.fn(),
  pdf: vi.fn(),
  refresh: vi.fn(),
  isBusy: false,
};
type Callbacks = NonNullable<
  Parameters<typeof useCaseEinvoiceDraftMutations>[1]
>;
let callbacks: Callbacks = {};

const draft = {
  id: "d1",
  buyerRole: "INSURER",
  status: "SENT",
  transactionUuid: "GR-PDV-1-BH1-abc123",
  totalAmountWithTax: 3_942_000,
  invoiceNo: null,
  errorMessage: null,
};
const setData = (items: unknown[], availableRoles: string[]) =>
  list.mockReturnValue({
    isSuccess: true,
    isError: false,
    data: {
      items,
      extraData: { availableRoles, portalUrl: "https://sinvoice" },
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
    fireEvent.click(insurer.getByText("Xem PDF"));
    expect(actions.pdf).toHaveBeenCalledWith("d1");
    fireEvent.click(insurer.getByText("Cập nhật trạng thái"));
    expect(actions.refresh).toHaveBeenCalledWith("d1");

    const customer = within(screen.getByTestId("einvoice-row-CUSTOMER"));
    fireEvent.click(customer.getByText("Xem trước"));
    expect(actions.preview).toHaveBeenCalledWith("CUSTOMER");
    fireEvent.click(customer.getByText("Tạo nháp"));
    expect(actions.create).not.toHaveBeenCalled();
    fireEvent.click(
      screen.getAllByRole("button", { name: "Tạo nháp" }).slice(-1)[0],
    );
    expect(actions.create).toHaveBeenCalledWith("CUSTOMER");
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
    expect(screen.getByRole("alert").textContent).toBe("Sai MST");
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

  it("hideTitle: ẩn tiêu đề, vẫn có link SInvoice", () => {
    setData([], ["CUSTOMER"]);
    render(<GarageCaseEinvoicePanel caseId="c1" hideTitle />);
    expect(screen.queryByText("Hóa đơn nháp Viettel")).toBeNull();
    expect(screen.getByText("Mở SInvoice")).toBeTruthy();
  });

  it("không bên nào: báo không có phần tiền", () => {
    setData([], []);
    render(<GarageCaseEinvoicePanel caseId="c1" />);
    expect(screen.getByText(/không có phần tiền/)).toBeTruthy();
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
