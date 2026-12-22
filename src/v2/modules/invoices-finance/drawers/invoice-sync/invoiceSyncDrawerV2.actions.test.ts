import { describe, expect, it, vi } from "vitest";
import {
  buildInvoiceSyncV2Actions,
  type InvoiceSyncV2ActionInput,
} from "./invoiceSyncDrawerV2.actions";

const base = (over: Partial<InvoiceSyncV2ActionInput> = {}) =>
  buildInvoiceSyncV2Actions({
    method: "GDT",
    xmlStep: "select",
    fileCount: 0,
    busy: false,
    bulkXml: { loading: false, disabled: false },
    labels: {
      close: "Đóng",
      bulkXml: "Tải lại XML",
      bulkXmlLoading: "Đang tải",
      clear: "Bỏ hết",
      import: "Nhập",
      importing: "Đang nhập",
      importMore: "Nhập thêm",
    },
    handlers: {
      onClose: vi.fn(),
      onBulkXml: vi.fn(),
      onClear: vi.fn(),
      onImport: vi.fn(),
      onImportMore: vi.fn(),
    },
    ...over,
  });

describe("buildInvoiceSyncV2Actions", () => {
  it("Cổng Thuế: Tải lại XML (khóa khi đang chạy) + Đóng", () => {
    expect(base().map((a) => a.label)).toEqual(["Tải lại XML", "Đóng"]);
    expect(base({ busy: true })[0].disabled).toBe(true);
    expect(
      base({ bulkXml: { loading: true, disabled: false } })[0],
    ).toMatchObject({ label: "Đang tải", loading: true });
  });

  it("chọn tệp: Nhập chỉ bật khi có tệp và không bận", () => {
    const [clear, importBtn] = base({ method: "XML" });
    expect(clear.disabled).toBe(true);
    expect(importBtn.disabled).toBe(true);
    const ready = base({ method: "XML", fileCount: 2 });
    expect(ready[1]).toMatchObject({ disabled: false, variant: "primary" });
  });

  it("đang nhập và đã có kết quả", () => {
    const importing = base({
      method: "XML",
      xmlStep: "importing",
      fileCount: 1,
    });
    expect(importing[1]).toMatchObject({ label: "Đang nhập", loading: true });
    expect(
      base({ method: "XML", xmlStep: "result" }).map((a) => a.label),
    ).toEqual(["Nhập thêm", "Đóng"]);
  });
});
