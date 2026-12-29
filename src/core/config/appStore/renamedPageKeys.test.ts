import { describe, expect, it } from "vitest";
import type { PageKey, TabInstance } from "@/shared/types";
import { applyRenamedPageKeys } from "./renamedPageKeys";

describe("applyRenamedPageKeys", () => {
  it("chuyển tab personal-spreadsheets (kể cả tab thứ 2 và url có query) sang spreadsheet-personal", () => {
    const tabs = [
      {
        instanceId: "personal-spreadsheets",
        pageKey: "personal-spreadsheets" as PageKey,
        instanceIndex: 1,
        url: "/personal-spreadsheets?id=wb-1",
      },
      {
        instanceId: "personal-spreadsheets__2",
        pageKey: "personal-spreadsheets" as PageKey,
        instanceIndex: 2,
      },
      { instanceId: "cashflow", pageKey: "cashflow", instanceIndex: 1 },
    ] as TabInstance[];
    const out = applyRenamedPageKeys(
      tabs,
      "personal-spreadsheets__2",
      "personal-spreadsheets" as PageKey,
    );
    expect(out.tabs[0]).toMatchObject({
      instanceId: "spreadsheet-personal",
      pageKey: "spreadsheet-personal",
      url: "/spreadsheet-personal?id=wb-1",
    });
    expect(out.tabs[1].instanceId).toBe("spreadsheet-personal__2");
    expect(out.tabs[2]).toBe(tabs[2]);
    expect(out.currentInstanceId).toBe("spreadsheet-personal__2");
    expect(out.currentPage).toBe("spreadsheet-personal");
  });

  it("tab hóa đơn V2 đang nhớ chuyển sang invoices-finance, giữ bộ lọc trên URL", () => {
    const out = applyRenamedPageKeys(
      [
        {
          instanceId: "invoices-v2",
          pageKey: "invoices-v2" as PageKey,
          instanceIndex: 1,
          url: "/invoices-v2?tab=in&in.status=pdf-missing",
        },
      ] as TabInstance[],
      "invoices-v2",
      "invoices-v2" as PageKey,
    );
    expect(out.tabs[0]).toMatchObject({
      instanceId: "invoices-finance",
      pageKey: "invoices-finance",
      url: "/invoices-finance?tab=in&in.status=pdf-missing",
    });
    expect(out.currentPage).toBe("invoices-finance");
  });

  it("giữ nguyên khi không có PageKey cũ", () => {
    const tabs = [
      { instanceId: "loans", pageKey: "loans", instanceIndex: 1 },
    ] as TabInstance[];
    const out = applyRenamedPageKeys(tabs, "loans", "loans");
    expect(out.tabs).toEqual(tabs);
    expect(out.currentInstanceId).toBe("loans");
  });
});
