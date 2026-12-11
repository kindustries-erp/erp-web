import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import "@/v2/modules/cases-garage/garageCasesPage.locale";
import type { GarageInvoicePickerProps } from "@/v2/core/cases-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  useCaseLinkedInvoicesQuery,
  useCaseSettlementsQuery,
  useCaseTraceabilityQuery,
} from "../../api/queries/useCaseDetailQueries";
import { useCaseLinkedInvoiceMutations } from "../../api/queries/useCaseLinkedInvoiceMutations";
import { GarageCaseLinkedDocsPanel } from "./GarageCaseLinkedDocsPanel";

type TraceProps = Record<string, unknown> & {
  graphData: { nodes: { id: string; unlinkLocked?: boolean }[] } | null;
  onAddLink?: (stage?: string, docType?: string) => void;
  onUnlinkNode?: (node: { id: string; docType: string }) => Promise<void>;
};
let trace: TraceProps;

vi.mock(
  "@/v2/shared/components/organisms/v2-document-traceability",
  async (importOriginal) => ({
    ...(await importOriginal<object>()),
    V2DocumentTraceability: (props: TraceProps) => {
      trace = props;
      return <div data-testid="trace" />;
    },
  }),
);
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: vi.fn(),
}));
vi.mock("../../api/queries/useCaseDetailQueries", () => ({
  useCaseTraceabilityQuery: vi.fn(),
  useCaseSettlementsQuery: vi.fn(),
  useCaseLinkedInvoicesQuery: vi.fn(),
}));
vi.mock("../../api/queries/useCaseLinkedInvoiceMutations", () => ({
  useCaseLinkedInvoiceMutations: vi.fn(),
}));

const can = vi.mocked(useV2HasPermission);
const mutationsHook = vi.mocked(useCaseLinkedInvoiceMutations);
const link = vi.fn();
const unlinkAsync = vi.fn();
type Callbacks = NonNullable<
  Parameters<typeof useCaseLinkedInvoiceMutations>[1]
>;
let callbacks: Callbacks = {};
const InvoicePicker = vi.fn((props: GarageInvoicePickerProps) =>
  props.open ? <div data-testid="picker" /> : null,
);
const picker = (): GarageInvoicePickerProps | undefined =>
  InvoicePicker.mock.lastCall?.[0];

const graph = {
  nodes: [
    { id: "c1", docType: "GARAGE_CASE" },
    { id: "i1", docType: "INVOICE" },
    { id: "b1", docType: "BANK_TXN" },
  ],
  edges: [],
};

const toasts = () => useV2ToastStore.getState().toasts.map((x) => x.title);

beforeEach(() => {
  InvoicePicker.mockClear();
  can.mockReturnValue(true);
  vi.mocked(useCaseTraceabilityQuery).mockReturnValue({
    data: graph,
    error: null,
  } as never);
  vi.mocked(useCaseSettlementsQuery).mockReturnValue({
    data: { items: [] },
  } as never);
  vi.mocked(useCaseLinkedInvoicesQuery).mockReturnValue({
    data: { items: [{ id: "l1", invoiceId: "i1" }] },
  } as never);
  link.mockReset();
  unlinkAsync.mockReset().mockResolvedValue(undefined);
  mutationsHook.mockImplementation((_id, cb) => {
    callbacks = cb ?? {};
    return { link, unlink: vi.fn(), unlinkAsync, isSaving: false };
  });
  useV2ToastStore.setState({ toasts: [] });
});

describe("GarageCaseLinkedDocsPanel", () => {
  it("chế độ xem mặc định: ẩn nút ghép/gỡ liên kết ngay cả khi có quyền", () => {
    render(
      <GarageCaseLinkedDocsPanel
        caseId="c1"
        onOpenDocument={vi.fn()}
        InvoicePicker={InvoicePicker}
      />,
    );
    expect(trace.editMode).toBe(false);
    expect(trace.onAddLink).toBeUndefined();
    expect(trace.onUnlinkNode).toBeUndefined();
    expect(picker()).toBeUndefined();
  });

  it("có quyền và đang chỉnh sửa: bật sửa, chỉ hóa đơn gỡ được, chỉ cho gắn hóa đơn", () => {
    render(
      <GarageCaseLinkedDocsPanel
        caseId="c1"
        editing
        onOpenDocument={vi.fn()}
        InvoicePicker={InvoicePicker}
      />,
    );
    expect(trace.editMode).toBe(true);
    expect(trace.allowedDocTypes).toEqual(["INVOICE"]);
    const locked = Object.fromEntries(
      trace.graphData!.nodes.map((n) => [n.id, Boolean(n.unlinkLocked)]),
    );
    expect(locked).toEqual({ c1: true, i1: false, b1: true });
    expect(picker()?.existingInvoiceIds).toEqual(["i1"]);
  });

  it("thêm hóa đơn: mở hộp chọn, chọn thì gắn đúng chiều và báo", () => {
    render(
      <GarageCaseLinkedDocsPanel
        caseId="c1"
        editing
        onOpenDocument={vi.fn()}
        InvoicePicker={InvoicePicker}
      />,
    );
    act(() => trace.onAddLink?.(undefined, "INVOICE"));
    expect(screen.getByTestId("picker")).toBeInTheDocument();
    act(() =>
      picker()?.onSelect({ id: "i2", invoiceNo: "0000123", direction: "IN" }),
    );
    expect(link).toHaveBeenCalledWith([{ invoiceId: "i2", linkType: "IN" }]);
    act(() =>
      callbacks.onLinked?.({
        created: [],
        skippedInvoiceIds: [],
        excludeFromDebt: null,
      }),
    );
    expect(toasts()).toContain("Đã gắn hóa đơn 0000123");
  });

  it("thêm khoản thu chi thì nhắc dùng phiếu thu chi, không mở hộp chọn", () => {
    render(
      <GarageCaseLinkedDocsPanel
        caseId="c1"
        editing
        onOpenDocument={vi.fn()}
        InvoicePicker={InvoicePicker}
      />,
    );
    act(() => trace.onAddLink?.("PAYMENT"));
    expect(screen.queryByTestId("picker")).not.toBeInTheDocument();
    expect(toasts()[0]).toMatch(/chỉ gắn được hóa đơn/);
  });

  it("gỡ hóa đơn theo id liên kết; node khác không gọi API", async () => {
    render(
      <GarageCaseLinkedDocsPanel
        caseId="c1"
        editing
        onOpenDocument={vi.fn()}
      />,
    );
    await act(() => trace.onUnlinkNode!({ id: "i1", docType: "INVOICE" }));
    expect(unlinkAsync).toHaveBeenCalledWith("l1");
    await act(() => trace.onUnlinkNode!({ id: "b1", docType: "BANK_TXN" }));
    expect(unlinkAsync).toHaveBeenCalledTimes(1);
  });

  it("gỡ lỗi thì không ném ra ngoài", async () => {
    unlinkAsync.mockRejectedValue(new Error("409"));
    render(
      <GarageCaseLinkedDocsPanel
        caseId="c1"
        editing
        onOpenDocument={vi.fn()}
      />,
    );
    await expect(
      trace.onUnlinkNode!({ id: "i1", docType: "INVOICE" }),
    ).resolves.toBeUndefined();
  });

  it("không có quyền hoặc không có hộp chọn: tắt sửa, không gắn", () => {
    can.mockReturnValue(false);
    const { rerender } = render(
      <GarageCaseLinkedDocsPanel
        caseId="c1"
        editing
        onOpenDocument={vi.fn()}
        InvoicePicker={InvoicePicker}
      />,
    );
    expect(trace.editMode).toBe(false);
    expect(trace.onAddLink).toBeUndefined();
    expect(trace.onUnlinkNode).toBeUndefined();
    expect(picker()).toBeUndefined();
    can.mockReturnValue(true);
    rerender(
      <GarageCaseLinkedDocsPanel
        caseId="c1"
        editing
        onOpenDocument={vi.fn()}
      />,
    );
    expect(trace.onAddLink).toBeUndefined();
    expect(trace.onUnlinkNode).toBeDefined();
  });
});
