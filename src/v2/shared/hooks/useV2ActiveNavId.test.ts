import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { V2NavItem } from "@/v2/shared/types/v2-nav.type";
import { useV2ActiveNavId } from "./useV2ActiveNavId";

const item = (id: string) => ({ id, label: "Hóa đơn" }) as V2NavItem;
const sections = [
  { items: [item("invoices-v2")] },
  { items: [item("branch:PQ01:invoices-v2")] },
  { items: [item("branch:ĐT02:invoices-v2")] },
];

describe("useV2ActiveNavId", () => {
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("không có ?branch= thì chọn mục của kế toán tổng", () => {
    window.history.replaceState(null, "", "/invoices-v2");
    const { result } = renderHook(() =>
      useV2ActiveNavId(sections, "invoices-v2"),
    );
    expect(result.current).toBe("invoices-v2");
  });

  it("có ?branch= thì chọn mục của đúng nhóm chi nhánh", () => {
    window.history.replaceState(null, "", "/invoices-v2?branch=%C4%90T02");
    const { result } = renderHook(() =>
      useV2ActiveNavId(sections, "invoices-v2"),
    );
    expect(result.current).toBe("branch:ĐT02:invoices-v2");
  });
});
