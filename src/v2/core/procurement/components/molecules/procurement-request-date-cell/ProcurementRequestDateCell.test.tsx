import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import type { ProcurementRequestRow } from "../../../procurement.types";
import { ProcurementRequestDateCell } from "./ProcurementRequestDateCell";

const t = (_: string, fallback: string) => fallback;
const text = (sentAt: string | null) =>
  render(
    <ProcurementRequestDateCell
      t={t}
      row={
        {
          requestDate: "2026-12-08",
          approval: sentAt ? { submit: { at: sentAt } } : undefined,
        } as ProcurementRequestRow
      }
    />,
  ).container.textContent;

describe("ProcurementRequestDateCell", () => {
  it("nháp chỉ ngày; gửi cùng ngày kèm giờ; khác ngày thêm dòng Gửi", () => {
    expect(text(null)).toBe("08/12/2026");
    expect(text("2026-12-08T09:05:00")).toBe("08/12/2026 09:05");
    expect(text("2026-12-10T14:30:00")).toBe("08/12/2026Gửi: 10/12/2026 14:30");
  });
});
