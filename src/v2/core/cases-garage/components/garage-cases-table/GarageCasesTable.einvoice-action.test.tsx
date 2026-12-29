import { describe, expect, it, vi } from "vitest";
import type { GarageCaseListItem } from "../../cases";
import { buildGarageCaseRowActions } from "./GarageCasesTable.row-actions";
import { caseItem } from "./mocks/garageCaseColumns.fixture";

const fallback = (_key: string, text: string) => text;
const LABEL = "Tạo hóa đơn nháp";

const build = (
  item: ReturnType<typeof caseItem>,
  opts: { canUpdate?: boolean; onCreateEinvoice?: () => void } = {},
) =>
  buildGarageCaseRowActions({
    t: fallback,
    canUpdate: opts.canUpdate ?? true,
    onOpenDetail: vi.fn(),
    onOpenEdit: vi.fn(),
    onOpenFinancials: vi.fn(),
    onCreateEinvoice: opts.onCreateEinvoice,
  })(item)
    .flatMap((group) => group.items)
    .find((action) => action.label === LABEL);

const einvoiceCase = (wantsInvoice: boolean, status = "COMPLETED") =>
  caseItem({ status: status as GarageCaseListItem["status"], wantsInvoice });

describe("menu dòng: Tạo hóa đơn nháp", () => {
  it("phiếu kết thúc có xuất hóa đơn: có mục, bấm gọi onCreateEinvoice với dòng", () => {
    const onCreateEinvoice = vi.fn();
    const item = einvoiceCase(true);
    const action = build(item, { onCreateEinvoice });
    expect(action?.disabled).toBe(false);
    action?.onClick?.();
    expect(onCreateEinvoice).toHaveBeenCalledWith(item);
  });

  it.each(["INTAKE", "QUOTED", "IN_PROGRESS"])(
    "phiếu %s có xuất hóa đơn: có mục, không cần kết thúc",
    (status) => {
      const action = build(einvoiceCase(true, status), {
        onCreateEinvoice: vi.fn(),
      });
      expect(action?.disabled).toBe(false);
    },
  );

  it("ẩn khi phiếu đã hủy, không xuất hóa đơn hoặc màn không truyền handler", () => {
    const onCreateEinvoice = vi.fn();
    expect(
      build(einvoiceCase(true, "CANCELLED"), { onCreateEinvoice }),
    ).toBeUndefined();
    expect(build(einvoiceCase(false), { onCreateEinvoice })).toBeUndefined();
    expect(build(einvoiceCase(true))).toBeUndefined();
  });

  it("không có quyền sửa: khóa kèm lý do", () => {
    const action = build(einvoiceCase(true), {
      canUpdate: false,
      onCreateEinvoice: vi.fn(),
    });
    expect(action?.disabled).toBe(true);
    expect(action?.disabledReason).toBe("Bạn không có quyền sửa phiếu garage");
  });
});
