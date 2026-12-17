import { describe, expect, it, vi } from "vitest";
import type { InvoiceRow } from "@/v2/core/invoices/domain/invoice.types";
import { buildInvoiceRowActions } from "./invoiceRowActions";

const t = (_k: string, fallback?: string) => fallback ?? _k;

const baseRow: InvoiceRow = {
  id: "inv-1",
  direction: "IN",
  invoiceNo: "0001",
  serialNo: "C26TGA",
  invoiceDate: "2026-10-01",
  partner: "NCC A",
  taxCode: "0101",
  taxTab: "new",
  branchId: "b1",
  preVat: 100,
  vat: 10,
  total: 110,
  paid: 0,
  posting: "UNPOSTED",
  note: "",
  status: "DRAFT",
  xmlFileKey: "a.xml",
  pdfFileKey: null,
  attachmentCount: 0,
};

describe("buildInvoiceRowActions", () => {
  it("builds 3 groups (Tra cứu, Thao tác, Cấu hình) matching V1 for draft IN invoice without PDF", () => {
    const onOpenDetail = vi.fn();
    const groups = buildInvoiceRowActions({
      t,
      direction: "IN",
      canUpdate: true,
      canDelete: true,
      onOpenDetail,
      onDownloadXml: vi.fn(),
      onDownloadPdf: vi.fn(),
      onOpenNetOff: vi.fn(),
      onRequestDelete: vi.fn(),
      onOpenConfig: vi.fn(),
    })(baseRow);

    expect(groups.map((g) => g.groupLabel)).toEqual([
      "Tra cứu",
      "Thao tác",
      "Cấu hình",
    ]);
    expect(groups[0]?.items.map((i) => i.label)).toEqual([
      "Chi tiết hóa đơn",
      "Chi tiết theo đối tượng",
      "Thông tin tra cứu",
    ]);
    expect(groups[1]?.items.map((i) => i.label)).toEqual([
      "Chỉnh sửa",
      "Tải XML",
      "Đối soát dòng tiền",
      "Xóa",
    ]);
    expect(groups[2]?.items.map((i) => i.label)).toEqual([
      "Cấu hình hóa đơn mua vào",
    ]);

    groups[0]?.items[1]?.onClick();
    expect(onOpenDetail).toHaveBeenCalledWith(baseRow, "view", "partner");
  });

  it("hides edit/netOff/delete when read-only and disables edit when CANCELLED", () => {
    const groupsReadOnly = buildInvoiceRowActions({
      t,
      direction: "OUT",
      canUpdate: false,
      canDelete: false,
      onOpenDetail: vi.fn(),
      onDownloadXml: vi.fn(),
      onDownloadPdf: vi.fn(),
      onOpenNetOff: vi.fn(),
      onRequestDelete: vi.fn(),
      onOpenConfig: vi.fn(),
    })({ ...baseRow, xmlFileKey: null, pdfFileKey: "a.pdf" });

    expect(groupsReadOnly[0]?.items.map((i) => i.label)).toEqual([
      "Chi tiết hóa đơn",
      "Chi tiết theo đối tượng",
    ]);
    expect(groupsReadOnly[1]?.items.map((i) => i.label)).toEqual(["Tải PDF"]);
    expect(groupsReadOnly[2]?.items[0]?.label).toBe("Cấu hình hóa đơn bán ra");

    const groupsCancelled = buildInvoiceRowActions({
      t,
      direction: "IN",
      canUpdate: true,
      canDelete: true,
      onOpenDetail: vi.fn(),
      onDownloadXml: vi.fn(),
      onDownloadPdf: vi.fn(),
      onOpenNetOff: vi.fn(),
      onRequestDelete: vi.fn(),
      onOpenConfig: vi.fn(),
    })({ ...baseRow, status: "CANCELLED" });

    const editItem = groupsCancelled[1]?.items.find(
      (i) => i.label === "Chỉnh sửa",
    );
    expect(editItem?.disabled).toBe(true);
    expect(
      groupsCancelled[1]?.items.some((i) => i.label === "Đối soát dòng tiền"),
    ).toBe(false);
    expect(groupsCancelled[1]?.items.some((i) => i.label === "Xóa")).toBe(
      false,
    );
  });

  it("includes Mở Mini View in Tra cứu group when onOpenMiniView is provided", () => {
    const onOpenMiniView = vi.fn();
    const groups = buildInvoiceRowActions({
      t,
      direction: "IN",
      canUpdate: true,
      canDelete: true,
      onOpenDetail: vi.fn(),
      onOpenMiniView,
      onDownloadXml: vi.fn(),
      onDownloadPdf: vi.fn(),
      onOpenNetOff: vi.fn(),
      onRequestDelete: vi.fn(),
      onOpenConfig: vi.fn(),
    })(baseRow);

    expect(groups[0]?.items[1]?.label).toBe("Mở Mini View");
    groups[0]?.items[1]?.onClick();
    expect(onOpenMiniView).toHaveBeenCalledWith(baseRow);
  });

  it("includes Sao chép số hóa đơn in Tra cứu group when onCopyInvoiceNo is provided", () => {
    const onCopyInvoiceNo = vi.fn();
    const groups = buildInvoiceRowActions({
      t,
      direction: "IN",
      canUpdate: true,
      canDelete: true,
      onOpenDetail: vi.fn(),
      onCopyInvoiceNo,
      onDownloadXml: vi.fn(),
      onDownloadPdf: vi.fn(),
      onOpenNetOff: vi.fn(),
      onRequestDelete: vi.fn(),
      onOpenConfig: vi.fn(),
    })(baseRow);

    const copyItem = groups[0]?.items.find(
      (i) => i.label === "Sao chép số hóa đơn",
    );
    expect(copyItem).toBeDefined();
    copyItem?.onClick();
    expect(onCopyInvoiceNo).toHaveBeenCalledWith("0001", baseRow);
  });
});
